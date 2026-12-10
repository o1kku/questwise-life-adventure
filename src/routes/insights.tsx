import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/insights")({
  head: () => ({
    meta: [
      { title: "Insights — Questline" },
      { name: "description", content: "Insights for your Questline adventure." },
      { property: "og:title", content: "Insights — Questline" },
      { property: "og:description", content: "Insights for your Questline adventure." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});

function Page() {
  return (
    <div className="mx-auto max-w-3xl p-8">
      <h1 className="text-3xl font-bold">Insights</h1>
      <div className="mt-6 rounded-3xl border border-dashed border-border bg-card p-10 text-center text-muted-foreground">
        This part of the map is still being charted. Coming soon!
      </div>
    </div>
  );
}
