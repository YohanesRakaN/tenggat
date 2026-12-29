export const EVENT_STATUS = {
  planned: { label: "Direncanakan", variant: "neutral" },
  ongoing: { label: "Berjalan", variant: "info" },
  done: { label: "Selesai", variant: "success" },
  cancelled: { label: "Dibatalkan", variant: "danger" },
};
export const TASK_STATUS = {
  todo: { label: "Belum mulai", variant: "neutral" },
  doing: { label: "Dikerjakan", variant: "info" },
  done: { label: "Selesai", variant: "success" },
};

/** { a: { label } } → opsi untuk Select. */
export const toOptions = (map) => Object.entries(map).map(([value, { label }]) => ({ value, label }));

export const picLabel = (pic) => pic || "Belum ada";
