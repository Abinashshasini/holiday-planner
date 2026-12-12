import { notFound, permanentRedirect } from "next/navigation";

// The service pages became sections of /car-booking. next.config.mjs redirects these
// paths before this page runs; this is a fallback in case that config is ever removed.
const TARGET: Record<string, string> = {
  "car-rental-and-booking": "/car-booking#rates",
  "luxury-car-wedding-car": "/car-booking#luxury",
  "tempo-traveler-booking": "/car-booking#groups",
};

export default async function OldServicePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const to = TARGET[id];
  if (!to) notFound();
  permanentRedirect(to);
}
