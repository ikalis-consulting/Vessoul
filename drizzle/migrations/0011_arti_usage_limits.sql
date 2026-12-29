create table public.arti_usage (
  day date not null,
  key text not null,
  hits integer not null default 0,
  created_at timestamptz not null default now(),
  primary key (day, key)
);
alter table public.arti_usage enable row level security;
revoke all on public.arti_usage from public, anon, authenticated;
grant all on public.arti_usage to service_role;

create function public.arti_purge() returns integer
language plpgsql set search_path = public as $$
declare n integer;
begin
  delete from public.arti_usage where created_at < now() - interval '47 hours';
  get diagnostics n = row_count;
  return n;
end $$;

-- 0 when the question is reserved; otherwise the position of the first limit already reached.
create function public.arti_reserve(p_day date, p_keys text[], p_max integer[]) returns integer
language plpgsql set search_path = public as $$
declare i integer; h integer; n integer := coalesce(array_length(p_keys, 1), 0);
begin
  if n = 0 or n <> coalesce(array_length(p_max, 1), 0) then raise exception 'Invalid limits'; end if;
  perform pg_advisory_xact_lock(hashtextextended('arti_usage', 0));
  perform public.arti_purge();
  for i in 1..n loop
    select hits into h from public.arti_usage where day = p_day and key = p_keys[i];
    if coalesce(h, 0) >= p_max[i] then return i; end if;
  end loop;
  insert into public.arti_usage (day, key, hits)
    select p_day, k, 1 from unnest(p_keys) as k
    on conflict (day, key) do update set hits = public.arti_usage.hits + 1;
  return 0;
end $$;

create function public.arti_refund(p_day date, p_keys text[]) returns void
language sql set search_path = public as $$
  update public.arti_usage set hits = greatest(hits - 1, 0) where day = p_day and key = any(p_keys);
$$;

revoke execute on function public.arti_purge(), public.arti_reserve(date, text[], integer[]), public.arti_refund(date, text[]) from public, anon, authenticated;
grant execute on function public.arti_purge(), public.arti_reserve(date, text[], integer[]), public.arti_refund(date, text[]) to service_role;
