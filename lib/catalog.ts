import { supabase } from "@/lib/supabase";

export type CourtPrice = {
  booking_type: string;
  duration_min: number;
  price: number;
};

export type CatalogCourt = {
  id: string;
  code: string;
  name: string;
  status: string;
  prices: CourtPrice[];
};

export type CatalogCoach = { id: string; name: string };

export type CatalogPackage = {
  code: string;
  label: string;
  unit: string;
  price: number;
  duration_min: number;
};

export type CatalogProduct = {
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

export type Catalog = {
  opensHour: number;
  closesHour: number;
  courts: CatalogCourt[];
  coaches: CatalogCoach[];
  packages: CatalogPackage[];
  products: CatalogProduct[];
};

export async function getCatalog(): Promise<Catalog> {
  const [settings, courts, coaches, packages, products] = await Promise.all([
    supabase
      .from("club_settings")
      .select("opens_at, closes_at")
      .eq("id", 1)
      .single(),
    supabase
      .from("courts")
      .select(
        "id, code, name, status, sort_order, court_prices(booking_type, duration_min, price)",
      )
      .order("sort_order"),
    supabase
      .from("coaches")
      .select("id, name")
      .eq("active", true)
      .order("sort_order"),
    supabase
      .from("coaching_packages")
      .select("code, label, unit, price, duration_min")
      .eq("active", true)
      .order("sort_order"),
    supabase
      .from("products")
      .select(
        "id, name, brand, description, price, compare_at_price, is_free, image_url, category",
      )
      .eq("active", true)
      .order("sort_order"),
  ]);

  const failed = [settings, courts, coaches, packages, products].find(
    (r) => r.error,
  );
  if (failed?.error || !settings.data) {
    throw new Error(failed?.error?.message ?? "catalog_failed");
  }

  return {
    opensHour: Number(settings.data.opens_at.slice(0, 2)),
    closesHour: Number(settings.data.closes_at.slice(0, 2)),
    courts: (courts.data ?? [])
      .filter((c) => c.status !== "maintenance")
      .map((c) => ({
        id: c.id,
        code: c.code,
        name: c.name,
        status: c.status,
        prices: (c.court_prices ?? []) as CourtPrice[],
      })),
    coaches: coaches.data ?? [],
    packages: packages.data ?? [],
    products: (products.data ?? []) as CatalogProduct[],
  };
}
