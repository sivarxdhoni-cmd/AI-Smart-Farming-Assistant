"use client";

import React, { useState } from "react";
import { AlertTriangle, CloudSun, Droplets, Search, Thermometer, Wind } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { ProtectedRoute } from "@/components/shared/ProtectedRoute";
import { useAuth } from "@/contexts/AuthContext";
import { TRANSLATIONS } from "@/lib/i18n";

export default function WeatherPage() {
  const { language } = useAuth();
  const t = TRANSLATIONS[language];
  const [location, setLocation] = useState("");
  const [searchedLocation, setSearchedLocation] = useState<string | null>(null);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!location.trim()) return;
    setSearchedLocation(location.trim());
  };

  return (
    <ProtectedRoute>
      <AppShell title={t.nav.weather}>
        <div className="mx-auto max-w-4xl space-y-6">
          <div className="rounded-2xl border border-green-100 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#DCFCE7] text-[#166534]">
                <CloudSun className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-[#14532D]">
                  {t.nav.weather}
                </h2>
                <p className="text-sm text-gray-600">
                  Real-time agricultural weather lookup.
                </p>
              </div>
            </div>

            <form onSubmit={handleSearch} className="mt-5 flex gap-3">
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Enter district or town (e.g., Thanjavur, Nashik)"
                className="flex-1 rounded-xl border border-gray-300 px-4 py-2.5 text-sm focus:border-[#166534] focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-xl bg-[#166534] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#14532D]"
              >
                <Search className="h-4 w-4" />
                Check Weather
              </button>
            </form>
          </div>

          <div className="rounded-2xl border border-yellow-200 bg-yellow-50 p-6">
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-yellow-700" />
              <div>
                <h3 className="text-sm font-bold text-yellow-900">
                  Live Weather API Not Configured
                </h3>
                <p className="mt-1 text-sm text-yellow-800">
                  {searchedLocation
                    ? `Cannot fetch live weather for "${searchedLocation}" because no weather provider API is configured in the FastAPI backend yet.`
                    : "No live meteorological API is connected to the backend yet. To keep agricultural advice accurate, fabricated weather numbers are never displayed."}
                </p>
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: "Temperature", value: "Unavailable", icon: Thermometer },
              { label: "Humidity", value: "Unavailable", icon: Droplets },
              { label: "Rainfall", value: "Unavailable", icon: CloudSun },
              { label: "Wind Speed", value: "Unavailable", icon: Wind },
            ].map((metric) => {
              const Icon = metric.icon;
              return (
                <div
                  key={metric.label}
                  className="rounded-2xl border border-green-100 bg-white p-5 shadow-sm"
                >
                  <Icon className="h-5 w-5 text-[#166534]" />
                  <p className="mt-3 text-xs font-medium text-gray-500">
                    {metric.label}
                  </p>
                  <p className="mt-1 text-base font-semibold text-gray-400">
                    {metric.value}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </AppShell>
    </ProtectedRoute>
  );
}
