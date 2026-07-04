"use client";

import { useEffect, useState } from "react";
import StatCard from "@/components/StatCard";

export default function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchStats();
  }, []);

  async function fetchStats() {
    try {
      const res = await fetch("/api/dashboard/stats");
      const data = await res.json();
      if (data.success) {
        setStats(data.data);
      } else {
        setError(data.message || "Failed to load stats");
      }
    } catch (err) {
      setError("Failed to load stats");
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">Dashboard</h1>
      <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
        Overview of your customers and visitors
      </p>

      {error && (
        <div className="text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-900 rounded-lg px-3 py-2 mb-4">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Customers" value={stats?.totalCustomers ?? "—"} accent="brand" />
        <StatCard label="Active Customers" value={stats?.activeCustomers ?? "—"} accent="green" />
        <StatCard label="Visitors Today" value={stats?.visitorsToday ?? "—"} accent="amber" />
        <StatCard label="Checked-In Visitors" value={stats?.checkedInVisitors ?? "—"} accent="purple" />
      </div>
    </div>
  );
}
