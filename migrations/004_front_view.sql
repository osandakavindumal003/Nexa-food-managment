alter table order_lines drop constraint if exists order_lines_order_type_check;
alter table production_entries drop constraint if exists production_entries_order_type_check;
alter table order_schedules drop constraint if exists order_schedules_order_type_check;

create table if not exists orders (
  id text primary key,
  name text not null,
  code text not null,
  status text not null default 'operating',
  dispatch_on date
);

insert into orders (id, name, code, status, dispatch_on)
select
  order_type,
  case when order_type = 'korean' then 'Korean Order' else 'Dabulla Veggies' end,
  case when order_type = 'korean' then 'KO' else 'DV' end,
  case when cancelled then 'cancelled' else 'operating' end,
  dispatch_on
from order_schedules
on conflict (id) do nothing;

insert into orders (id, name, code, status)
values
  ('korean', 'Korean Order', 'KO', 'operating'),
  ('dabulla', 'Dabulla Veggies', 'DV', 'operating')
on conflict (id) do nothing;

alter table load_entries add column if not exists order_id text;
alter table load_entries add column if not exists carton_size text;

update load_entries set order_id = 'dabulla' where order_id is null;
update load_entries set carton_size = 'Large' where carton_size is null;

create table if not exists purchases (
  id serial primary key,
  purchased_on date not null,
  order_id text,
  product_name text,
  material text not null,
  quantity numeric not null default 0,
  unit text,
  unit_cost numeric not null default 0,
  transport numeric not null default 0,
  payment_status text not null default 'Cash',
  supplier text,
  reference text,
  notes text
);

create table if not exists dispatch_sessions (
  order_id text primary key,
  running boolean not null default false,
  started_at timestamptz,
  elapsed_seconds integer not null default 0
);

create table if not exists order_history (
  id serial primary key,
  order_id text not null,
  order_name text not null,
  dispatch_on date,
  status text not null,
  loading_seconds integer not null default 0,
  snapshot jsonb not null,
  created_at timestamptz not null default now()
);
