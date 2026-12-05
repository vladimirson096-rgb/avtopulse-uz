import { AdminDashboard } from "@/components/AdminDashboard";
import { DEFAULT_MESSAGES, DEFAULT_QA, DEFAULT_SERVICES, DEFAULT_SITE_CONTENT } from "@/data/default-site";

export default function AdminPage() {
  return (
    <AdminDashboard
      initialContent={DEFAULT_SITE_CONTENT}
      initialServices={DEFAULT_SERVICES}
      initialQa={DEFAULT_QA}
      initialMessages={DEFAULT_MESSAGES}
      initiallyAuthenticated={false}
    />
  );
}
