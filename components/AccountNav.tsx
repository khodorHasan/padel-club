"use client";

import { useRouter } from "next/navigation";
import BottomNav from "./BottomNav";

// Bottom bar for the account page. Each tab goes back to the home page and opens the right sheet.
export default function AccountNav() {
  const router = useRouter();

  return (
    <BottomNav
      active={null}
      onHome={() => router.push("/")}
      onPrivate={() => router.push("/?open=coach")}
      onShop={() => router.push("/?open=shop")}
    />
  );
}
