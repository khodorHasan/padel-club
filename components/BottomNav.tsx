"use client";

import { House, MapPin, type LucideIcon } from "lucide-react";
import { MAPS_URL } from "@/lib/club";

export type NavKey = "home" | "private" | "shop";

const ITEM_BASE =
  "flex flex-col items-center gap-1 rounded-full py-2 text-[10px] font-medium transition";

// Custom SVG icons are 2px larger than the Lucide icons (16px), so they look balanced.
const SVG_SIZE = 18;

function SvgIcon({ src }: { src: string }) {
  const mask = `url(${src})`;
  return (
    <span
      aria-hidden
      className="inline-block bg-current"
      style={{
        width: SVG_SIZE,
        height: SVG_SIZE,
        WebkitMaskImage: mask,
        maskImage: mask,
        WebkitMaskRepeat: "no-repeat",
        maskRepeat: "no-repeat",
        WebkitMaskPosition: "center",
        maskPosition: "center",
        WebkitMaskSize: "contain",
        maskSize: "contain",
      }}
    />
  );
}

export default function BottomNav({
  active,
  onHome,
  onPrivate,
  onShop,
}: {
  active: NavKey | null;
  onHome: () => void;
  onPrivate: () => void;
  onShop: () => void;
}) {
  const itemClass = (isActive: boolean) =>
    `${ITEM_BASE} ${isActive ? "bg-lime text-ink" : "text-white/70 hover:text-white"}`;

  const items: {
    key: NavKey;
    label: string;
    onClick: () => void;
    icon: LucideIcon | null;
    svg?: string;
  }[] = [
    { key: "home", label: "Home", onClick: onHome, icon: House },
    {
      key: "private",
      label: "Private",
      onClick: onPrivate,
      icon: null,
      svg: "/icons/coach.svg",
    },
    {
      key: "shop",
      label: "Shop",
      onClick: onShop,
      icon: null,
      svg: "/icons/racket.svg",
    },
  ];

  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-40 mx-auto max-w-md px-4 pb-[max(env(safe-area-inset-bottom),1rem)]"
    >
      <div className="grid grid-cols-4 rounded-full border border-white/15 bg-black/45 p-1.5 backdrop-blur-xl">
        {items.map(({ key, label, onClick, icon: Icon, svg }) => (
          <button
            key={key}
            type="button"
            onClick={onClick}
            aria-current={active === key ? "page" : undefined}
            className={itemClass(active === key)}
          >
            {Icon ? <Icon className="size-4" /> : <SvgIcon src={svg!} />}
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
