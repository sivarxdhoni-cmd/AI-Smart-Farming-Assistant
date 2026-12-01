"use client";

import React, { useState } from "react";
import { AlertTriangle, IndianRupee, Search } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { ProtectedRoute } from "@/components/shared/ProtectedRoute";
import { useAuth } from "@/contexts/AuthContext";
import { TRANSLATIONS } from "@/lib/i18n";

export default function MandiPricesPage() {
  const { language } = useAuth();
  const t = TRANSLATIONS[language];

  const [crop, setCrop] = useState("Rice (Paddy)");
  const [stateName, setStateName] = useState("Tamil Nadu");
  const [district, setDistrict] = useState("");
  const [market, setMarket] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleLookup = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <ProtectedRoute>
      <AppShell title={t.nav.mandiPrices}>
        <div className="mx-auto max-w-4xl space-y-6">
          <div className="rounded-2xl border border-green-100 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#DCFCE7] text-[#166534]">
                <IndianRupee className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-[#14532D]">
                  {t.nav.mandiPrices}
                </h2>
                <p className="text-sm text-gray-600">
                  Market price lookup structured for live AGMARKNET / market API
                  integration.
                </p>
              </div>
            </div>

            <form onSubmit={handleLookup} className="mt-6 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Crop
                </label>
                <select
                  value={crop}
                  onChange={(e) => setCrop(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-gray-300 bg-white px-3.5 py-2.5 text-sm focus:border-[#166534] focus:outline-none"
                >
                  <option>Rice (Paddy)</option>
                  <option>Wheat</option>
                  <option>Cotton</option>
                  <option>Maize</option>
                  <option>Groundnut</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  State
                </label>
                <select
                  value={stateName}
                  onChange={(e) => setStateName(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-gray-300 bg-white px-3.5 py-2.5 text-sm focus:border-[#166534] focus:outline-none"
                >
                  <option>Tamil Nadu</option>
                  <option>Karnataka</option>
                  <option>Maharashtra</option>
                  <option>Punjab</option>
                  <option>Uttar Pradesh</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  District
                </label>
                <input
                  type="text"
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  placeholder="Enter district"
                  className="mt-1 w-full rounded-xl border border-gray-300 px-3.5 py-2.5 text-sm focus:border-[#166534] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Market
                </label>
                <input
                  type="text"
                  value={market}
                  onChange={(e) => setMarket(e.target.value)}
                  placeholder="Enter mandi / market name"
                  className="mt-1 w-full rounded-xl border border-gray-300 px-3.5 py-2.5 text-sm focus:border-[#166534] focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#166534] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#14532D]"
                >
                  <Search className="h-4 w-4" />
                  Fetch Live Mandi Price
                </button>
              </div>
            </form>
          </div>

          <div className="rounded-2xl border border-yellow-200 bg-yellow-50 p-6">
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-yellow-700" />
              <div>
                <h3 className="text-sm font-bold text-yellow-900">
                  Live Mandi Price API Not Configured
                </h3>
                <p className="mt-1 text-sm text-yellow-800">
                  {submitted
                    ? `Live market prices for ${crop} in ${stateName}${
                        district ? ` (${district})` : ""
                      } are unavailable because no live AGMARKNET/market feed is configured in the backend yet.`
                    : "Real-time mandi prices require an active government/market data API key in the FastAPI backend. Fabricated prices are never displayed."}
                </p>
              </div>
            </div>
          </div>
        </div>
      </AppShell>
    </ProtectedRoute>
  );
}
