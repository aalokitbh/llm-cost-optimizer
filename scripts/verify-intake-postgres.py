"""Exercise Supabase intake SQL in a new disposable local PostgreSQL cluster, without TCP.

Usage: python3 verify-intake-postgres.py supabase/intake.sql
Requires PostgreSQL command-line tools (including pg_config). Run as a non-root user.
No external DB, secrets, application configuration, Python modules or services needed.
"""
import os
from pathlib import Path
from tempfile import TemporaryDirectory
import subprocess as sp
import collections
import time
import sys
from report_checks import verify_reports

if not __debug__:
    raise SystemExit("Run with assertions enabled")
if len(sys.argv) != 2:
    raise SystemExit("Pass the path of supabase/intake.sql")
migration = Path(sys.argv[1]).resolve(strict=True)
binary = Path(sp.check_output(["pg_config", "--bindir"], text=True).strip())
for name in ("postgres", "pg_ctl", "initdb", "psql"):
    if not (binary / name).is_file():
        raise SystemExit(f"Missing PostgreSQL tool {name} in {binary}")


with TemporaryDirectory(prefix="intake-test-", dir="/tmp") as folder:
    root = Path(folder)
    data = root / "data"
    env = dict(HOME=folder, PATH=f"{binary}:/usr/bin:/bin", LANG="C", LC_ALL="C", TMPDIR=folder)

    def run(argv, expect_ok=True):
        result = sp.run(list(map(str, argv)), env=env, cwd=folder, text=True, capture_output=True, timeout=45)
        if bool(result.returncode) == expect_ok:
            raise RuntimeError((result.returncode, result.stdout, result.stderr))
        return result.stdout.strip() if expect_ok else result.stderr.strip()

    print(run(["postgres", "--version"]))
    run(["initdb", "-D", data, "-U", "quota_admin", "--auth-local=trust", "--auth-host=reject",
         "-E", "UTF8", "--no-locale", "--no-sync"])
    opts = ("-c listen_addresses='' -c unix_socket_permissions=0700 "
            f"-c shared_buffers=16MB -c max_connections=64 -k {folder} -p 49827")
    ctl = ["pg_ctl", "-D", data, "-l", root / "server.log", "-w"]
    try:
        run([*ctl, "-o", opts, "start"])
        # No default connection. Each client specifies our new private Unix socket.
        cli = ["psql", "-X", "-w", "-qAt", "-v", "ON_ERROR_STOP=1", "-h", folder,
               "-p", "49827", "-d", "postgres", "-U", "quota_admin"]

        def sql(command, ok=True):
            return run([*cli, "-c", command], expect_ok=ok)

        assert sql("show listen_addresses") == ""
        assert sql("show unix_socket_directories") == folder
        assert os.path.samefile(sql("show data_directory"), data)
        sql("create role service_role nologin bypassrls; create role anon nologin; create role authenticated nologin;")
        run([*cli, "-f", migration])
        verify_reports(sql)
        table = "intake_private.reservations"

        def count():
            return int(sql("select count(*) from " + table))

        def rpc(tag="1", role="service_role"):
            return f"set role {role}; select public.reserve_intake('{tag:0>64}');"

        for role in ("anon", "authenticated"):
            assert "permission denied" in sql(rpc(role=role), False)
            assert "permission denied" in sql(f"set role {role}; select * from " + table, False)
        assert "requires read committed" in sql("begin isolation level repeatable read; " + rpc(), False)
        assert "violates check constraint" in sql("set role service_role; select public.reserve_intake('foo');", False)
        assert count() == 0
        print("Browser roles lack RPC and table access. Invalid tags and isolation fail closed.")

        def wait_for_locks(state, expected):
            for _ in range(100):
                n = int(sql(f"select count(*) from pg_locks where locktype='advisory' "
                            f"and {state} and classid=673421 and objid=1"))
                if n == expected:
                    return
                time.sleep(.05)
            raise AssertionError(f"Expected {expected} {state} advisory locks, saw {n}")

        def race(tags):
            # Queue every client behind the same advisory lock before releasing the barrier.
            gate = sp.Popen(cli, env=env, cwd=folder, text=True, stdin=sp.PIPE,
                            stdout=sp.PIPE, stderr=sp.PIPE)
            calls = []
            try:
                gate.stdin.write("begin; select pg_advisory_xact_lock(673421,1);\n")
                gate.stdin.flush()
                wait_for_locks("granted", 1)
                for tag in tags:
                    calls.append(sp.Popen([*cli, "-c", rpc(tag)], env=env, cwd=folder,
                                          text=True, stdout=sp.PIPE, stderr=sp.PIPE))
                wait_for_locks("not granted", len(tags))
            finally:
                gate.communicate("commit;\n", timeout=5)
            stats = collections.Counter()
            for p in calls:
                out, err = p.communicate(timeout=10)
                if p.returncode:
                    raise RuntimeError(err)
                stats[out.strip()] += 1
            print(len(tags), "concurrent calls", dict(stats), "stored", count(), flush=True)
            return stats

        assert race(["a"] * 18) == {"reserved": 3, "ip_limit": 15}
        run([*cli, "-f", migration])
        assert count() == 3 and sql(rpc("a")) == "ip_limit"
        sql(f"update {table} set reserved_at = clock_timestamp() - interval '10 minutes 1 second'")
        assert sql(rpc("a")) == "reserved" and count() == 4
        print("Reapplication kept prior reservations. The IP window reopened after 10 minutes.")
        sql("truncate " + table)
        assert race([f"{i:064x}" for i in range(36)]) == {"reserved": 12, "budget": 24}
        sql(f"update {table} set reserved_at = clock_timestamp() - interval '24 hours 30 seconds'")
        assert sql(rpc("abcd")) == "budget" and count() == 12
        sql(f"update {table} set reserved_at = clock_timestamp() - interval '24 hours 61 seconds'")
        assert sql(rpc("abcd")) == "reserved" and count() == 1
        print("24h+30s blocked. 24h+61s accepted and expired reservations removed.")
    finally:
        if (data / "postmaster.pid").exists():
            run([*ctl, "-m", "fast", "stop"])
print("Ephemeral private cluster removed.")
