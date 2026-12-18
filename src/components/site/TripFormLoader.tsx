import { getBookablePackages } from "@/sanity/queries";
import { getSiteContent } from "@/sanity/siteContent";
import Tracking from "./Tracking";
import TripForm from "./TripForm";

/**
 * The two lead pop-ups on every public page: the WhatsApp/Call pop-up (Tracking) and the trip form.
 * Loads the package list for "Which trip?" and the Google rating for the trust line (both cached).
 */
export default async function TripFormLoader() {
  const [packages, content] = await Promise.all([getBookablePackages().catch(() => []), getSiteContent()]);
  const rating = { value: content.rating.value, count: content.rating.count };
  return (
    <>
      <Tracking rating={rating} />
      <TripForm trips={packages.map((p) => ({ name: p.title, slug: p.slug.current }))} rating={rating} />
    </>
  );
}
