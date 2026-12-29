"use client";

import { addDays, diffDays, formatOffset, formatShortDate } from "@/lib/dates";
import { useRulerMotion } from "@/hooks/use-animations";
import { cn } from "@/lib/utils";

const TONES = {
  late: { dot: "bg-danger", label: "bg-danger-soft text-danger", rank: 3 },
  doing: { dot: "bg-info", label: "bg-info-soft text-info", rank: 2 },
  todo: { dot: "bg-input", label: "border bg-muted text-muted-foreground", rank: 1 },
  // Hanya di pratinjau geser tanggal: tadinya terlambat, kini tidak lagi.
  recovered: { dot: "bg-success", label: "bg-success-soft text-success", rank: 2 },
  done: { dot: "bg-success", label: "bg-success-soft text-success", rank: 0 },
};
export const taskTone = (task) => (task.late ? "late" : task.status);

/** Satu penanda per tanggal; warnanya mengikuti tugas yang paling mendesak. */
function groupMarkers(tasks) {
  const groups = new Map();
  for (const task of tasks) {
    const group = groups.get(task.due_date) ?? { date: task.due_date, tone: "done", open: [] };
    if (TONES[taskTone(task)].rank > TONES[group.tone].rank) group.tone = taskTone(task);
    if (task.status !== "done") group.open.push(task);
    groups.set(task.due_date, group);
  }
  return [...groups.values()].sort((a, b) => a.date.localeCompare(b.date));
}

/** Skala bawaan H-30 sampai H+7, melebar bila ada tugas atau hari ini di luarnya. */
function getScale(event, tasks, today) {
  const offsets = tasks.map((t) => diffDays(event.start_date, t.due_date));
  const now = diffDays(event.start_date, today);
  if (Math.abs(now) <= 90) offsets.push(now);
  const min = Math.min(-30, ...offsets);
  const max = Math.max(7, diffDays(event.start_date, event.end_date), ...offsets);
  return { min, max, now, at: (offset) => ((offset - min) / (max - min)) * 100 };
}

const plural = (g) => (g.open.length === 1 ? g.open[0].title : `${g.open.length} tugas`);

/** Menempatkan label di baris pertama yang kosong supaya tidak saling menutupi. */
function placeLabels(groups, scale, event) {
  const lanes = [];
  return groups.filter((g) => g.open.length > 0).map((g) => {
    const offset = diffDays(event.start_date, g.date);
    const text = `${formatOffset(offset)} · ${plural(g)}`;
    // Lebar perkiraan pada rel tersempit (sekitar 640px) dengan huruf 12px.
    const width = ((text.length * 6.6 + 20) / 640) * 100;
    const left = Math.min(Math.max(scale.at(offset) - width / 2, 0), 100 - width);
    let lane = lanes.findIndex((end) => end < left);
    if (lane === -1) lane = lanes.length;
    lanes[lane] = left + width;
    return { ...g, text, lane, center: left + width / 2 };
  });
}

function Marker({ pos, from, className, children, ...props }) {
  return (
    <div data-pos={pos} data-from={from} className={cn("absolute -translate-x-1/2", className)} {...props}>
      {children}
    </div>
  );
}

