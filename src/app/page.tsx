import { HomeClient } from "@/components/HomeClient";
import { getSiteData } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { content, services } = await getSiteData();
  return <HomeClient initialContent={content} initialServices={services} />;
}
