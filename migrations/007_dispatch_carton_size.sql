alter table order_lines add column if not exists carton_size text not null default 'Large';

update order_lines set carton_size = 'Large' where carton_size is null or carton_size = '';

update order_lines set carton_size = 'Small'
where order_type = 'dabulla'
  and product_name in ('Kandakola', 'Green Milkweed Climber', 'Puhul dosi', 'Kathurumurunga');
