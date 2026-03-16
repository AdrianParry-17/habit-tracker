"use client";

import { LayoutDashboard, BarChart3, Activity, Settings, Cpu } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const NAV_ITEMS = [
  { href: "/", icon: LayoutDashboard, label: "DASH" },
  { href: "/stats", icon: BarChart3, label: "STATS" },
  { href: "/data", icon: Activity, label: "DATA" },
];

const SETTINGS_ITEM = { href: "/settings", icon: Settings, label: "CFG" };

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden w-20 flex-col items-center gap-8 border-r border-slate-800/60 bg-slate-950/50 py-8 backdrop-blur-md sm:flex relative z-50">
      <div className="text-cyan-500 drop-shadow-[0_0_8px_rgba(6,182,212,0.5)]">
        <Cpu className="h-8 w-8" />
      </div>
      <nav className="flex flex-col gap-6">
        {NAV_ITEMS.map(({ href, icon: Icon }) => {
          const isActive = pathname === href;
          return (
            <Link key={href} href={href}>
              <button
                className={cn(
                  "rounded-xl p-3 transition-colors",
                  isActive
                    ? "bg-cyan-500/10 text-cyan-400 shadow-[inset_0_1px_1px_rgba(255,255,255,0.1)] hover:bg-cyan-500/20"
                    : "text-slate-500 hover:bg-slate-800/50 hover:text-slate-300"
                )}
              >
                <Icon className="h-5 w-5" />
              </button>
            </Link>
          );
        })}
      </nav>
      <div className="mt-auto">
        <Link href={SETTINGS_ITEM.href}>
          <button
            className={cn(
              "rounded-xl p-3 transition-colors",
              pathname === SETTINGS_ITEM.href
                ? "bg-cyan-500/10 text-cyan-400 shadow-[inset_0_1px_1px_rgba(255,255,255,0.1)] hover:bg-cyan-500/20"
                : "text-slate-500 hover:bg-slate-800/50 hover:text-slate-300"
            )}
          >
            <Settings className="h-5 w-5" />
          </button>
        </Link>
      </div>
    </aside>
  );
}

export function BottomNav() {
  const pathname = usePathname();
  const allItems = [...NAV_ITEMS, SETTINGS_ITEM];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 flex border-t border-slate-800/60 bg-slate-950/80 px-6 py-4 backdrop-blur-md sm:hidden justify-between">
      {allItems.map(({ href, icon: Icon, label }) => {
        const isActive = pathname === href;
        return (
          <Link key={href} href={href}>
            <button
              className={cn(
                "flex flex-col items-center gap-1 transition-colors",
                isActive ? "text-cyan-400" : "text-slate-500 hover:text-slate-300"
              )}
            >
              <Icon className="h-5 w-5" />
              <span className="font-mono text-[9px]">{label}</span>
            </button>
          </Link>
        );
      })}
    </nav>
  );
}
