-- Yes price snapshots derived from aggregate positions (public read).

create table public.market_price_snapshots (
  id uuid primary key default gen_random_uuid(),
  market_id uuid not null references public.markets (id) on delete cascade,
  yes_probability integer not null check (
    yes_probability >= 0 and yes_probability <= 100
  ),
  recorded_at timestamptz not null default now()
);

create index market_price_snapshots_market_id_recorded_at_idx
  on public.market_price_snapshots (market_id, recorded_at);

alter table public.market_price_snapshots enable row level security;

create policy "market_price_snapshots_select_public"
  on public.market_price_snapshots
  for select
  to anon, authenticated
  using (true);

grant select on public.market_price_snapshots to anon, authenticated;
revoke insert, update, delete on public.market_price_snapshots from authenticated, anon;

create or replace function public.compute_market_yes_probability(p_market_id uuid)
returns integer
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_yes bigint;
  v_no bigint;
  v_total bigint;
begin
  select coalesce(sum(yes_shares_cents), 0), coalesce(sum(no_shares_cents), 0)
  into v_yes, v_no
  from public.positions
  where market_id = p_market_id;

  v_total := v_yes + v_no;
  if v_total = 0 then
    return 50;
  end if;

  return least(95, greatest(5, round(100.0 * v_yes / v_total)));
end;
$$;

create or replace function public.record_market_price_snapshot(p_market_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.market_price_snapshots (market_id, yes_probability, recorded_at)
  values (p_market_id, public.compute_market_yes_probability(p_market_id), now());
end;
$$;

create or replace function public.handle_new_market()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.market_price_snapshots (market_id, yes_probability, recorded_at)
  values (new.id, 50, new.created_at);
  return new;
end;
$$;

create trigger on_market_created
  after insert on public.markets
  for each row
  execute function public.handle_new_market();

insert into public.market_price_snapshots (market_id, yes_probability, recorded_at)
select id, 50, created_at
from public.markets;

-- Record current implied price for markets that already have trades.
insert into public.market_price_snapshots (market_id, yes_probability, recorded_at)
select m.id, public.compute_market_yes_probability(m.id), now()
from public.markets m
where exists (
  select 1
  from public.positions p
  where p.market_id = m.id
    and (p.yes_shares_cents > 0 or p.no_shares_cents > 0)
);

create or replace function public.buy_market_shares(
  p_market_id uuid,
  p_side text,
  p_amount_cents bigint
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid;
  v_market public.markets%rowtype;
  v_profile public.profiles%rowtype;
  v_yes_shares_cents bigint;
  v_no_shares_cents bigint;
  v_invested_cents bigint;
begin
  v_user_id := auth.uid();
  if v_user_id is null then
    raise exception 'not_authenticated';
  end if;

  if p_side is null or p_side not in ('yes', 'no') then
    raise exception 'invalid_side';
  end if;

  if p_amount_cents is null or p_amount_cents <= 0 then
    raise exception 'invalid_amount';
  end if;

  select *
  into v_market
  from public.markets
  where id = p_market_id;

  if not found then
    raise exception 'market_not_found';
  end if;

  if v_market.status <> 'open' then
    raise exception 'market_not_open';
  end if;

  if v_market.close_date <= now() then
    raise exception 'market_expired';
  end if;

  select *
  into v_profile
  from public.profiles
  where id = v_user_id
  for update;

  if not found then
    raise exception 'profile_not_found';
  end if;

  if v_profile.balance_cents < p_amount_cents then
    raise exception 'insufficient_balance';
  end if;

  update public.profiles
  set balance_cents = balance_cents - p_amount_cents
  where id = v_user_id;

  insert into public.positions (
    user_id,
    market_id,
    yes_shares_cents,
    no_shares_cents,
    invested_cents
  )
  values (
    v_user_id,
    p_market_id,
    case when p_side = 'yes' then p_amount_cents else 0 end,
    case when p_side = 'no' then p_amount_cents else 0 end,
    p_amount_cents
  )
  on conflict (user_id, market_id) do update
  set
    yes_shares_cents = public.positions.yes_shares_cents
      + case when p_side = 'yes' then p_amount_cents else 0 end,
    no_shares_cents = public.positions.no_shares_cents
      + case when p_side = 'no' then p_amount_cents else 0 end,
    invested_cents = public.positions.invested_cents + p_amount_cents;

  select yes_shares_cents, no_shares_cents, invested_cents
  into v_yes_shares_cents, v_no_shares_cents, v_invested_cents
  from public.positions
  where user_id = v_user_id
    and market_id = p_market_id;

  insert into public.ledger_entries (
    user_id,
    market_id,
    amount_cents,
    entry_type,
    description
  )
  values (
    v_user_id,
    p_market_id,
    -p_amount_cents,
    'trade',
    format('Buy %s shares (fake money)', p_side)
  );

  perform public.record_market_price_snapshot(p_market_id);

  return jsonb_build_object(
    'balance_cents', v_profile.balance_cents - p_amount_cents,
    'yes_shares_cents', v_yes_shares_cents,
    'no_shares_cents', v_no_shares_cents,
    'invested_cents', v_invested_cents
  );
end;
$$;

revoke all on function public.compute_market_yes_probability(uuid) from public;
revoke all on function public.record_market_price_snapshot(uuid) from public;
revoke all on function public.buy_market_shares(uuid, text, bigint) from public;
grant execute on function public.buy_market_shares(uuid, text, bigint) to authenticated;
