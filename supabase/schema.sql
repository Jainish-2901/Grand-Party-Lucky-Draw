-- ============================================
-- 1. PARTICIPANTS TABLE
-- ============================================
create table if not exists participants (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null unique,
  registered_at timestamptz default now(),
  has_won boolean default false,
  is_disqualified boolean default false
);

-- ============================================
-- 2. EVENT_STATE TABLE (single row)
-- ============================================
create table if not exists event_state (
  id int primary key default 1,
  status text not null default 'waiting',
  registration_ends_at timestamptz,
  spin_ends_at timestamptz,
  current_winner_id uuid references participants(id),
  round_number int default 1,
  constraint single_row check (id = 1)
);

-- insert the one and only row if not exists
insert into event_state (id, status) values (1, 'waiting')
on conflict (id) do nothing;

-- ============================================
-- 3. WINNERS LOG (history)
-- ============================================
create table if not exists winners_log (
  id uuid primary key default gen_random_uuid(),
  participant_id uuid references participants(id),
  round_number int,
  outcome text check (outcome in ('confirmed', 'absent')),
  created_at timestamptz default now()
);

-- ============================================
-- 4. ENABLE ROW LEVEL SECURITY
-- ============================================
alter table participants enable row level security;
alter table event_state enable row level security;
alter table winners_log enable row level security;

-- ============================================
-- 5. POLICIES: participants
-- ============================================

drop policy if exists "Public can view participants" on participants;
create policy "Public can view participants"
on participants for select
using (true);

drop policy if exists "Public can register during open window" on participants;
create policy "Public can register during open window"
on participants for insert
with check (
  (select status from event_state where event_state.id = 1) = 'registration_open'
);

drop policy if exists "Admin can update participants" on participants;
create policy "Admin can update participants"
on participants for update
using (auth.role() = 'authenticated');

-- ============================================
-- 6. POLICIES: event_state
-- ============================================

drop policy if exists "Public can view event state" on event_state;
create policy "Public can view event state"
on event_state for select
using (true);

drop policy if exists "Admin can update event state" on event_state;
create policy "Admin can update event state"
on event_state for update
using (auth.role() = 'authenticated');

-- ============================================
-- 7. POLICIES: winners_log
-- ============================================

drop policy if exists "Public can view winners log" on winners_log;
create policy "Public can view winners log"
on winners_log for select
using (true);

drop policy if exists "Admin can insert winners log" on winners_log;
create policy "Admin can insert winners log"
on winners_log for insert
with check (auth.role() = 'authenticated');

-- ============================================
-- 8. RPC FUNCTION: pick_winner (Fixed Ambiguity)
-- ============================================
create or replace function pick_winner()
returns jsonb
language plpgsql
security definer
as $$
declare
  picked_id uuid;
  picked_name text;
  picked_email text;
begin
  -- clear previous "has_won" flag
  update participants set has_won = false where participants.has_won = true;

  -- pick random eligible participant
  select p.id, p.name, p.email into picked_id, picked_name, picked_email
  from participants p
  where p.is_disqualified = false and p.has_won = false
  order by random()
  limit 1;

  if picked_id is null then
    raise exception 'No eligible participants left';
  end if;

  -- mark as winner
  update participants set has_won = true where participants.id = picked_id;

  -- update event_state
  update event_state set current_winner_id = picked_id where event_state.id = 1;

  return jsonb_build_object('id', picked_id, 'name', picked_name, 'email', picked_email);
end;
$$;

-- ============================================
-- 9. RPC FUNCTION: mark_absent_and_respin (Fixed Ambiguity)
-- ============================================
create or replace function mark_absent_and_respin()
returns jsonb
language plpgsql
security definer
as $$
declare
  old_winner_id uuid;
  cur_round int;
  res jsonb;
begin
  select current_winner_id, round_number into old_winner_id, cur_round from event_state where event_state.id = 1;

  if old_winner_id is null then
    raise exception 'No current winner to mark absent';
  end if;

  -- log as absent
  insert into winners_log (participant_id, round_number, outcome)
  values (old_winner_id, cur_round, 'absent');

  -- disqualify old winner, reset has_won
  update participants
  set is_disqualified = true, has_won = false
  where participants.id = old_winner_id;

  -- increment round
  update event_state set round_number = cur_round + 1 where event_state.id = 1;

  -- pick new winner
  res := pick_winner();
  return res;
end;
$$;

-- ============================================
-- 10. RPC FUNCTION: confirm_winner
-- ============================================
create or replace function confirm_winner()
returns void
language plpgsql
security definer
as $$
declare
  winner_id uuid;
  cur_round int;
begin
  select current_winner_id, round_number into winner_id, cur_round from event_state where event_state.id = 1;

  if winner_id is null then
    raise exception 'No winner to confirm';
  end if;

  insert into winners_log (participant_id, round_number, outcome)
  values (winner_id, cur_round, 'confirmed');

  update event_state set status = 'result_declared' where event_state.id = 1;
end;
$$;