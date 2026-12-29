import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col items-start justify-center gap-3 p-4">
      <h1 className="font-heading text-2xl font-bold">Halaman tidak ditemukan</h1>
      <p className="text-sm text-muted-foreground">Periksa kembali alamatnya.</p>
      <Button asChild><Link href="/">Ke beranda</Link></Button>
    </main>
  );
}
