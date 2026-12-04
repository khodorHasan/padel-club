import HomeGate from "@/components/HomeGate";
import { getCatalog } from "@/lib/catalog";

export const revalidate = 60;

export default async function HomePage() {
  const catalog = await getCatalog();
  return <HomeGate catalog={catalog} />;
}
