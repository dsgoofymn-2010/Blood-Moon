"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { Competition } from "@/data/competitions";
import { usePrefersReducedMotion } from "@/lib/usePrefersReducedMotion";
import { formatDecimal } from "@/lib/utils";

const SHORT_NAMES: Record<string, string> = {
  "backdoorctf-2026": "BackdoorCTF",
  "l3m0n-ctf-2026-quals": "L3m0n CTF",
  "h7ctf-2026-quals": "H7CTF",
  "tfc-ctf-2026": "TFC CTF",
  "compfest-ctf-2026": "COMPFEST",
  "n1ph3rs-3-0-ctf": "$N1PH€RS",
  "scriptctf-2026": "scriptCTF",
  "tjctf-2026": "TJCTF",
};

interface ChartDatum {
  id: string;
  name: string;
  shortName: string;
  rank: number;
  ratingPoints: number;
}

interface RatingChartProps {
  competitions: Competition[];
}

export function RatingChart({ competitions }: RatingChartProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const animate = !usePrefersReducedMotion();

  useEffect(() => {
    const element = containerRef.current;
    if (!element) return;

    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (entry) setWidth(Math.max(0, Math.floor(entry.contentRect.width)));
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const data = useMemo<ChartDatum[]>(
    () =>
      [...competitions]
        .sort((a, b) => b.ratingPoints - a.ratingPoints)
        .map((event) => ({
          id: event.id,
          name: event.name,
          shortName: SHORT_NAMES[event.id] ?? event.name,
          rank: event.rank,
          ratingPoints: event.ratingPoints,
        })),
    [competitions],
  );

  const height = width > 0 && width < 460 ? 330 : 356;
  const tickSize = width > 0 && width < 460 ? 9.5 : 10.5;
  const yAxisWidth = width > 0 && width < 460 ? 82 : 96;

  return (
    <figure>
      <div
        ref={containerRef}
        className="w-full"
        style={{ height }}
        role="img"
        aria-label={`Bar chart of CTFtime Rating Points contributed by each recorded event. Highest is ${data[0]?.name ?? "none"} with ${formatDecimal(data[0]?.ratingPoints ?? 0)} rating points.`}
      >
        {width > 0 ? (
          <BarChart
            width={width}
            height={height}
            data={data}
            layout="vertical"
            margin={{ top: 6, right: 18, bottom: 4, left: 0 }}
            barCategoryGap={9}
          >
            <CartesianGrid horizontal={false} stroke="#1f1f1f" strokeDasharray="3 6" />
            <XAxis
              type="number"
              domain={[0, 14]}
              ticks={[0, 2, 4, 6, 8, 10, 12, 14]}
              tick={{
                fill: "#8d8d8d",
                fontSize: tickSize,
                fontFamily: "JetBrains Mono, monospace",
              }}
              axisLine={{ stroke: "#2a2a2a" }}
              tickLine={false}
              tickMargin={8}
            />
            <YAxis
              type="category"
              dataKey="shortName"
              width={yAxisWidth}
              tick={{
                fill: "#d4d4d4",
                fontSize: tickSize + 0.5,
                fontFamily: "JetBrains Mono, monospace",
              }}
              axisLine={false}
              tickLine={false}
              tickMargin={6}
            />
            <Tooltip
              cursor={{ fill: "rgba(204, 0, 0, 0.09)" }}
              wrapperStyle={{ outline: "none", zIndex: 5 }}
              contentStyle={{
                backgroundColor: "#080808",
                border: "1px solid #3a1414",
                borderRadius: 0,
                padding: "12px 14px",
                boxShadow: "0 18px 44px rgba(0, 0, 0, 0.55)",
              }}
              labelStyle={{
                color: "#f5f5f5",
                fontFamily: "JetBrains Mono, monospace",
                fontSize: 11,
                marginBottom: 4,
              }}
              itemStyle={{
                color: "#ff6a6a",
                fontFamily: "JetBrains Mono, monospace",
                fontSize: 11,
              }}
              formatter={(value) => [
                `${formatDecimal(Number(value), 3)} rating points`,
                "Rating contribution",
              ]}
              labelFormatter={(label, payload) => {
                const datum = payload?.[0]?.payload as ChartDatum | undefined;
                if (!datum) return String(label);
                return `${datum.name} / Rank #${datum.rank}`;
              }}
            />
            <Bar dataKey="ratingPoints" name="Rating contribution" isAnimationActive={animate} animationDuration={900} animationEasing="ease-out">
              {data.map((entry, index) => (
                <Cell
                  key={entry.id}
                  fill={index === 0 ? "#ff1414" : index === 1 ? "#d40a0a" : "#a30606"}
                />
              ))}
            </Bar>
          </BarChart>
        ) : null}
      </div>

      <figcaption className="sr-only">
        CTFtime Rating Points by event:
        <ul>
          {data.map((entry) => (
            <li key={entry.id}>
              {entry.name}: {formatDecimal(entry.ratingPoints)} rating points, placement #{entry.rank}.
            </li>
          ))}
        </ul>
      </figcaption>
    </figure>
  );
}
