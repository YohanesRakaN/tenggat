"use client";

import { useState } from "react";
import { TASK_STATUS, toOptions } from "@/lib/labels";
import { matchesPic, picOptions } from "@/lib/people";
import { FilterSelect } from "./filter-select";

export function useTaskFilters() {
  const [pic, setPic] = useState("all");
  const [status, setStatus] = useState("all");
  const apply = (tasks) =>
    tasks.filter(
      (t) =>
        matchesPic(t, pic) &&
        (status === "all" || (status === "late" ? t.late : t.status === status)),
    );
  return { pic, setPic, status, setStatus, apply };
}

export function TaskFilters({ filters, tasks }) {
  return (
    <>
      <FilterSelect label="Saring menurut PIC" value={filters.pic} onChange={filters.setPic} options={picOptions(tasks)} />
      <FilterSelect
        label="Saring menurut status" value={filters.status} onChange={filters.setStatus}
        options={[{ value: "all", label: "Semua status" }, { value: "late", label: "Terlambat" }, ...toOptions(TASK_STATUS)]}
      />
    </>
  );
}
