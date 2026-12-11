"use client";

import { useMemo, useState } from "react";
import { geoNaturalEarth1, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import type { GeometryCollection, Topology } from "topojson-specification";
import type { Feature, FeatureCollection, Geometry } from "geojson";
import atlas from "world-atlas/countries-110m.json";
import type { RankedValue } from "@/lib/analytics/dashboard-data";
import { formatCountryLabel } from "@/lib/analytics/geo-labels";
import styles from "./WorldMap.module.css";

const WIDTH = 960;
const HEIGHT = 460;

type Country = Feature<Geometry, { name: string }>;
const topology = atlas as unknown as Topology<{
  countries: GeometryCollection<{ name: string }>;
}>;
const countries = (
  feature(topology, topology.objects.countries) as FeatureCollection<Geometry, { name: string }>
).features.filter((country) => country.properties.name !== "Antarctica") as Country[];

const projection = geoNaturalEarth1().fitSize([WIDTH, HEIGHT], {
  type: "FeatureCollection",
  features: countries,
});
const toPath = geoPath(projection);

const shapes = countries.map((country) => {
  const centroid = toPath.centroid(country);
  return {
    name: country.properties.name,
    d: toPath(country) ?? "",
    cx: Number.isFinite(centroid[0]) ? centroid[0] : WIDTH / 2,
    cy: Number.isFinite(centroid[1]) ? centroid[1] : HEIGHT / 2,
  };
});

// GA4 country names that differ from the world-atlas (Natural Earth) names.
const atlasName: Record<string, string> = {
  "United States": "United States of America",
  "Congo - Kinshasa": "Dem. Rep. Congo",
  "Congo - Brazzaville": "Congo",
  "Dominican Republic": "Dominican Rep.",
  "Bosnia & Herzegovina": "Bosnia and Herz.",
  "North Macedonia": "Macedonia",
  "Côte d’Ivoire": "Côte d'Ivoire",
  "Central African Republic": "Central African Rep.",
  "South Sudan": "S. Sudan",
  "Türkiye": "Turkey",
  "Myanmar (Burma)": "Myanmar",
  "Solomon Islands": "Solomon Is.",
  "Falkland Islands (Islas Malvinas)": "Falkland Is.",
};

// Places too small for the 110m atlas are drawn as dots instead of shapes.
const smallPlaces: Record<string, [number, number]> = {
  Singapore: [103.82, 1.35],
  "Hong Kong": [114.17, 22.32],
  Macao: [113.54, 22.19],
  Bahrain: [50.56, 26.07],
  Malta: [14.38, 35.94],
  Maldives: [73.22, 3.2],
  Mauritius: [57.55, -20.35],
};

interface WorldMapProps {
  countries: RankedValue[];
  cities: RankedValue[];
  locale: "zh" | "en";
  hoveredCountry?: string | null;
  onHoverCountry?: (country: string | null) => void;
}

interface TooltipState {
  country: string;
  xPct: number;
  yPct: number;
}

export function WorldMap({
  countries: visits,
  cities,
  locale,
  hoveredCountry,
  onHoverCountry,
}: WorldMapProps) {
  const [tooltip, setTooltip] = useState<TooltipState | null>(null);

  const text =
    locale === "zh"
      ? {
          title: "访客地理分布",
          noData: "暂无地理数据",
          users: "访客",
          unknown: "未知位置",
          fewer: "少",
          more: "多",
        }
      : {
          title: "Visitor locations",
          noData: "No geographic data",
          users: "visitors",
          unknown: "Unknown location",
          fewer: "Fewer",
          more: "More",
        };

  const known = useMemo(() => visits.filter((row) => row.label !== "(not set)"), [visits]);
  const unknown = visits.find((row) => row.label === "(not set)")?.value ?? 0;

  if (!known.length && !unknown) {
    return <p className={styles.empty}>{text.noData}</p>;
  }

  const totalKnown = Math.max(
    1,
    known.reduce((sum, row) => sum + row.value, 0),
  );
  const max = Math.max(1, ...known.map((row) => row.value));
  const strength = (users: number) => 0.34 + 0.66 * Math.sqrt(users / max);

  const byAtlasName = new Map(known.map((row) => [atlasName[row.label] ?? row.label, row]));
  const byCountryName = new Map(known.map((row) => [row.label, row]));

  const topCitiesFor = (country: string) =>
    cities
      .map((city) => city.label.split(" · "))
      .filter(([c, , cityName]) => c === country && cityName && cityName !== "(not set)")
      .slice(0, 3)
      .map((parts) => parts[2]);

  const titleLabel = (row: RankedValue) => {
    const topCities = topCitiesFor(row.label);
    const citySuffix = topCities.length ? ` · ${topCities.join(", ")}` : "";
    return `${row.label}: ${row.value} ${text.users}${citySuffix}`;
  };

  const dots = known
    .filter((row) => smallPlaces[row.label])
    .map((row) => {
      const [x, y] = projection(smallPlaces[row.label]) ?? [0, 0];
      return { row, x, y };
    });

  const activeTooltipCountry = tooltip?.country ?? null;
  const activeRow = activeTooltipCountry ? byCountryName.get(activeTooltipCountry) : null;
  const activeCities = activeTooltipCountry ? topCitiesFor(activeTooltipCountry) : [];

  const handleEnter = (countryLabel: string, cx: number, cy: number) => {
    setTooltip({
      country: countryLabel,
      xPct: Math.min(82, Math.max(18, (cx / WIDTH) * 100)),
      yPct: Math.max(12, (cy / HEIGHT) * 100),
    });
    onHoverCountry?.(countryLabel);
  };

  const handleLeave = () => {
    setTooltip(null);
    onHoverCountry?.(null);
  };

  return (
    <figure className={styles.container}>
      <div className={styles.mapStage} onMouseLeave={handleLeave}>
        {activeRow && tooltip && (
          <div
            className={styles.tooltip}
            style={{ left: `${tooltip.xPct}%`, top: `${tooltip.yPct}%` }}
          >
            <div className={styles.tooltipHead}>
              <span>{formatCountryLabel(activeRow.label, locale).flag}</span>
              <strong>{formatCountryLabel(activeRow.label, locale).name}</strong>
            </div>
            <div className={styles.tooltipMetric}>
              <span>
                {activeRow.value.toLocaleString()} {text.users}
              </span>
              <span>{Math.round((activeRow.value / totalKnown) * 100)}%</span>
            </div>
            {activeCities.length > 0 && (
              <div className={styles.tooltipCities}>{activeCities.join(" · ")}</div>
            )}
          </div>
        )}

        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          className={styles.map}
          role="img"
          aria-label={text.title}
        >
          {shapes.map(({ name, d, cx, cy }) => {
            const row = byAtlasName.get(name);
            const isHighlighted = row && hoveredCountry === row.label;
            return (
              <path
                key={name}
                d={d}
                className={
                  isHighlighted
                    ? `${styles.visited} ${styles.highlighted}`
                    : row
                      ? styles.visited
                      : styles.country
                }
                style={row ? { fillOpacity: isHighlighted ? 1 : strength(row.value) } : undefined}
                onMouseEnter={row ? () => handleEnter(row.label, cx, cy) : undefined}
                onMouseLeave={row ? handleLeave : undefined}
              >
                <title>{row ? titleLabel(row) : name}</title>
              </path>
            );
          })}
          {dots.map(({ row, x, y }) => {
            const isHighlighted = hoveredCountry === row.label;
            return (
              <g key={row.label}>
                <circle
                  cx={x}
                  cy={y}
                  r={isHighlighted ? 7.5 : 5.5}
                  className={
                    isHighlighted ? `${styles.dot} ${styles.highlightedDot}` : styles.dot
                  }
                  style={{ fillOpacity: isHighlighted ? 1 : strength(row.value) }}
                  onMouseEnter={() => handleEnter(row.label, x, y)}
                  onMouseLeave={handleLeave}
                >
                  <title>{titleLabel(row)}</title>
                </circle>
              </g>
            );
          })}
        </svg>
      </div>

      <figcaption className={styles.caption}>
        <span className={styles.scale}>
          {text.fewer}
          <span className={styles.gradient} aria-hidden="true" />
          {text.more}
        </span>
        {unknown > 0 && (
          <span>
            {text.unknown}: {unknown.toLocaleString()} {text.users}
          </span>
        )}
      </figcaption>
    </figure>
  );
}