/** Penggaris Hari H lengkap, untuk halaman detail event. */
export function Ruler({ event, tasks, today }) {
  const scale = getScale(event, tasks, today);
  const groups = groupMarkers(tasks);
  const labels = placeLabels(groups, scale, event);
  const dayH = scale.at(0);
  const showToday = scale.now >= scale.min && scale.now <= scale.max;
  const todayPos = scale.at(scale.now);
  const crowded = Math.abs(todayPos - dayH) < 24;
  const lanes = Math.max(0, ...labels.map((l) => l.lane + 1));
  const ticks = [scale.min, 0, scale.max];
  [-7, -14, -21].forEach((t) => {
    if (t > scale.min && ticks.every((x) => Math.abs(scale.at(x) - scale.at(t)) > 13)) ticks.push(t);
  });
  const signature = [event.start_date, today, ...groups.map((g) => g.date + g.tone + g.open.length)].join();
  const scope = useRulerMotion(signature);

  return (
    <div ref={scope} className="px-2">
      <p className="sr-only">
        {`Hari H ${formatShortDate(event.start_date)}, hari ini ${formatOffset(scale.now)}. Rincian deadline ada di daftar tugas.`}
      </p>
      <div aria-hidden="true" className="relative text-xs font-medium tabular-nums">
        <Marker pos={dayH} className="inset-y-0 bottom-6 flex flex-col items-center">
          <span className="rounded-sm bg-day-h px-2 py-1 whitespace-nowrap">Hari H · {formatShortDate(event.start_date)}</span>
          <span className="w-1 flex-1 bg-day-h" />
        </Marker>
        {showToday && scale.now !== 0 && (
          <Marker pos={todayPos} from={dayH} className={cn("bottom-6 flex flex-col items-center", crowded ? "top-7" : "top-7 md:top-0")}>
            <span className="rounded-sm bg-primary px-2 py-1 whitespace-nowrap text-primary-foreground">Hari ini · {formatOffset(scale.now)}</span>
            <span className="w-1 flex-1 bg-primary" />
          </Marker>
        )}

        <div className="pt-18">
          <div className="relative h-1 rounded-sm bg-border">
            {groups.map((g) => (
              <Marker key={g.date} pos={scale.at(diffDays(event.start_date, g.date))} from={dayH} className="-top-1.5">
                <span className={cn("block size-4 rounded-sm border-2 border-card", TONES[g.tone].dot)} />
              </Marker>
            ))}
          </div>
        </div>
        <div className="relative mt-4 hidden md:block" style={{ height: lanes * 28 }}>
          {labels.map((l) => (
            <Marker key={l.date} pos={l.center} from={dayH} style={{ top: l.lane * 28 }}>
              <span className={cn("block rounded-sm px-2 py-1 whitespace-nowrap", TONES[l.tone].label)}>{l.text}</span>
            </Marker>
          ))}
        </div>
        <div className="relative mt-4 h-8 border-t text-muted-foreground">
          {ticks.map((t) => (
            <div
              key={t}
              style={{ left: `${scale.at(t)}%` }}
              className={cn(
                "absolute top-0 whitespace-nowrap",
                t === scale.min ? "" : t === scale.max ? "-translate-x-full text-right" : "-translate-x-1/2 text-center",
                ![scale.min, 0, scale.max].includes(t) && "hidden sm:block",
                t === 0 && "font-semibold text-foreground",
              )}
            >
              <span className={cn("block h-1.5 w-px bg-input", t === scale.max ? "ml-auto" : t !== scale.min && "mx-auto")} />
              <span className="mt-1.5 block">{formatOffset(t)}<span className="max-sm:hidden"> · {formatShortDate(addDays(event.start_date, t))}</span></span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * Penggaris satu baris. `range` ({ start, end }) dipakai bila dua penggaris
 * harus memakai skala tanggal yang sama, seperti di dialog geser tanggal.
 */
export function MiniRuler({ event, tasks, today, range }) {
  const auto = getScale(event, tasks, today);
  const start = range?.start ?? addDays(event.start_date, auto.min);
  const end = range?.end ?? addDays(event.start_date, auto.max);
  const at = (iso) => (diffDays(start, iso) / diffDays(start, end)) * 100;
  const groups = groupMarkers(tasks.filter((t) => t.status !== "done"));
  const scope = useRulerMotion([start, end, event.start_date, ...tasks.map((t) => t.due_date + t.status)].join());
  const dayH = at(event.start_date);

  return (
    <div ref={scope} aria-hidden="true" className="relative flex h-9 items-center text-xs font-medium tabular-nums">
      <div className="relative h-1 w-full rounded-sm bg-border">
        {today >= start && today <= end && <Marker pos={at(today)} className="-top-2.5 h-6 w-1 bg-primary" />}
        {groups.map((g) => (
          <Marker key={g.open[0].id} pos={at(g.date)} from={dayH} className={cn("-top-1 size-3 rounded-sm", TONES[g.tone].dot)} />
        ))}
        <Marker pos={dayH} className="-top-2.5 rounded-sm bg-day-h px-2 py-1 whitespace-nowrap">H · {formatShortDate(event.start_date)}</Marker>
      </div>
    </div>
  );
}

export function rulerRange(event, tasks, today) {
  const scale = getScale(event, tasks, today);
  return { start: addDays(event.start_date, scale.min), end: addDays(event.start_date, scale.max) };
}

export function RulerLegend({ event, today }) {
  const items = [
    ["bg-danger", "Terlambat"], ["bg-info", "Dikerjakan"], ["bg-input", "Belum mulai"], ["bg-success", "Selesai"],
    ["bg-primary", `Hari ini (${formatShortDate(today)})`], ["bg-day-h", `Hari H (${formatShortDate(event.start_date)})`],
  ];
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs font-medium text-muted-foreground tabular-nums">
      {items.map(([color, label]) => (
        <li key={label} className="flex items-center gap-1.5"><span className={cn("size-2.5 rounded-xs", color)} />{label}</li>
      ))}
    </ul>
  );
}
