"use client";

import { ErrorState } from "@/components/feedback/states";

export default function RootError({ retry }) {
  return (
    <main className="mx-auto max-w-xl p-4 pt-16">
      <ErrorState error={{ message: "Terjadi galat saat menampilkan halaman ini." }} onRetry={retry} />
    </main>
  );
}
