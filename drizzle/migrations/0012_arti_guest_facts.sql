create function public.arti_guest_atlas() returns jsonb
language sql stable set search_path = public as $$
select jsonb_build_object(
 'responses', coalesce((select jsonb_agg(jsonb_build_object('id',r.id,'owner_id',null,'is_test',r.is_test,'data',case when r.data is null then null else jsonb_build_object(
   'q',r.data->'q','set',r.data->'set','who','','role','','why','',
   'order',case when exists(select 1 from public.atlas_shown_rounds s where s.group_id=public.atlas_entry_group('responses',r.data) and s.round=public.atlas_entry_round('responses',r.data)) then r.data->'order'
    else (select jsonb_agg(x order by x) from jsonb_array_elements_text(case when jsonb_typeof(r.data->'order')='array' then r.data->'order' else '[]'::jsonb end) x) end,
   'live',case when exists(select 1 from public.atlas_shown_rounds s where s.group_id=public.atlas_entry_group('responses',r.data) and s.round=public.atlas_entry_round('responses',r.data)) and jsonb_typeof(r.data->'live')='object' then jsonb_build_object('v',r.data->'live'->'v','for',r.data->'live'->'for') else null end
 ) end)) from public.atlas_responses r), '[]'::jsonb),
 'ranks', coalesce((select jsonb_agg(jsonb_build_object('id',r.id,'owner_id',null,'is_test',r.is_test,'data',case when r.data is null then null else jsonb_build_object(
   'list',r.data->'list',
   'n',case when exists(select 1 from public.atlas_shown_rounds s where s.group_id=public.atlas_entry_group('ranks',r.data) and s.round=public.atlas_entry_round('ranks',r.data)) then r.data->'n'
    else (select jsonb_object_agg(k,place) from (select k,row_number() over(order by k) as place from jsonb_object_keys(case when jsonb_typeof(r.data->'n')='object' then r.data->'n' else '{}'::jsonb end) k) a
     where (select count(distinct v::text) from jsonb_each(case when jsonb_typeof(r.data->'n')='object' then r.data->'n' else '{}'::jsonb end) e(k,v) where jsonb_typeof(v)='number' and v::text~'^[1-8]$')=(select count(*) from jsonb_each(case when jsonb_typeof(r.data->'n')='object' then r.data->'n' else '{}'::jsonb end))) end,
   'live',case when exists(select 1 from public.atlas_shown_rounds s where s.group_id=public.atlas_entry_group('ranks',r.data) and s.round=public.atlas_entry_round('ranks',r.data)) and jsonb_typeof(r.data->'live')='object' then jsonb_build_object('v',r.data->'live'->'v','for',r.data->'live'->'for') else null end
 ) end)) from public.atlas_ranks r), '[]'::jsonb),
 'options',coalesce((select jsonb_agg(jsonb_build_object('id',id,'data',data,'owner_id',null)) from public.atlas_options where data is not null),'[]'::jsonb),
 'questions',coalesce((select jsonb_agg(jsonb_build_object('id',id,'data',data,'owner_id',null)) from public.atlas_questions where data is not null),'[]'::jsonb),
 'lists',coalesce((select jsonb_agg(jsonb_build_object('id',id,'data',data,'owner_id',null)) from public.atlas_lists where data is not null),'[]'::jsonb),
 'groups',coalesce((select jsonb_agg(jsonb_build_object('id',g.id,'closed_at',g.closed_at,'shown',coalesce((select jsonb_agg(s.round) from public.atlas_shown_rounds s where s.group_id=g.id),'[]'::jsonb))) from (select id,closed_at from public.atlas_groups union select group_id,null::timestamptz from public.atlas_shown_rounds where group_id not in (select id from public.atlas_groups)) g),'[]'::jsonb)
);
$$;
revoke execute on function public.arti_guest_atlas() from public, anon, authenticated;
grant execute on function public.arti_guest_atlas() to service_role;
-- The cleanup is a database-only job, so it works in preview too, without publishing the app.
select cron.schedule('arti-usage-purge','17 * * * *','select public.arti_purge()');
