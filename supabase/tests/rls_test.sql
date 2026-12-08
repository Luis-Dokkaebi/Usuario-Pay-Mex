-- Pruebas de persistencia (CRUD) y aislamiento RLS. Falla con excepción si algo no cumple.
\set ON_ERROR_STOP on
create schema if not exists test_util;
create or replace function test_util.assert(cond boolean, msg text) returns void language plpgsql as $$
begin if not coalesce(cond, false) then raise exception 'FALLO: %', msg; end if; raise notice 'OK: %', msg; end $$;
grant usage on schema test_util to anon, authenticated;
grant execute on function test_util.assert(boolean, text) to anon, authenticated;

-- Usuario A: crear / leer / actualizar / borrar
set role authenticated;
select set_config('request.jwt.claim.sub', '11111111-1111-1111-1111-111111111111', false);
insert into public.profiles (id, display_name, preferred_state, preferred_city) values (auth.uid(), 'Usuario A', 'CHIH', 'Chihuahua');
update public.profiles set preferred_city = 'Ciudad Juárez' where id = auth.uid();
select test_util.assert((select preferred_city from public.profiles where id = auth.uid()) = 'Ciudad Juárez', 'A crea y actualiza su perfil');
insert into public.saved_products (product_id) values ('sudadera-termica'), ('manta-sherpa');
delete from public.saved_products where product_id = 'manta-sherpa';
select test_util.assert((select count(*) from public.saved_products) = 1, 'A guarda y borra productos');
insert into public.quote_requests (product_id, supplier_id, quantity, notes) values ('sudadera-termica', 'sup-a', 300, 'tallas M y L');
insert into public.recommendations (product_id, action, rationale, confidence, expires_at) values ('sudadera-termica', 'COMPRAR', 'Margen dentro de temporada', 'baja', '2026-12-11');
insert into public.audit_log (action, detail) values ('quote.request', 'sudadera-termica');
insert into public.orders (product_id, quantity) values ('sudadera-termica', 300);
select test_util.assert((select count(*) from public.products) = 9, 'A lee el catálogo DEMO');

-- Usuario A no puede escribir catálogo ni avanzar pedidos
do $$ begin
  begin insert into public.products (id, name, category) values ('hack-x', 'Hack', 'x'); raise exception 'FALLO: A escribió catálogo';
  exception when insufficient_privilege then raise notice 'OK: A no puede escribir catálogo'; end;
  begin insert into public.orders (product_id, quantity, status) values ('sudadera-termica', 1, 'entregado'); raise exception 'FALLO: A creó pedido entregado';
  exception when insufficient_privilege then raise notice 'OK: A no puede crear pedidos ya avanzados'; end;
  begin update public.orders set status = 'entregado'; raise exception 'FALLO: A actualizó estado de pedido';
  exception when insufficient_privilege then raise notice 'OK: A no puede cambiar estado de pedidos'; end;
  begin delete from public.audit_log; raise exception 'FALLO: A borró auditoría';
  exception when insufficient_privilege then raise notice 'OK: A no puede borrar auditoría'; end;
end $$;

-- Usuario B: no ve ni modifica datos de A
select set_config('request.jwt.claim.sub', '22222222-2222-2222-2222-222222222222', false);
select test_util.assert((select count(*) from public.profiles) = 0, 'B no ve el perfil de A');
select test_util.assert((select count(*) from public.saved_products) = 0, 'B no ve guardados de A');
select test_util.assert((select count(*) from public.quote_requests) = 0, 'B no ve cotizaciones de A');
select test_util.assert((select count(*) from public.recommendations) = 0, 'B no ve recomendaciones de A');
select test_util.assert((select count(*) from public.orders) = 0, 'B no ve pedidos de A');
select test_util.assert((select count(*) from public.audit_log) = 0, 'B no ve auditoría de A');
update public.profiles set display_name = 'hackeado' where id = '11111111-1111-1111-1111-111111111111';
delete from public.quote_requests;
do $$ begin
  begin insert into public.saved_products (user_id, product_id) values ('11111111-1111-1111-1111-111111111111', 'luces-led-cortina'); raise exception 'FALLO: B insertó a nombre de A';
  exception when insufficient_privilege then raise notice 'OK: B no puede insertar a nombre de A'; end;
end $$;

-- Anónimo sin sesión: solo catálogo
set role anon;
select set_config('request.jwt.claim.sub', '', false);
select test_util.assert((select count(*) from public.suppliers) = 3, 'anon lee proveedores DEMO');
do $$ begin
  begin perform 1 from public.profiles; raise exception 'FALLO: anon leyó perfiles';
  exception when insufficient_privilege then raise notice 'OK: anon no accede a perfiles'; end;
end $$;

-- Verificación final como A: sus datos siguen intactos
set role authenticated;
select set_config('request.jwt.claim.sub', '11111111-1111-1111-1111-111111111111', false);
select test_util.assert((select display_name from public.profiles) = 'Usuario A', 'Perfil de A intacto tras intento de B');
select test_util.assert((select count(*) from public.quote_requests) = 1, 'Cotización de A intacta tras intento de B');
reset role;
select test_util.assert((select bool_and(rowsecurity) from pg_tables where schemaname = 'public'), 'RLS activo en todas las tablas públicas');
