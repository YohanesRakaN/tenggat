import { EventDetailPage } from "@/components/EventDetail/page";

export const metadata = { title: "Detail event" };

export default async function Page({ params }) {
  const { eventId } = await params;
  return <EventDetailPage eventId={Number(eventId)} />;
}
