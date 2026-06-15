"use client";

import { useState } from "react";
import { useApp } from "@/context/AppContext";

const SEMESTERS = ["First Semester", "Second Semester", "Third Semester", "Summer"];

export default function SettingsPage() {
  const { data, updateSettings, resetToDefaults } = useApp();
  const [form, setForm] = useState({ ...data.settings });
  const [saved, setSaved] = useState(false);

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    updateSettings(form);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  function handleReset() {
    if (confirm("This will clear ALL data including courses, venues, and the schedule. Are you sure?")) {
      resetToDefaults();
      setForm({ universityName: "", academicSession: "", semester: "First Semester" });
    }
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-2xl mx-auto">
      <div className="mb-6 lg:mb-8">
        <h2 className="text-xl sm:text-2xl font-bold text-white">Settings</h2>
        <p className="text-white/40 text-sm mt-0.5">Configure your institution and exam session details</p>
      </div>

      {/* Institution Settings */}
      <form onSubmit={handleSave} className="glass rounded-2xl overflow-hidden mb-5">
        <div className="px-5 py-4 border-b border-white/8">
          <h3 className="font-semibold text-white text-sm">Institution Details</h3>
          <p className="text-xs text-white/35 mt-0.5">Shown across the app and on printed schedules</p>
        </div>
        <div className="p-5 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-white/50 mb-1.5">University / Institution Name</label>
            <input
              value={form.universityName}
              onChange={(e) => setForm({ ...form, universityName: e.target.value })}
              placeholder="e.g. University of Lagos"
              className="glass-input w-full px-3 py-2.5 rounded-xl text-sm"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-white/50 mb-1.5">Academic Session</label>
              <input
                value={form.academicSession}
                onChange={(e) => setForm({ ...form, academicSession: e.target.value })}
                placeholder="e.g. 2025/2026"
                className="glass-input w-full px-3 py-2.5 rounded-xl text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-white/50 mb-1.5">Semester</label>
              <select
                value={form.semester}
                onChange={(e) => setForm({ ...form, semester: e.target.value })}
                className="glass-input w-full px-3 py-2.5 rounded-xl text-sm"
              >
                {SEMESTERS.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>

          {/* Preview */}
          {(form.universityName || form.academicSession) && (
            <div className="p-4 rounded-xl border border-white/8 bg-white/4">
              <p className="text-[10px] font-semibold text-white/30 uppercase tracking-widest mb-2">Preview</p>
              <p className="text-sm font-semibold text-white">{form.universityName || "Your University"}</p>
              <p className="text-xs text-white/40 mt-0.5">
                {[form.academicSession, form.semester].filter(Boolean).join(" · ")} Examinations
              </p>
            </div>
          )}

          <div className="pt-1">
            <button
              type="submit"
              className={`px-6 py-2.5 text-white text-sm font-semibold rounded-xl transition-all shadow-lg ${saved ? "bg-emerald-600 shadow-emerald-600/25" : "bg-violet-600 hover:bg-violet-500 shadow-violet-600/25"}`}
            >
              {saved ? "✓ Saved" : "Save Settings"}
            </button>
          </div>
        </div>
      </form>

      {/* Summary card */}
      <div className="glass rounded-2xl overflow-hidden mb-5">
        <div className="px-5 py-4 border-b border-white/8">
          <h3 className="font-semibold text-white text-sm">Data Summary</h3>
        </div>
        <div className="p-5 grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: "Courses", value: data.courses.length },
            { label: "Venues", value: data.venues.length },
            { label: "Groups", value: data.conflictGroups.length },
            { label: "Time Slots", value: data.timeSlots.length },
          ].map(({ label, value }) => (
            <div key={label} className="text-center p-3 rounded-xl bg-white/4">
              <p className="text-2xl font-bold text-white">{value}</p>
              <p className="text-xs text-white/40 mt-0.5">{label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Danger Zone */}
      <div className="glass rounded-2xl overflow-hidden border border-red-500/15">
        <div className="px-5 py-4 border-b border-red-500/15">
          <h3 className="font-semibold text-white text-sm">Danger Zone</h3>
          <p className="text-xs text-white/35 mt-0.5">Irreversible actions — proceed with caution</p>
        </div>
        <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-white/70">Clear all data</p>
            <p className="text-xs text-white/35 mt-0.5">Removes all courses, venues, groups, time slots, and the schedule</p>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="self-start sm:self-auto shrink-0 px-4 py-2 bg-red-500/15 border border-red-500/25 text-red-400 text-sm font-semibold rounded-xl hover:bg-red-500/25 transition-colors"
          >
            Clear All Data
          </button>
        </div>
      </div>
    </div>
  );
}
