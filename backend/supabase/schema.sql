-- مخطط Supabase لخادم Kiyo البديل — الحقول بأسماء عقد التطبيق نفسها
-- psql "postgresql://postgres:<pass>@db.<ref>.supabase.co:5432/postgres" -f schema.sql

create extension if not exists "pgcrypto";

-- ── مخزن الوثيقة (يُستخدم بـ store-supabase.js بلا تعديل على المعالجات) ──
create table if not exists kiyo_state (
  id          text primary key,
  data        jsonb not null default '{}'::jsonb,
  updated_at  timestamptz not null default now()
);

-- ── جداول مُطبَّعة (اختيارية، لمن يريد استعلامات SQL حقيقية) ──
create table if not exists users (
  uid         bigint primary key,
  phone       text unique,
  nick        text,
  avatar      text,
  erban_no    bigint,
  gender      smallint default 1,
  age         smallint default 0,
  signature   text default '',
  user_desc   text default '',
  country     text default 'AE',
  level       int default 1,
  vip_level   int default 0,
  noble_level int default 0,
  charm       bigint default 0,
  wealth      bigint default 0,
  created_at  timestamptz default now()
);

create table if not exists sessions (
  ticket     text primary key,
  uid        bigint references users(uid) on delete cascade,
  created_at timestamptz default now(),
  expires_at timestamptz default now() + interval '30 days'
);

create table if not exists wallets (
  uid            bigint primary key references users(uid) on delete cascade,
  balance        bigint not null default 0 check (balance >= 0),
  total_recharge bigint not null default 0
);

create table if not exists wallets_ledger (
  id        bigserial primary key,
  uid       bigint not null,
  to_uid    bigint,
  kind      text not null,
  gift_id   int,
  num       int,
  amount    bigint,
  created_at timestamptz default now()
);

create table if not exists rooms (
  room_id     bigint primary key,
  title       text not null,
  cover       text,
  avatar      text,
  uid         bigint,
  nick        text,
  online_num  int default 0,
  tag_id      int,
  tag_name    text,
  room_type   text default 'voice',
  room_mode   text default 'normal',
  hot         int default 0,
  live_id     text,
  announcement text default '',
  created_at  timestamptz default now()
);

create table if not exists room_seats (
  room_id    bigint references rooms(room_id) on delete cascade,
  seat_index int not null,
  uid        bigint default 0,
  nick       text default '',
  state      smallint default 0,
  primary key (room_id, seat_index)
);

create table if not exists gifts (
  gift_id int primary key,
  name    text not null,
  price   int not null check (price >= 0),
  icon    text,
  effect  text,
  type    int default 1
);

create table if not exists follows (
  uid        bigint not null,
  target_uid bigint not null,
  created_at timestamptz default now(),
  primary key (uid, target_uid)
);

create table if not exists blacklist (
  uid        bigint not null,
  target_uid bigint not null,
  primary key (uid, target_uid)
);

-- ── الدردشة (تُقرأ عبر Supabase Realtime) ──
create table if not exists messages (
  id         bigserial primary key,
  room_id    bigint not null,
  uid        bigint not null,
  nick       text,
  content    text not null,
  kind       text default 'text',
  created_at timestamptz default now()
);
create index if not exists messages_room_idx on messages (room_id, created_at desc);

-- ── الأمان ──
alter table kiyo_state     enable row level security;
alter table messages       enable row level security;
alter table users          enable row level security;
alter table wallets        enable row level security;
alter table sessions       enable row level security;

-- لا وصول للعميل على الجداول الحساسة: الخادم يستخدم service_role
create policy if not exists "no client access to state"  on kiyo_state for all using (false);
create policy if not exists "no client access to users"  on users      for all using (false);
create policy if not exists "no client access to wallets" on wallets   for all using (false);
create policy if not exists "no client access to sessions" on sessions for all using (false);

-- الرسائل: قراءة فقط للمصادَقين، والكتابة عبر الخادم
create policy if not exists "messages readable" on messages
  for select to authenticated using (true);
create policy if not exists "messages writable by server" on messages
  for insert with check (auth.role() = 'service_role');

-- تخزين الأصول: صور الأغلفة/الأفاتار
insert into storage.buckets (id, name, public)
values ('kiyo-assets', 'kiyo-assets', true)
on conflict (id) do nothing;
