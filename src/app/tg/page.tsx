import { TelegramMiniAppView } from "@/components/TelegramMiniAppView";
import { DEFAULT_SERVICES, DEFAULT_SITE_CONTENT } from "@/data/default-site";

export default function TelegramMiniAppPage() {
  return <TelegramMiniAppView content={DEFAULT_SITE_CONTENT} services={DEFAULT_SERVICES} />;
}
