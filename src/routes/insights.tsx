import { createFileRoute } from "@tanstack/react-router";
import type { ReactNode } from "react";
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Legend, Line, LineChart, PolarAngleAxis, PolarGrid,
  PolarRadiusAxis, Radar, RadarChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import { insights14, PATHS, STAT_PATH, type StatId } from "@/data/mock";
import { useGame } from "@/store/game";

export const Route = createFileRoute("/insights")({
  head: () => ({
    meta: [
      { title: "Insights — Questline" },
      { name: "description", content: "Sleep, steps, focus, study and stat balance over the last 14 days." },
      { property: "og:title", content: "Insights — Questline" },
      { property: "og:description", content: "Sleep, steps, focus, study and stat balance over the last 14 days." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: InsightsPage,
});

const axis = { stroke: "var(--muted-foreground)", fontSize: 11, tickLine: false, axisLine: false };
const tooltip = {
  contentStyle: { background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 12, color: "var(--foreground)" },
  cursor: { fill: "var(--muted)", opacity: 0.4 },
};

function Card({ title, sub, children, className = "" }: { title: string; sub: string; children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-3xl border border-border bg-card p-5 ${className}`}>
      <h2 className="text-lg font-bold">{title}</h2>
      <p className="mb-3 text-xs text-muted-foreground">{sub}</p>
      <div className="h-56">{children}</div>
    </section>
  );
}

function InsightsPage() {
  const stats = useGame((s) => s.user.stats);
  const radar = (Object.keys(stats) as StatId[]).map((k) => ({ stat: `${k} · ${PATHS[STAT_PATH[k]].label}`, value: stats[k] }));
  const avg = (k: "sleep" | "steps" | "focus") => Math.round(insights14.reduce((a, d) => a + d[k], 0) / insights14.length * 10) / 10;

  return (
    <div className="mx-auto max-w-6xl p-4 md:p-8">
      <h1 className="text-3xl font-bold">Insights</h1>
      <p className="mb-6 text-sm text-muted-foreground">Your last 14 days at a glance.</p>
      <div className="grid gap-4 md:grid-cols-2">
        <Card title="Stat balance" sub="Your four paths right now" className="md:row-span-2">
          <ResponsiveContainer>
            <RadarChart data={radar} outerRadius="72%">
              <PolarGrid stroke="var(--border)" />
              <PolarAngleAxis dataKey="stat" tick={{ fill: "var(--foreground)", fontSize: 11 }} />
              <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
              <Radar dataKey="value" stroke="var(--xp)" fill="var(--xp)" fillOpacity={0.35} strokeWidth={2} />
              <Tooltip {...tooltip} />
            </RadarChart>
          </ResponsiveContainer>
        </Card>
        <Card title="Sleep" sub={`Hours per night · avg ${avg("sleep")}h`}>
          <ResponsiveContainer>
            <LineChart data={insights14}>
              <CartesianGrid stroke="var(--border)" vertical={false} />
              <XAxis dataKey="date" {...axis} /><YAxis domain={[5, 9]} {...axis} width={28} />
              <Tooltip {...tooltip} />
              <Line type="monotone" dataKey="sleep" stroke="var(--mind)" strokeWidth={3} dot={{ r: 3, fill: "var(--mind)" }} />
            </LineChart>
          </ResponsiveContainer>
        </Card>
        <Card title="Steps" sub={`Daily steps · avg ${avg("steps").toLocaleString("en")}`}>
          <ResponsiveContainer>
            <BarChart data={insights14}>
              <CartesianGrid stroke="var(--border)" vertical={false} />
              <XAxis dataKey="date" {...axis} /><YAxis {...axis} width={40} />
              <Tooltip {...tooltip} />
              <Bar dataKey="steps" fill="var(--body)" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
        <Card title="Focus" sub={`Deep-focus minutes · avg ${avg("focus")} min`}>
          <ResponsiveContainer>
            <AreaChart data={insights14}>
              <defs>
                <linearGradient id="focusFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--learning)" stopOpacity={0.6} />
                  <stop offset="100%" stopColor="var(--learning)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="var(--border)" vertical={false} />
              <XAxis dataKey="date" {...axis} /><YAxis {...axis} width={32} />
              <Tooltip {...tooltip} />
              <Area type="monotone" dataKey="focus" stroke="var(--learning)" strokeWidth={2} fill="url(#focusFill)" />
            </AreaChart>
          </ResponsiveContainer>
        </Card>
        <Card title="Study hours by subject" sub="Coding, Biology and Psychology per day" className="md:col-span-2">
          <ResponsiveContainer>
            <BarChart data={insights14}>
              <CartesianGrid stroke="var(--border)" vertical={false} />
              <XAxis dataKey="date" {...axis} /><YAxis {...axis} width={28} />
              <Tooltip {...tooltip} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="Coding" stackId="s" fill="var(--learning)" />
              <Bar dataKey="Biology" stackId="s" fill="var(--nutrition)" />
              <Bar dataKey="Psychology" stackId="s" fill="var(--mind)" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>
    </div>
  );
}
