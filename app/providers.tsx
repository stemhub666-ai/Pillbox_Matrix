"use client";

import type { ReactNode } from "react";
import AppSettingsBootstrap from "@/components/AppSettingsBootstrap";
import BottomNav from "@/components/BottomNav";
import InstallPrompt from "@/components/InstallPrompt";
import ReminderSchedulerBootstrap from "@/components/ReminderSchedulerBootstrap";
import ServiceWorkerRegister from "@/components/ServiceWorkerRegister";

interface ProvidersProps {
  children: ReactNode;
}

export default function Providers({ children }: ProvidersProps) {
  return (
    <>
      <ServiceWorkerRegister />
      <AppSettingsBootstrap />
      <ReminderSchedulerBootstrap />
      {children}
      <BottomNav />
      <div className="fixed inset-x-0 bottom-24 z-30 mx-auto w-full max-w-md px-4">
        <InstallPrompt />
      </div>
    </>
  );
}
