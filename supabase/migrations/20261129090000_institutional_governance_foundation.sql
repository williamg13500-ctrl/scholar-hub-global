-- Additive institutional governance foundation. Safe to apply only through the
-- reviewed migration process; this file is not executed by this change.
create table if not exists public.governance_bodies (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  body_type text not null default 'committee',
  status text not null default 'draft' check (status in ('draft','active','archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.governance_memberships (
  id uuid primary key default gen_random_uuid(),
  body_id uuid not null references public.governance_bodies(id) on delete cascade,
  profile_id uuid references public.profiles(id) on delete set null,
  display_name text not null,
  position_title text not null,
  starts_on date,
  ends_on date,
  appointment_status text not null default 'proposed'
    check (appointment_status in ('proposed','appointed','ended')),
  evidence_reference text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (ends_on is null or starts_on is null or ends_on >= starts_on)
);

create table if not exists public.institutional_policies (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  summary text,
  content text,
  version text not null default '1.0',
  status text not null default 'draft'
    check (status in ('draft','in_review','approved','retired')),
  effective_on date,
  approved_at timestamptz,
  approved_by uuid references auth.users(id) on delete set null,
  responsible_office text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (
    (status = 'approved' and approved_at is not null and approved_by is not null)
    or status <> 'approved'
  )
);

create table if not exists public.policy_approvals (
  id uuid primary key default gen_random_uuid(),
  policy_id uuid not null references public.institutional_policies(id) on delete restrict,
  actor_id uuid not null references auth.users(id) on delete restrict,
  decision text not null check (decision in ('submitted','approved','rejected','withdrawn')),
  notes text,
  created_at timestamptz not null default now()
);

create index if not exists governance_memberships_body_idx
  on public.governance_memberships(body_id);
create index if not exists institutional_policies_status_idx
  on public.institutional_policies(status);
create index if not exists policy_approvals_policy_idx
  on public.policy_approvals(policy_id, created_at desc);

alter table public.governance_bodies enable row level security;
alter table public.governance_memberships enable row level security;
alter table public.institutional_policies enable row level security;
alter table public.policy_approvals enable row level security;

-- Public visitors can see active governance bodies and approved institutional policies.
create policy "Public can read active governance bodies"
  on public.governance_bodies for select
  using (status = 'active');

create policy "Public can read appointed memberships of active bodies"
  on public.governance_memberships for select
  using (
    appointment_status = 'appointed'
    and exists (
      select 1 from public.governance_bodies b
      where b.id = body_id and b.status = 'active'
    )
  );

create policy "Public can read approved institutional policies"
  on public.institutional_policies for select
  using (status = 'approved');

-- Admin-only management uses the repository's existing role helper.
create policy "Admins manage governance bodies"
  on public.governance_bodies for all to authenticated
  using (exists (
    select 1 from public.user_roles ur
    where ur.user_id = auth.uid() and ur.role = 'admin'
  ))
  with check (exists (
    select 1 from public.user_roles ur
    where ur.user_id = auth.uid() and ur.role = 'admin'
  ));

create policy "Admins manage governance memberships"
  on public.governance_memberships for all to authenticated
  using (exists (
    select 1 from public.user_roles ur
    where ur.user_id = auth.uid() and ur.role = 'admin'
  ))
  with check (exists (
    select 1 from public.user_roles ur
    where ur.user_id = auth.uid() and ur.role = 'admin'
  ));

create policy "Admins manage institutional policies"
  on public.institutional_policies for all to authenticated
  using (exists (
    select 1 from public.user_roles ur
    where ur.user_id = auth.uid() and ur.role = 'admin'
  ))
  with check (exists (
    select 1 from public.user_roles ur
    where ur.user_id = auth.uid() and ur.role = 'admin'
  ));

create policy "Admins read policy approval history"
  on public.policy_approvals for select to authenticated
  using (exists (
    select 1 from public.user_roles ur
    where ur.user_id = auth.uid() and ur.role = 'admin'
  ));

create policy "Admins record policy approvals"
  on public.policy_approvals for insert to authenticated
  with check (
    actor_id = auth.uid()
    and exists (
    select 1 from public.user_roles ur
    where ur.user_id = auth.uid() and ur.role = 'admin'
  )
  );


-- Enforce append-only semantics even for privileged application roles that bypass RLS.
-- The FK above also prevents deleting a policy while its approval history exists.
create or replace function public.prevent_policy_approval_mutation()
returns trigger
language plpgsql
set search_path = ''
as $function$
begin
  raise exception 'Policy approval history is append-only'
    using errcode = '55000';
end;
$function$;

create trigger policy_approvals_append_only
  before update or delete on public.policy_approvals
  for each row execute function public.prevent_policy_approval_mutation();

-- RLS deliberately exposes no UPDATE or DELETE policy for approval events.
