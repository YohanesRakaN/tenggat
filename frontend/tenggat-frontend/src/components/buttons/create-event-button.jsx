"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EventDialog } from "@/components/dialogs/event-dialog";

export function CreateEventButton() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}><Plus aria-hidden="true" />Buat event</Button>
      <EventDialog open={open} onOpenChange={setOpen} onSaved={(event) => router.push(`/event/${event.id}`)} />
    </>
  );
}
