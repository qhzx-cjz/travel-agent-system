"use client";

import { useEffect, type ReactNode } from "react";
import { Toolbar } from "@/components/layout/Toolbar";
import { StatusBar } from "@/components/layout/StatusBar";
import { useAppStore } from "@/lib/store";

export function AppShell({ children }: { children: ReactNode }) {
  const loadFromServer = useAppStore((s) => s.loadFromServer);
  const fetchTripList = useAppStore((s) => s.fetchTripList);

  useEffect(() => {
    loadFromServer();
    fetchTripList();
  }, [loadFromServer, fetchTripList]);

  return (
    <div className="flex h-screen flex-col overflow-hidden">
      <Toolbar />
      <div className="flex flex-1 overflow-hidden">{children}</div>
      <StatusBar />
    </div>
  );
}
