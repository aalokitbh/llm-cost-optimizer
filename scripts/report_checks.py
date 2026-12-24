"""Run only inside verify-intake-postgres.py's private disposable cluster."""
from concurrent.futures import ThreadPoolExecutor
from collections import Counter
from pathlib import Path


def verify_reports(sql):
    sql((Path(__file__).resolve().parents[1] / "supabase/reports.sql").read_text())
    payload = """'{"version":1,"saved":42}'"""
    save = f"select public.save_report(repeat('a',64),{payload})"
    service = "set role service_role; "
    first, second = sql(service + save), sql(service + save)
    assert first and second and first != second
    read = f"select public.read_report('{first}')"
    send = f"""select public.request_report(repeat('b',64),'{first}',
        '{{"email":"test@example.org","alert":true,"call":false}}')"""
    for role in ("anon", "authenticated", "service_role"):
        for table in ("leads", "events", "snapshots"):
            assert "permission denied" in sql(f"set role {role}; select * from report_private.{table}", False)
        if role != "service_role":
            for query in (save, read, send):
                assert "permission denied" in sql(f"set role {role}; " + query, False)
    assert sql("select count(*) from pg_class where relnamespace='report_private'::regnamespace and relrowsecurity") == "3"

    def race(queries):
        with ThreadPoolExecutor(max_workers=12) as pool:
            return Counter(pool.map(lambda q: sql(service + q), queries))

    assert race([send] * 10) == {"saved": 1, "duplicate": 2, "limit": 7}
    assert sql("select count(*) from report_private.leads where price_alert") == "1"
    assert sql(service + read) == sql("select " + payload + "::jsonb")
    assert race([send.replace("test@", f"user{i}@") for i in range(8)]) == {"saved": 2, "limit": 6}
    reports = race([save] * 24)
    assert reports[""] == 6 and len(reports) == 19
    sql("update report_private.events set at_time=now()-interval '61 minutes'")
    assert sql(service + send) == "duplicate"
    assert sql(service + save)
    print("Report RLS, grants, snapshots, concurrent reservations, expiry and duplicates passed.")
