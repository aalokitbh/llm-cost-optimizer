begin;
create schema report_private;
revoke all on schema report_private from public, anon, authenticated, service_role;

create table report_private.snapshots (
    id uuid primary key default gen_random_uuid(),
    snapshot jsonb not null check (snapshot @> '{"version":1}' and snapshot ? 'saved'),
    created_at timestamptz not null default now()
);
create table report_private.leads (
    report_id uuid references report_private.snapshots,
    email text check (length(email) between 3 and 254),
    company varchar(100), job_role varchar(80), spend varchar(32),
    wants_call boolean not null, price_alert boolean not null,
    created_at timestamptz not null default now(),
    primary key (report_id, email)
);
create table report_private.events (
    ip_tag text not null check (ip_tag ~ '^[0-9a-f]{64}$'),
    recipient text,
    at_time timestamptz not null default clock_timestamp()
);
create index on report_private.events(at_time);
alter table report_private.snapshots enable row level security;
alter table report_private.leads enable row level security;
alter table report_private.events enable row level security;
revoke all on all tables in schema report_private from public, anon, authenticated, service_role;

-- Serialize the short reservation transaction across workers. Never hold across HTTP.
create function report_private.reserve(tag text, address text) returns boolean
language plpgsql set search_path = pg_catalog as $$
begin
    if current_setting('transaction_isolation') <> 'read committed' then
        raise exception 'requires read committed';
    end if;
    perform pg_advisory_xact_lock(673421,2);
    delete from report_private.events where at_time < clock_timestamp() - interval '1 hour';
    if (select count(*) from report_private.events
        where ip_tag=tag and (recipient is null)=(address is null)) >=
        (case when address is null then 20 else 5 end)
        or (select count(*) from report_private.events where recipient=address) >= 3
    then return false; end if;
    insert into report_private.events(ip_tag,recipient) values(tag,address);
    return true;
end $$;

create function public.save_report(tag text, payload jsonb) returns uuid
language plpgsql security definer set search_path = pg_catalog as $$
declare result uuid;
begin
    if not report_private.reserve(tag,null) then return null; end if;
    insert into report_private.snapshots(snapshot) values(payload) returning id into result;
    return result;
end $$;

create function public.read_report(report_id uuid) returns jsonb
language sql stable security definer set search_path = pg_catalog as $$
    select snapshot from report_private.snapshots where id=report_id
$$;

create function public.request_report(tag text, target uuid, contact jsonb) returns text
language plpgsql security definer set search_path = pg_catalog as $$
declare address text := lower(contact->>'email');
begin
    if not exists(select from report_private.snapshots where id=target) then return 'missing'; end if;
    if not report_private.reserve(tag,address) then return 'limit'; end if;
    insert into report_private.leads(report_id,email,company,job_role,spend,wants_call,price_alert)
    values(target,address,contact->>'company',contact->>'role',contact->>'spend',
           (contact->>'call')::boolean,(contact->>'alert')::boolean)
    on conflict do nothing;
    if not found then return 'duplicate'; end if;
    return 'saved';
end $$;

revoke all on function report_private.reserve(text,text) from public, anon, authenticated, service_role;
revoke all on function public.save_report(text,jsonb), public.read_report(uuid),
    public.request_report(text,uuid,jsonb) from public, anon, authenticated;
grant execute on function public.save_report(text,jsonb), public.read_report(uuid),
    public.request_report(text,uuid,jsonb) to service_role;
commit;
