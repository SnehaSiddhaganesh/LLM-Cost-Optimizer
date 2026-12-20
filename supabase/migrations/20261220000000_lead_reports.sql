create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  email text not null unique check (email = lower(trim(email))),
  company_name text,
  job_role text,
  spending_band text check (
    spending_band is null or spending_band in ('under-1k', '1k-10k', '10k-50k', '50k-100k', 'over-100k')
  ),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.saved_reports (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references public.leads(id) on delete cascade,
  public_id uuid not null unique default gen_random_uuid(),
  report jsonb not null,
  created_at timestamptz not null default now()
);

create index if not exists saved_reports_lead_id_created_at_idx
  on public.saved_reports (lead_id, created_at desc);

alter table public.leads enable row level security;
alter table public.saved_reports enable row level security;

revoke all on public.leads, public.saved_reports from anon, authenticated;
grant all on public.leads, public.saved_reports to service_role;

create or replace function public.save_lead_report(
  p_email text,
  p_company_name text,
  p_job_role text,
  p_spending_band text,
  p_public_id uuid,
  p_report jsonb
)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  lead_row_id uuid;
begin
  insert into public.leads (email, company_name, job_role, spending_band)
  values (lower(trim(p_email)), nullif(trim(p_company_name), ''), nullif(trim(p_job_role), ''), p_spending_band)
  on conflict (email) do update set
    company_name = coalesce(excluded.company_name, public.leads.company_name),
    job_role = coalesce(excluded.job_role, public.leads.job_role),
    spending_band = coalesce(excluded.spending_band, public.leads.spending_band),
    updated_at = now()
  returning id into lead_row_id;

  insert into public.saved_reports (lead_id, public_id, report)
  values (lead_row_id, p_public_id, p_report);
end;
$$;

revoke all on function public.save_lead_report(text, text, text, text, uuid, jsonb) from public, anon, authenticated;
grant execute on function public.save_lead_report(text, text, text, text, uuid, jsonb) to service_role;
