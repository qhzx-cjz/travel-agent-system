import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";

export default async function HomePage() {
  const session = await auth();
  if (!session) {
    redirect("/login");
  }

  return (
    <AppShell>
      <div className="flex flex-1 items-center justify-center text-sm text-zinc-400">
        在左侧对话框中输入你的旅行需求，开始规划行程
      </div>
    </AppShell>
  );
}
