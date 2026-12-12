"use client";

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { ChartContainer, ChartLegend, ChartLegendContent, ChartTooltip, ChartTooltipContent, type ChartConfig } from "./ui/chart";

const config = {
  whatsapp: { label: "WhatsApp", color: "var(--chart-2)" },
  call: { label: "Call", color: "var(--chart-1)" },
} satisfies ChartConfig;

const short = (day: string) => new Date(`${day}T00:00:00+05:30`).toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "Asia/Kolkata" });

/** Taps per day, WhatsApp and Call stacked. */
export function ClicksChart({ data }: { data: { day: string; whatsapp: number; call: number }[] }) {
  const rows = data.map((d) => ({ ...d, label: short(d.day) }));
  return (
    <ChartContainer config={config} className="aspect-auto h-[260px] w-full">
      <BarChart data={rows} margin={{ left: -16, right: 8 }}>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={8} minTickGap={24} />
        <YAxis allowDecimals={false} tickLine={false} axisLine={false} width={40} />
        <ChartTooltip content={<ChartTooltipContent />} />
        <ChartLegend content={<ChartLegendContent />} />
        <Bar dataKey="whatsapp" stackId="a" fill="var(--color-whatsapp)" radius={[0, 0, 4, 4]} />
        <Bar dataKey="call" stackId="a" fill="var(--color-call)" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ChartContainer>
  );
}
