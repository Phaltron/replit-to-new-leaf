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

## ETH Pulse (migrated from Replit)
- The dashboard renders inside `<ClientOnly>` on `/`: hooks read localStorage in useState initializers, which would mismatch SSR.
- Saved fields and the trade plan journal stay in browser localStorage (as in the source); there is no backend or database.
- Market data comes straight from Coinbase's public WebSocket/REST in the browser (src/providers); no keys needed.
- Dashboard is shared per coin (`/` ETH, `/btc` BTC) via `assets` in config/app.ts; each coin's saved fields use its own storagePrefix (ETH keeps the original keys).
- Estimate volatility uses a separate one-second live sampler, not minute candles; require complete 5/15-minute coverage for actionable decisions to avoid fabricated high-frequency returns.
- Financial calculations stay in the pure estimate domain module with boundary tests; use jStat for the Student-t CDF, max of normalized EWMA window variances, and literal dollar-ceiling order fees amortized by contract count.
