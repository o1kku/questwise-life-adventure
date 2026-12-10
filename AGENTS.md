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
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Questline
- All mock data lives in src/data/mock.ts and all app state in the zustand store src/store/game.ts — demo has no backend.
- Path color classes come from the literal map in src/components/questline/pathStyles.ts so Tailwind sees them.
- canvas-confetti is imported dynamically inside effects (browser-only).
- AI companion text comes from server functions in src/lib/companion.functions.ts (Lovable AI Gateway, streamed); the UI waits at most 5 s via withFallback (src/lib/with-timeout.ts) and shows the hardcoded mock message otherwise. The gateway call itself is never aborted.
- Skill tree UI lives in src/components/questline/SkillTree.tsx, shared by /paths and the Hub's slide-in questline panel.
- The Hub avatar is a react-three-fiber particle cloud (Avatar3D.tsx) sampled from angular box parts, lazy-loaded behind ClientOnly with the SVG Avatar as fallback; palette is hex because three.js can't parse oklch tokens.
- Pose tracking: src/lib/squat.ts is user-supplied verbatim (ts-nocheck header only); usePoseLandmarker keeps one module-level landmarker so StrictMode doesn't create two.
