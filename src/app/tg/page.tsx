import { TelegramMiniAppView } from "@/components/TelegramMiniAppView";
import { getSiteData } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function TelegramMiniAppPage() {
  const { content, services } = await getSiteData();
  return <TelegramMiniAppView content={content} services={services} />;
}
