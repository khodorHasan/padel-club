"use client";

import { useCallback, useState } from "react";
import Splash from "@/components/Splash";
import Welcome from "@/components/Welcome";

export default function HomeGate() {
  const [splashDone, setSplashDone] = useState(false);
  const handleSplashDone = useCallback(() => setSplashDone(true), []);

  return (
    <>
      <Splash onDone={handleSplashDone} />
      <Welcome autoOpen={splashDone} />
    </>
  );
}