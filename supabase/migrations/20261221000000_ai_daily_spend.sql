create table if not exists public.ai_daily_spend (
  spend_date date primary key,
  spent_usd numeric(18, 9) not null default 0 check (spent_usd >= 0),
  reserved_usd numeric(18, 9) not null default 0 check (reserved_usd >= 0),
  updated_at timestamptz not null default now()
);

alter table public.ai_daily_spend enable row level security;
revoke all on table public.ai_daily_spend from public, anon, authenticated;
grant select, insert, update on table public.ai_daily_spend to service_role;

create or replace function public.reserve_ai_spend(
  p_spend_date date,
  p_reserved_usd numeric,
  p_daily_limit_usd numeric
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  if p_spend_date <> (now() at time zone 'UTC')::date then
    raise exception 'Spend date must be the current UTC date' using errcode = '22023';
  end if;
  if p_reserved_usd <= 0 or p_daily_limit_usd <= 0 or p_daily_limit_usd > 5 then
    raise exception 'Invalid AI spend reservation' using errcode = '22023';
  end if;

  insert into public.ai_daily_spend (spend_date)
  values (p_spend_date)
  on conflict (spend_date) do nothing;

  update public.ai_daily_spend
  set reserved_usd = reserved_usd + p_reserved_usd,
      updated_at = now()
  where spend_date = p_spend_date
    and spent_usd + reserved_usd + p_reserved_usd <= p_daily_limit_usd;

  return found;
end;
$$;

create or replace function public.settle_ai_spend(
  p_spend_date date,
  p_reserved_usd numeric,
  p_actual_usd numeric
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if p_reserved_usd <= 0 or p_actual_usd < 0 then
    raise exception 'Invalid AI spend settlement' using errcode = '22023';
  end if;

  update public.ai_daily_spend
  set reserved_usd = reserved_usd - p_reserved_usd,
      spent_usd = spent_usd + p_actual_usd,
      updated_at = now()
  where spend_date = p_spend_date
    and reserved_usd >= p_reserved_usd;

  if not found then
    raise exception 'AI spend reservation could not be settled' using errcode = 'P0002';
  end if;
end;
$$;

revoke execute on function public.reserve_ai_spend(date, numeric, numeric) from public, anon, authenticated;
revoke execute on function public.settle_ai_spend(date, numeric, numeric) from public, anon, authenticated;
grant execute on function public.reserve_ai_spend(date, numeric, numeric) to service_role;
grant execute on function public.settle_ai_spend(date, numeric, numeric) to service_role;
