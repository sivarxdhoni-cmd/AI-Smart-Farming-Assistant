"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Sprout } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login");
    }
  }, [loading, user, router]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8FAF5]">
        <div className="flex flex-col items-center gap-3 rounded-2xl bg-white px-8 py-6 shadow-sm border border-green-100">
          <Sprout className="h-8 w-8 animate-pulse text-[#166534]" />
          <p className="text-sm font-medium text-gray-600">
            Verifying your farmer session...
          </p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return <>{children}</>;
}
