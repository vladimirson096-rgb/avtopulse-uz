import { AdminDashboard } from "@/components/AdminDashboard";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { getSiteData, listFeedbackMessages, listQaKnowledge } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const authed = await isAdminAuthenticated();
  const [{ content, services }, qa, messages] = authed
    ? await Promise.all([getSiteData(), listQaKnowledge(), listFeedbackMessages()])
    : [await getSiteData(), [], []];

  return (
    <AdminDashboard
      initialContent={content}
      initialServices={services}
      initialQa={qa}
      initialMessages={messages}
      initiallyAuthenticated={authed}
    />
  );
}
