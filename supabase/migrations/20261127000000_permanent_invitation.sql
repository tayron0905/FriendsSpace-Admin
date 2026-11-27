-- Stores the reusable invite token behind service-role-only access.
create table if not exists public.permanent_invitation (
  id smallint primary key default 1 check (id = 1),
  token text not null,
  created_at timestamptz not null default now()
);

alter table public.permanent_invitation enable row level security;
revoke all on public.permanent_invitation from public, anon, authenticated;
grant all on public.permanent_invitation to service_role;
