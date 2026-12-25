"use client";

import { useState } from "react";
import { FilterRow, tally } from "@/components/ui/FilterRow";
import { featuredFirst } from "@/content/moments";
import { MomentCard } from "./MomentCard";

export function MomentList() {
  const [type, setType] = useState("all");
  const types = tally(featuredFirst.map((moment) => moment.type));
  const shown = featuredFirst.filter((moment) => type === "all" || moment.type === type);

  return (
    <>
      {types.length > 1 ? (
        <FilterRow label="Filter by type" options={types} value={type} onChange={setType} />
      ) : null}
      <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((moment) => (
          <li key={moment.id}>
            <MomentCard moment={moment} as="h2" />
          </li>
        ))}
      </ul>
    </>
  );
}
