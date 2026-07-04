"use client";

import { useEffect, useState, useCallback } from "react";
import Modal from "@/components/Modal";

const EMPTY_FORM = { name: "", phone: "", personToMeet: "", purpose: "" };

export default function VisitorsPage() {
  const [tab, setTab] = useState("active"); // active | history
  const [visitors, setVisitors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const [banner, setBanner] = useState("");

  const fetchVisitors = useCallback(async (currentTab) => {
    setLoading(true);
    try {
      const qs = currentTab === "active" ? "?status=Checked-In" : "";
      const res = await fetch(`/api/visitors${qs}`);
      const data = await res.json();
      if (data.success) setVisitors(data.data);
    } catch (err) {
      setBanner("Failed to load visitors");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchVisitors(tab);
  }, [tab, fetchVisitors]);

  useEffect(() => {
    if (!banner) return;
    const t = setTimeout(() => setBanner(""), 2500);
    return () => clearTimeout(t);
  }, [banner]);

  function validateForm() {
    if (!form.name.trim() || !form.phone.trim() || !form.personToMeet.trim() || !form.purpose.trim()) {
      return "All fields are required";
    }
    const phoneRegex = /^[0-9]{10}$/;
    if (!phoneRegex.test(form.phone)) return "Phone must be a 10 digit number";
    return "";
  }

  async function handleCheckin(e) {
    e.preventDefault();
    const err = validateForm();
    if (err) {
      setFormError(err);
      return;
    }

    setSaving(true);
    setFormError("");
    try {
      const res = await fetch("/api/visitors/checkin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();

      if (!data.success) {
        setFormError(data.message || "Something went wrong");
        setSaving(false);
        return;
      }

      setModalOpen(false);
      setForm(EMPTY_FORM);
      setBanner("Visitor checked in");
      fetchVisitors(tab);
    } catch (err) {
      setFormError("Something went wrong. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  async function handleCheckout(id) {
    try {
      const res = await fetch("/api/visitors/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      const data = await res.json();
      if (data.success) {
        setBanner("Visitor checked out");
        fetchVisitors(tab);
      }
    } catch (err) {
      setBanner("Failed to check out visitor");
    }
  }

  function formatTime(dateStr) {
    if (!dateStr) return "—";
    return new Date(dateStr).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Visitors</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">Check-in, checkout and history</p>
        </div>
        <button
          onClick={() => {
            setForm(EMPTY_FORM);
            setFormError("");
            setModalOpen(true);
          }}
          className="rounded-lg bg-brand-500 hover:bg-brand-600 text-white font-medium px-4 py-2 text-sm transition-colors"
        >
          + New Check-In
        </button>
      </div>

      {banner && (
        <div className="text-sm text-green-700 dark:text-green-400 bg-green-50 dark:bg-green-500/10 border border-green-200 dark:border-green-900 rounded-lg px-3 py-2 mb-4">
          {banner}
        </div>
      )}

      <div className="flex gap-2 mb-4">
        <button
          onClick={() => setTab("active")}
          className={`px-4 py-1.5 text-sm font-medium rounded-lg transition-colors ${
            tab === "active"
              ? "bg-brand-500 text-white"
              : "bg-white dark:bg-gray-900 text-gray-600 dark:text-gray-300 border border-gray-300 dark:border-gray-700"
          }`}
        >
          Currently Checked-In
        </button>
        <button
          onClick={() => setTab("history")}
          className={`px-4 py-1.5 text-sm font-medium rounded-lg transition-colors ${
            tab === "history"
              ? "bg-brand-500 text-white"
              : "bg-white dark:bg-gray-900 text-gray-600 dark:text-gray-300 border border-gray-300 dark:border-gray-700"
          }`}
        >
          Full History
        </button>
      </div>

      <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200 dark:border-gray-800 text-left text-gray-500 dark:text-gray-400">
              <th className="px-4 py-3 font-medium">Visitor</th>
              <th className="px-4 py-3 font-medium hidden sm:table-cell">Phone</th>
              <th className="px-4 py-3 font-medium hidden md:table-cell">Meeting</th>
              <th className="px-4 py-3 font-medium hidden lg:table-cell">Purpose</th>
              <th className="px-4 py-3 font-medium">Check-In</th>
              {tab === "history" && <th className="px-4 py-3 font-medium">Check-Out</th>}
              <th className="px-4 py-3 font-medium text-right">Status / Action</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-gray-400">
                  Loading...
                </td>
              </tr>
            ) : visitors.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-gray-400">
                  No visitors found
                </td>
              </tr>
            ) : (
              visitors.map((v) => (
                <tr key={v._id} className="border-b border-gray-100 dark:border-gray-800 last:border-0">
                  <td className="px-4 py-3 text-gray-900 dark:text-white font-medium">{v.name}</td>
                  <td className="px-4 py-3 text-gray-600 dark:text-gray-300 hidden sm:table-cell">{v.phone}</td>
                  <td className="px-4 py-3 text-gray-600 dark:text-gray-300 hidden md:table-cell">{v.personToMeet}</td>
                  <td className="px-4 py-3 text-gray-600 dark:text-gray-300 hidden lg:table-cell">{v.purpose}</td>
                  <td className="px-4 py-3 text-gray-600 dark:text-gray-300">{formatTime(v.checkInTime)}</td>
                  {tab === "history" && (
                    <td className="px-4 py-3 text-gray-600 dark:text-gray-300">{formatTime(v.checkOutTime)}</td>
                  )}
                  <td className="px-4 py-3 text-right">
                    {v.status === "Checked-In" ? (
                      <button
                        onClick={() => handleCheckout(v._id)}
                        className="text-xs font-medium px-3 py-1 rounded-full bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400 hover:bg-amber-100 dark:hover:bg-amber-500/20"
                      >
                        Check Out
                      </button>
                    ) : (
                      <span className="text-xs font-medium px-3 py-1 rounded-full bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400">
                        Checked-Out
                      </span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Visitor Check-In">
        <form onSubmit={handleCheckin} className="space-y-3">
          {formError && (
            <div className="text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-900 rounded-lg px-3 py-2">
              {formError}
            </div>
          )}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Visitor Name</label>
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Phone</label>
            <input
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="10 digit number"
              className="w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Person to Meet</label>
            <input
              value={form.personToMeet}
              onChange={(e) => setForm({ ...form, personToMeet: e.target.value })}
              className="w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Purpose</label>
            <input
              value={form.purpose}
              onChange={(e) => setForm({ ...form, purpose: e.target.value })}
              className="w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="w-full rounded-lg bg-brand-500 hover:bg-brand-600 text-white font-medium py-2.5 text-sm transition-colors disabled:opacity-60"
          >
            {saving ? "Checking in..." : "Check In"}
          </button>
        </form>
      </Modal>
    </div>
  );
}
