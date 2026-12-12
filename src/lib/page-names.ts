/** Friendly names for website pages, used on the dashboard. */
const PAGE_NAMES: Record<string, string> = {
  "/": "Homepage",
  "/car-booking": "Car rental page",
  "/packages": "Packages list",
  "/contact": "Contact page",
  "/about": "About page",
  "/destinations": "Destinations",
  "/blog": "Blog",
  "/gangasagar-mela-2027": "Gangasagar Mela page",
  "/bn/gangasagar-mela-2027": "Gangasagar Mela page (Bengali)",
};

export function pageName(path: string | null | undefined): string {
  if (!path) return "(unknown)";
  return PAGE_NAMES[path] ?? path;
}
