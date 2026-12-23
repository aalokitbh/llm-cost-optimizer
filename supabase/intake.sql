-- Run once in the Supabase SQL editor. Reapplying preserves existing reservations.
begin;
create schema if not exists intake_private;
revoke all on schema intake_private from public, anon, authenticated;
grant usage on schema intake_private to service_role;

create table if not exists intake_private.reservations (
    ip_tag text not null check (ip_tag ~ '^[0-9a-f]{64}$'),
    reserved_at timestamptz not null
);
alter table intake_private.reservations enable row level security;
revoke all on intake_private.reservations from public, anon, authenticated;
grant select, insert, delete on intake_private.reservations to service_role;

create or replace function public.reserve_intake(ip_hash text)
returns text
language plpgsql volatile security invoker set search_path = ''
as $$
declare
    observed timestamptz;
begin
    -- New statement snapshots after waiting on the lock are required.
    if current_setting('transaction_isolation') <> 'read committed' then
        raise exception 'Intake requires read committed';
    end if;
    perform pg_advisory_xact_lock(673421, 1);
    observed := clock_timestamp();
    delete from intake_private.reservations
        where reserved_at <= observed - interval '24 hours 1 minute';

    if (select count(*) from intake_private.reservations
        where ip_tag = ip_hash and reserved_at > observed - interval '10 minutes') >= 3 then
        return 'ip_limit';
    end if;
    -- 12 slots x $0.360448 at the full model input and output limits.
    if (select count(*) from intake_private.reservations) >= 12 then
        return 'budget';
    end if;
    insert into intake_private.reservations values (ip_hash, observed);
    return 'reserved';
end;
$$;

revoke all on function public.reserve_intake(text) from public, anon, authenticated;
grant execute on function public.reserve_intake(text) to service_role;
commit;
