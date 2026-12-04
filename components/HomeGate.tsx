"use client";

import Welcome from "@/components/Welcome";
import type { Catalog } from "@/lib/catalog";

export default function HomeGate({ catalog }: { catalog: Catalog }) {
  return <Welcome catalog={catalog} />;
}
