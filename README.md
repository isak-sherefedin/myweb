# Isak Sherefedin's portfolio

Responsive static portfolio, deployed with Netlify. Public content is read from Supabase; the private editor at `/admin/` uses Supabase Auth and Row Level Security.

## Supabase setup

1. In the Supabase SQL Editor for project `xuhkdtbemazggxotmsbj`, run [`supabase/migrations/20261210000000_portfolio_content.sql`](./supabase/migrations/20261210000000_portfolio_content.sql). It creates the content table, inserts the starter portfolio, grants public read access, and restricts updates to `isaksherefedin@gmail.com`.
2. In **Authentication → Users**, invite `isaksherefedin@gmail.com` so the admin account exists. The editor sends magic links only to this address and does not allow sign-ups.
3. In **Authentication → URL Configuration**, set the Site URL to `https://thriving-valkyrie-def91b.netlify.app` and add `https://thriving-valkyrie-def91b.netlify.app/admin/` to the allowed redirect URLs.
4. The project URL and publishable key are configured in [`supabase-config.js`](./supabase-config.js). The publishable key is intended for browser use; never put a `service_role` or secret key in this repository.

## Netlify

[`netlify.toml`](./netlify.toml) configures this dependency-free static site to publish from the repository root. The existing site is `https://thriving-valkyrie-def91b.netlify.app`. Connect it to `isak-sherefedin/myweb` on branch `main` if it is not already linked; Netlify deploys each push automatically.

After running the SQL and inviting the admin user, sign in at `https://thriving-valkyrie-def91b.netlify.app/admin/`. Supabase RLS allows anyone to read the public portfolio row, but only the configured admin email to edit it.
