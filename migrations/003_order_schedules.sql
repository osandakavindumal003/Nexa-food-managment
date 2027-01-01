create table if not exists order_schedules (
  order_type text primary key check (order_type in ('korean', 'dabulla')),
  dispatch_on date,
  cancelled boolean not null default false
);

insert into order_schedules (order_type)
values ('korean'), ('dabulla')
on conflict (order_type) do nothing;
