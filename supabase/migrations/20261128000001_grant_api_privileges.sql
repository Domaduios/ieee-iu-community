-- Grant minimal PostgREST Data API privileges for community_applications
grant usage on schema public to anon, authenticated;
grant insert on table public.community_applications to anon, authenticated;
grant select, delete on table public.community_applications to authenticated;
