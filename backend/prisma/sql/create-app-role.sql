-- PostgreSQL Non-Superuser Application Role Setup (Prep for Full Runtime RLS)
-- Run as PostgreSQL superuser (`postgres`) after schema deployment and `enable-rls.sql`.
--
-- IMPORTANT: Keep runtime DATABASE_URL on `postgres` until auth lookup queries
-- (`AuthCredentialsService`, `JwtStrategy`, `AdminAuthService`) and v1 services
-- execute inside `PrismaService.runWithRlsContext(...)` or use a scoped auth policy.

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'marketplace_app') THEN
    CREATE ROLE marketplace_app WITH LOGIN PASSWORD 'CHANGE_ME_STRONG_APP_PASSWORD'
      NOSUPERUSER NOCREATEDB NOCREATEROLE NOBYPASSRLS;
  END IF;
END
$$;

GRANT USAGE ON SCHEMA public TO marketplace_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO marketplace_app;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO marketplace_app;

ALTER DEFAULT PRIVILEGES IN SCHEMA public
  GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO marketplace_app;

ALTER DEFAULT PRIVILEGES IN SCHEMA public
  GRANT USAGE, SELECT ON SEQUENCES TO marketplace_app;
