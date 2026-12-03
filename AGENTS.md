<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## TRR app
- Domain rules (codes, clinics, outcomes, response-time goal, audit) live in src/lib/trr.ts with tests in src/test/trr.test.ts — one source of truth for form, table and dashboard.
- Audit status is computed from stored times, never stored — so changing the goal re-audits history.
- Table `acionamentos` is open to anyone (no login) by explicit user choice; home page is src/routes/index.tsx.
- Painel is its own page at /painel (src/routes/painel.tsx), not a tab; the shared header/nav lives in src/routes/__root.tsx around <Outlet />.
- Painel page is behind a shared password (secret PAINEL_SENHA) checked server-side in src/lib/painel.functions.ts; unlock kept in sessionStorage — cosmetic gate, data itself is public.
