"use client";

import { useCallback, useState } from "react";
import Splash from "@/components/Splash";
import Welcome from "@/components/Welcome";
import type { Catalog } from "@/lib/catalog";

export default function HomeGate({ catalog }: { catalog: Catalog }) {
  const [splashDone, setSplashDone] = useState(false);
  const handleSplashDone = useCallback(() => setSplashDone(true), []);

  return (
    <>
      <Splash onDone={handleSplashDone} />
      <Welcome autoOpen={splashDone} catalog={catalog} />
    </>
  );
}
