---
name: postgres-rls-audit
description: Audit PostgreSQL Row-Level Security coverage, missing policies, and tenant-isolation indexes cleanly.
---

# PostgreSQL Row-Level Security (RLS) Audit Playbook

## 1. Find Public Tables Missing `ENABLE ROW LEVEL SECURITY`
```sql
SELECT schemaname, tablename, rowsecurity
FROM pg_tables
WHERE schemaname = 'public'
  AND rowsecurity = false
ORDER BY tablename;
```

## 2. Detect Tables With RLS Enabled But Zero Policies (Default-Deny Trap)
```sql
SELECT t.tablename
FROM pg_tables t
LEFT JOIN pg_policies p ON p.schemaname = t.schemaname AND p.tablename = t.tablename
WHERE t.schemaname = 'public' AND t.rowsecurity = true AND p.policyname IS NULL;
```

## 3. Verify `FORCE ROW LEVEL SECURITY` & Non-Superuser App Role
Application database connections must **not** use a `SUPERUSER` or `BYPASSRLS` role:
```sql
SELECT rolname, rolsuper, rolbypassrls FROM pg_roles WHERE rolcanlogin = true;
```

## 4. Index Every `tenant_id` / `user_id` Policy Column
Policies scanning unindexed foreign keys cause sequential-scan bottlenecks under load:
```sql
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_records_tenant_id ON public.records (tenant_id);
```

## 5. Verification Inside Transaction (Safe Non-Mutating Test)
```sql
BEGIN;
SET LOCAL ROLE app_user;
SET LOCAL app.current_tenant_id = 'tenant_a';
SELECT count(*) FROM public.records WHERE tenant_id <> 'tenant_a'; -- Must return 0
ROLLBACK;
```
