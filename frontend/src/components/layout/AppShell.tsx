"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bug,
  CloudSun,
  History,
  IndianRupee,
  Landmark,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareText,
  Settings,
  Sprout,
  Wheat,
  X,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { TRANSLATIONS } from "@/lib/i18n";
import { LanguageSelector } from "@/components/shared/LanguageSelector";

interface AppShellProps {
  title: string;
  children: React.ReactNode;
}

export function AppShell({ title, children }: AppShellProps) {
  const { profile, user, language, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const t = TRANSLATIONS[language];
  const displayName = profile?.fullName || user?.displayName || "Farmer";
  const initials = displayName
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const navItems = [
    { href: "/dashboard", label: t.nav.dashboard, icon: LayoutDashboard },
    { href: "/assistant", label: t.nav.assistant, icon: MessageSquareText },
    { href: "/crop-guidance", label: t.nav.cropGuidance, icon: Wheat },
    { href: "/disease-management", label: t.nav.diseaseManagement, icon: Bug },
    { href: "/weather", label: t.nav.weather, icon: CloudSun },
    { href: "/mandi-prices", label: t.nav.mandiPrices, icon: IndianRupee },
    { href: "/government-schemes", label: t.nav.governmentSchemes, icon: Landmark },
    { href: "/chat-history", label: t.nav.chatHistory, icon: History },
    { href: "/settings", label: t.nav.settings, icon: Settings },
  ];

  const handleLogout = async () => {
    await logout();
    router.replace("/login");
  };

  return (
    <div className="flex min-h-screen bg-[#F8FAF5]">
      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-green-100 bg-white transition-transform duration-200 lg:static lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-green-100 px-5 py-4">
          <Link href="/dashboard" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#166534] text-white">
              <Sprout className="h-5 w-5" />
            </div>
            <span className="text-base font-bold text-[#166534]">
              {t.appName}
            </span>
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="rounded-lg p-1 text-gray-500 hover:bg-green-50 lg:hidden"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  active
                    ? "bg-[#166534] text-white shadow-sm"
                    : "text-gray-700 hover:bg-green-50 hover:text-[#166534]"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-green-100 p-3">
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-red-700 transition-colors hover:bg-red-50"
          >
            <LogOut className="h-4 w-4" />
            <span>{t.nav.logout}</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-green-100 bg-white/95 px-4 py-3 backdrop-blur sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-xl border border-green-200 p-2 text-[#166534] hover:bg-green-50 lg:hidden"
              aria-label="Open navigation"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="truncate text-lg font-semibold text-[#14532D] sm:text-xl">
              {title}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <LanguageSelector compact />
            <Link
              href="/settings"
              className="flex items-center gap-2.5 rounded-xl border border-green-100 bg-[#F8FAF5] px-2.5 py-1.5 hover:border-green-300"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#166534] text-xs font-bold text-white">
                {initials || "F"}
              </div>
              <span className="hidden text-sm font-medium text-gray-800 sm:inline">
                {displayName}
              </span>
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
