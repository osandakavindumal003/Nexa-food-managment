create table if not exists order_lines (
  id serial primary key,
  order_type text not null check (order_type in ('korean', 'dabulla')),
  product_name text not null,
  pack_size_label text,
  pack_size_g numeric,
  packs_per_carton integer not null default 0,
  cartons integer not null default 0,
  paid_rs numeric not null default 0,
  sort_order integer not null default 0
);

create table if not exists production_entries (
  id serial primary key,
  produced_on date not null,
  order_type text not null check (order_type in ('korean', 'dabulla')),
  product_name text not null,
  pack_size_g numeric,
  with_label integer not null default 0,
  without_label integer not null default 0,
  line_status text,
  raw_materials_kg numeric
);

create table if not exists load_entries (
  id serial primary key,
  loaded_on date,
  product_name text not null,
  pack_size_label text,
  packs_per_carton integer not null default 0,
  cartons integer not null default 0
);

create index if not exists order_lines_type_idx on order_lines (order_type, sort_order);
create index if not exists production_entries_date_idx on production_entries (produced_on, product_name);
create index if not exists load_entries_product_idx on load_entries (product_name, pack_size_label);
