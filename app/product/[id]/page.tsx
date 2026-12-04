import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Package, Phone } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { CLUB } from "@/lib/club";

export const dynamic = "force-dynamic";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type ProductRow = {
  id: string;
  name: string;
  brand: string | null;
  description: string | null;
  price: number;
  compare_at_price: number | null;
  is_free: boolean;
  image_url: string | null;
  category: string;
};

const money = (n: number) => `${CLUB.currency}${n.toFixed(2)}`;

export default async function ProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!UUID.test(id)) notFound();

  const { data, error } = await supabase
    .from("products")
    .select(
      "id, name, brand, description, price, compare_at_price, is_free, image_url, category",
    )
    .eq("id", id)
    .eq("active", true)
    .maybeSingle();

  if (error) throw new Error(error.message);
  if (!data) notFound();

  const p = data as ProductRow;
  const hasSale = p.compare_at_price !== null && p.compare_at_price > p.price;

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col bg-ink px-5 pt-[max(env(safe-area-inset-top),1.25rem)] pb-[max(env(safe-area-inset-bottom),2rem)]">
      <header className="flex items-center justify-between">
        <Link
          href="/"
          aria-label="Back"
          className="grid size-10 place-items-center rounded-full border border-white/15 bg-white/5 transition hover:border-white/50"
        >
          <ArrowLeft className="size-4" />
        </Link>
        <p className="font-display text-xs uppercase tracking-[0.25em]">
          {CLUB.name}
        </p>
        <span className="size-10" />
      </header>

      <div className="relative mt-6 aspect-square overflow-hidden rounded-3xl bg-[#eef0f4]">
        {p.image_url ? (
          <Image
            src={p.image_url}
            alt={p.name}
            fill
            priority
            sizes="448px"
            className="object-contain p-8"
          />
        ) : (
          <span className="grid size-full place-items-center text-ink/40">
            <Package className="size-16" />
          </span>
        )}
      </div>

      <div className="mt-6 space-y-3">
        {p.brand && (
          <p className="text-[11px] uppercase tracking-widest text-white/50">
            {p.brand}
          </p>
        )}
        <h1 className="text-xl leading-snug font-semibold">{p.name}</h1>

        <div className="flex items-baseline gap-3">
          <span className="text-2xl font-semibold">
            {p.is_free ? "Free" : money(p.price)}
          </span>
          {hasSale && (
            <span className="text-sm text-white/40 line-through">
              {money(p.compare_at_price!)}
            </span>
          )}
        </div>

        {p.description && (
          <p className="text-sm leading-relaxed text-white/70">
            {p.description}
          </p>
        )}
      </div>

      <div className="mt-auto pt-8">
        <a
          href={`tel:${CLUB.phone.replace(/\s/g, "")}`}
          className="flex w-full items-center justify-center gap-2 rounded-full bg-lime py-4 text-sm font-semibold text-ink transition hover:brightness-95 active:scale-[0.98]"
        >
          <Phone className="size-4" />
          Order by phone
        </a>
      </div>
    </main>
  );
}
