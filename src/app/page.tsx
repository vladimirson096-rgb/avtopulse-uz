import { HomeClient } from "@/components/HomeClient";
import { DEFAULT_SERVICES, DEFAULT_SITE_CONTENT } from "@/data/default-site";

export default function HomePage() {
  return <HomeClient initialContent={DEFAULT_SITE_CONTENT} initialServices={DEFAULT_SERVICES} />;
}
