import type { Metadata } from "next";
import GangasagarPage, { gangasagarMetadata } from "@/components/gangasagar/GangasagarPage";

export const revalidate = 3600;
export const metadata: Metadata = gangasagarMetadata("en");

export default function Page() {
  return <GangasagarPage lang="en" />;
}
