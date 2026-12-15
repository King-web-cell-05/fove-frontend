import type { Metadata } from "next";
import MapHome from "@/components/map/MapHome";

export const metadata: Metadata = {
  title: "Hazard map | FOVE Road Sense",
};

export default function MapPage() {
  return <MapHome />;
}
