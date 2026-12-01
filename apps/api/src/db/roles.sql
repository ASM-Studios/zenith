\set ON_ERROR_STOP on
\getenv migrate_user POSTGRES_MIGRATE_USER
\getenv migrate_password POSTGRES_MIGRATE_PASSWORD
\getenv app_user POSTGRES_APP_USER
\getenv app_password POSTGRES_APP_PASSWORD

SELECT format('CREATE ROLE %I', role)
FROM unnest(ARRAY[:'migrate_user', :'app_user']) AS role
WHERE NOT EXISTS (SELECT FROM pg_roles WHERE rolname = role) \gexec

SELECT format('ALTER ROLE %I LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION NOBYPASSRLS PASSWORD %L', role, password)
FROM (VALUES (:'migrate_user', :'migrate_password'), (:'app_user', :'app_password')) AS login(role, password) \gexec

SELECT format('ALTER DATABASE %I OWNER TO %I', current_database(), :'migrate_user') \gexec
SELECT format('REVOKE ALL ON DATABASE %I FROM PUBLIC', current_database()) \gexec
SELECT format('GRANT CONNECT ON DATABASE %I TO %I', current_database(), :'app_user') \gexec

SELECT format('ALTER SCHEMA %I OWNER TO %I', nspname, :'migrate_user')
FROM pg_namespace WHERE nspname = 'drizzle' \gexec
SELECT format('ALTER TABLE %I.%I OWNER TO %I', schemaname, tablename, :'migrate_user')
FROM pg_tables WHERE schemaname IN ('public', 'drizzle') AND tableowner <> :'migrate_user' \gexec

GRANT USAGE ON SCHEMA public TO :"app_user";
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO :"app_user";
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO :"app_user";
ALTER DEFAULT PRIVILEGES FOR ROLE :"migrate_user" IN SCHEMA public GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO :"app_user";
ALTER DEFAULT PRIVILEGES FOR ROLE :"migrate_user" IN SCHEMA public GRANT USAGE, SELECT ON SEQUENCES TO :"app_user";
