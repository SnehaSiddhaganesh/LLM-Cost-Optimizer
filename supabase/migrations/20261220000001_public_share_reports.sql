alter table public.saved_reports
  alter column lead_id drop not null;

alter table public.saved_reports
  drop constraint if exists saved_reports_lead_id_fkey;

alter table public.saved_reports
  add constraint saved_reports_lead_id_fkey
  foreign key (lead_id) references public.leads(id) on delete set null;

drop function if exists public.save_lead_report(text, text, text, text, uuid, jsonb);

create or replace function public.create_public_report(
  p_public_id uuid,
  p_report jsonb
)
returns void
language sql
security definer
set search_path = public, pg_temp
as $$
  insert into public.saved_reports (public_id, report)
  values (p_public_id, p_report);
$$;

create or replace function public.save_lead_report(
  p_email text,
  p_company_name text,
  p_job_role text,
  p_spending_band text,
  p_public_id uuid
)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  lead_row_id uuid;
  report_row_id uuid;
begin
  insert into public.leads (email, company_name, job_role, spending_band)
  values (
    lower(trim(p_email)),
    nullif(trim(p_company_name), ''),
    nullif(trim(p_job_role), ''),
    p_spending_band
  )
  on conflict (email) do update set
    company_name = coalesce(excluded.company_name, public.leads.company_name),
    job_role = coalesce(excluded.job_role, public.leads.job_role),
    spending_band = coalesce(excluded.spending_band, public.leads.spending_band),
    updated_at = now()
  returning id into lead_row_id;

  update public.saved_reports
  set lead_id = lead_row_id
  where public_id = p_public_id
    and (lead_id is null or lead_id = lead_row_id)
  returning id into report_row_id;

  if report_row_id is null then
    raise exception 'Report not found or already belongs to another lead'
      using errcode = 'P0002';
  end if;
end;
$$;

revoke all on function public.create_public_report(uuid, jsonb) from public, anon, authenticated;
revoke all on function public.save_lead_report(text, text, text, text, uuid) from public, anon, authenticated;
grant execute on function public.create_public_report(uuid, jsonb) to service_role;
grant execute on function public.save_lead_report(text, text, text, text, uuid) to service_role;
