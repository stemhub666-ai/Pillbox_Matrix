"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { DEFAULT_APP_LANGUAGE, getCurrentLanguage } from "@/lib/app-settings";
import { translate } from "@/lib/i18n";

const items = [
  { href: "/", key: "home" as const, icon: "⌂" },
  { href: "/devices", key: "devices" as const, icon: "◫" },
  { href: "/settings", key: "settings" as const, icon: "⚙" }
];

export default function BottomNav() {
  const pathname = usePathname();
  const [language, setLanguage] = useState(DEFAULT_APP_LANGUAGE);

  useEffect(() => {
    const refresh = () => {
      setLanguage(getCurrentLanguage());
    };

    refresh();
    window.addEventListener("pillpilot:app-settings-updated", refresh);

    return () => {
      window.removeEventListener("pillpilot:app-settings-updated", refresh);
    };
  }, []);

  return (
    <nav className="fixed inset-x-0 bottom-3 z-40 mx-auto w-full max-w-md px-4">
      <div className="grid grid-cols-3 rounded-[28px] border border-white/80 bg-white/92 p-2 shadow-[0_18px_60px_rgba(15,23,42,0.12)] backdrop-blur">
        {items.map((item) => {
          const active = pathname === item.href;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center rounded-[22px] px-3 py-2.5 text-xs font-semibold transition ${
                active
                  ? "bg-slate-950 text-white shadow-[0_10px_24px_rgba(15,23,42,0.18)]"
                  : "text-slate-500 hover:bg-slate-50"
              }`}
            >
              <span className="text-[17px]">{item.icon}</span>
              <span className="mt-1">{translate(item.key, language)}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
