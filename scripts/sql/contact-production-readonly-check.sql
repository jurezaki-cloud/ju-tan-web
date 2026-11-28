-- READ ONLY. Connect using the deployed CONTACT_DATABASE_URL runtime role.
-- First verify its target is ju-tan-contact-prod / wandering-meadow-52429930.
-- Never run against Office; do not paste connection strings into evidence.
BEGIN READ ONLY;
SELECT current_database() AS database_name, current_user AS runtime_role;
SELECT rolname, rolsuper, rolcreatedb, rolcreaterole, rolbypassrls, rolreplication
FROM pg_roles WHERE rolname = current_user;
SELECT ssl, version FROM pg_stat_ssl WHERE pid = pg_backend_pid();
SELECT to_regclass('public.contact_inbox_confirmed') AS confirmed_table,
       to_regclass('public.contact_inbox_daily') AS daily_view;
SELECT column_name, data_type, is_nullable
FROM information_schema.columns
WHERE table_schema='public' AND table_name='contact_inbox_confirmed'
ORDER BY ordinal_position;
SELECT conname, pg_get_constraintdef(oid) AS definition
FROM pg_constraint WHERE conrelid=to_regclass('public.contact_inbox_confirmed');
SELECT has_schema_privilege(current_user,'public','CREATE') AS can_create_in_public,
       has_database_privilege(current_user,current_database(),'CREATE') AS can_create_schema;
-- The following intentionally fails if schema is missing; do not auto-create it.
SELECT has_table_privilege(current_user,'public.contact_inbox_confirmed','SELECT') AS can_select,
       has_table_privilege(current_user,'public.contact_inbox_confirmed','INSERT') AS can_insert,
       has_table_privilege(current_user,'public.contact_inbox_confirmed','UPDATE') AS can_update,
       has_table_privilege(current_user,'public.contact_inbox_confirmed','DELETE') AS can_delete,
       has_table_privilege(current_user,'public.contact_inbox_confirmed','TRUNCATE') AS can_truncate;
SELECT count(*) AS confirmed_total,
       count(*) - count(DISTINCT intent_id) AS duplicate_intents
FROM public.contact_inbox_confirmed;
SELECT has_table_privilege(current_user,'public.contact_inbox_daily','SELECT') AS can_read_daily;
SELECT r.rolname AS inherited_role, r.rolsuper, r.rolcreatedb, r.rolcreaterole, r.rolbypassrls
FROM pg_roles r WHERE r.oid <> (SELECT oid FROM pg_roles WHERE rolname=current_user)
AND pg_has_role(current_user,r.oid,'MEMBER');
SELECT c.relname, pg_get_userbyid(c.relowner) = current_user AS runtime_owns_relation
FROM pg_class c WHERE c.oid IN (to_regclass('public.contact_inbox_confirmed'),to_regclass('public.contact_inbox_daily'));
ROLLBACK;

