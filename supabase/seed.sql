-- Seed DEMO: catálogo ilustrativo. Todas las filas llevan demo_status = 'DEMO'.
-- No contiene publicaciones, creadores, comentarios ni distribuciones geográficas.
insert into public.products (id, name, category, attributes, source_type, demo_status) values
  ('sudadera-termica', 'Sudadera térmica con capucha', 'sudaderas', '{"variant":"Interior afelpado"}', 'catalogo_demo', 'DEMO'),
  ('sudadera-oversize', 'Sudadera oversize básica', 'sudaderas', '{"variant":"Cuello redondo"}', 'catalogo_demo', 'DEMO'),
  ('chamarra-puffer', 'Chamarra puffer ligera', 'chamarras', '{"variant":"Plegable"}', 'catalogo_demo', 'DEMO'),
  ('chaleco-acolchado', 'Chaleco acolchado', 'termica', '{}', 'catalogo_demo', 'DEMO'),
  ('set-termico', 'Set térmico primera capa', 'termica', '{}', 'catalogo_demo', 'DEMO'),
  ('manta-sherpa', 'Manta sherpa doble vista', 'navidad', '{}', 'catalogo_demo', 'DEMO'),
  ('kit-taza-calcetines', 'Kit taza + calcetines navideños', 'navidad', '{}', 'catalogo_demo', 'DEMO'),
  ('guantes-tactiles', 'Guantes tejidos táctiles', 'accesorios', '{}', 'catalogo_demo', 'DEMO'),
  ('luces-led-cortina', 'Luces LED tipo cortina', 'navidad', '{"nom":"por verificar"}', 'catalogo_demo', 'DEMO')
on conflict (id) do nothing;

insert into public.suppliers (id, name, country, verification_status, demo_status) values
  ('sup-a', 'Proveedor Demo A', 'China', 'PENDIENTE', 'DEMO'),
  ('sup-b', 'Proveedor Demo B', 'China', 'PENDIENTE', 'DEMO'),
  ('sup-c', 'Proveedor Demo C', 'México', 'PENDIENTE', 'DEMO')
on conflict (id) do nothing;

insert into public.quotes (product_id, supplier_id, unit_price, currency, moq, lead_time_days, quote_date, expiry_date, conditions, demo_status) values
  ('sudadera-termica', 'sup-a', 6.40, 'USD', 300, 25, '2026-12-08', '2026-12-22', 'FOB Shenzhen · DEMO', 'DEMO'),
  ('sudadera-termica', 'sup-b', 5.89, 'USD', 300, 32, '2026-12-08', '2026-12-22', 'FOB Ningbo · DEMO', 'DEMO'),
  ('manta-sherpa', 'sup-c', 7.20, 'USD', 300, 7, '2026-12-08', '2026-12-15', 'Entrega nacional · DEMO', 'DEMO');
