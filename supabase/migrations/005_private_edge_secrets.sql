-- Service-role-only table for Edge Function secrets fallback.
-- RLS is enabled with ZERO policies and privileges are revoked from anon & authenticated,
-- so ONLY Supabase Edge Functions using SUPABASE_SERVICE_ROLE_KEY can read it.

CREATE TABLE IF NOT EXISTS public.private_edge_secrets (
  name text PRIMARY KEY,
  value text NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.private_edge_secrets ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.private_edge_secrets FROM anon, authenticated;
