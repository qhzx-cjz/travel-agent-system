import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { ChatPanel } from "@/components/chat/ChatPanel";
import { TimelineView } from "@/components/timeline/TimelineView";
import { EditSidebar } from "@/components/sidebar/EditSidebar";

export default async function HomePage() {
  const session = await auth();
  if (!session) {
    redirect("/login");
  }

  return (
    <AppShell>
      <ChatPanel />
      <TimelineView />
      <EditSidebar />
    </AppShell>
  );
}
