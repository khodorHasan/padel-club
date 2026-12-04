"use client";

import {
  House,
  Dumbbell,
  MapPin,
  ShoppingBag,
  type LucideIcon,
} from "lucide-react";
import { MAPS_URL } from "@/lib/club";

export type NavKey = "home" | "private" | "shop";

const ITEM_BASE =
  "flex flex-col items-center gap-1 rounded-full py-2 text-[10px] font-medium transition";

export default function BottomNav({
  active,
  onHome,
  onPrivate,
  onShop,
}: {
  active: NavKey;
  onHome: () => void;
  onPrivate: () => void;
  onShop: () => void;
}) {
  const itemClass = (isActive: boolean) =>
    `${ITEM_BASE} ${isActive ? "bg-white/15 text-white" : "text-white/55 hover:text-white"}`;

  const items: {
    key: NavKey;
    label: string;
    icon: LucideIcon;
    onClick: () => void;
  }[] = [
    { key: "home", label: "Home", icon: House, onClick: onHome },
    { key: "private", label: "Private", icon: Dumbbell, onClick: onPrivate },
    { key: "shop", label: "Shop", icon: ShoppingBag, onClick: onShop },
  ];

  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-40 mx-auto max-w-md px-4 pb-[max(env(safe-area-inset-bottom),1rem)]"
    >
      <div className="grid grid-cols-4 rounded-full border border-white/15 bg-black/45 p-1.5 backdrop-blur-xl">
        {items.map(({ key, label, icon: Icon, onClick }) => (
          <button
            key={key}
            type="button"
            onClick={onClick}
            aria-current={active === key ? "page" : undefined}
            className={itemClass(active === key)}
          >
            <Icon className="size-4" />
            {label}
          </button>
        ))}

        <a
          href={MAPS_URL}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Open location in Google Maps"
          className={itemClass(false)}
        >
          <MapPin className="size-4" />
          Location
        </a>
      </div>
    </nav>
  );
}
