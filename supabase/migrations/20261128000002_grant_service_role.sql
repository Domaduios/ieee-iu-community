-- Grant service_role SELECT access for admin API operations via REST
grant select, delete on table public.community_applications to service_role;
grant select, delete on table public.community_admins to service_role;
