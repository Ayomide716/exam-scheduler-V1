"use client";

import { useState } from "react";
import { useApp } from "@/context/AppContext";
import { TimeSlot } from "@/lib/types";

type FormState = Omit<TimeSlot, "id">;
const EMPTY: FormState = { date: "", startTime: "08:00", endTime: "10:00", label: "" };

export default function TimeSlotsPage() {
  const { data, addTimeSlot, updateTimeSlot, deleteTimeSlot } = useApp();
  const [editing, setEditing] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY);
  const [showForm, setShowForm] = useState(false);

  function openAdd() { setEditing(null); setForm(EMPTY); setShowForm(true); }
  function openEdit(t: TimeSlot) {
    setEditing(t.id);
    setForm({ date: t.date, startTime: t.startTime, endTime: t.endTime, label: t.label ?? "" });
    setShowForm(true);
  }
  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (editing) updateTimeSlot(editing, form);
    else addTimeSlot(form);
    setShowForm(false); setEditing(null); setForm(EMPTY);
  }

  const byDate = new Map<string, TimeSlot[]>();
  for (const slot of data.timeSlots) {
    if (!byDate.has(slot.date)) byDate.set(slot.date, []);
    byDate.get(slot.date)!.push(slot);
  }
  const sortedDates = Array.from(byDate.keys()).sort();
  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  function formatDate(d: string) {
    return new Date(d + "T00:00:00").toLocaleDateString("en-NG", { weekday: "long", year: "numeric", month: "long", day: "numeric" });
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-3xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-white">Time Slots</h2>
          <p className="text-white/40 text-sm mt-0.5">
            {data.timeSlots.length} slot{data.timeSlots.length !== 1 ? "s" : ""} across {byDate.size} exam day{byDate.size !== 1 ? "s" : ""}
          </p>
        </div>
        <button onClick={openAdd} className="self-start sm:self-auto px-4 py-2 bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold rounded-xl transition-colors shadow-lg shadow-violet-600/25 shrink-0">
          + Add Time Slot
        </button>
      </div>

      {data.timeSlots.length === 0 ? (
        <div className="glass rounded-2xl py-14 text-center text-white/30 text-sm">
          No time slots yet. Add exam dates and sessions to get started.
        </div>
      ) : (
        <div className="space-y-4">
          {sortedDates.map((date) => {
            const d = new Date(date + "T00:00:00");
            const dayName = dayNames[d.getDay()];
            const dayNum = d.getDate();
            const slots = byDate.get(date)!.sort((a, b) => a.startTime.localeCompare(b.startTime));

            return (
              <div key={date} className="glass rounded-2xl overflow-hidden">
                {/* Date Header */}
                <div className="px-5 py-4 border-b border-white/8 flex items-center gap-4">
                  <div className="text-center w-11 h-11 rounded-xl bg-violet-500/20 border border-violet-500/25 flex flex-col items-center justify-center shrink-0">
                    <p className="text-[9px] font-semibold text-violet-300 uppercase leading-none">{dayName}</p>
                    <p className="text-base font-bold text-white leading-tight">{dayNum}</p>
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-white text-sm truncate">{formatDate(date)}</p>
                    <p className="text-xs text-white/35 mt-0.5">{slots.length} session{slots.length !== 1 ? "s" : ""}</p>
                  </div>
                </div>

                {/* Slots */}
                <div className="divide-y divide-white/5">
                  {slots.map((slot) => {
                    const usedBy = data.scheduledExams.filter((e) => e.timeSlotId === slot.id);
                    return (
                      <div key={slot.id} className="px-5 py-3.5 flex items-center gap-3 hover:bg-white/4 transition-colors group">
                        <div className="w-1 h-9 rounded-full bg-blue-500/60 shrink-0" />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <p className="font-semibold text-white text-sm">{slot.startTime} – {slot.endTime}</p>
                            {slot.label && <span className="text-xs text-white/40">· {slot.label}</span>}
                          </div>
                          {usedBy.length > 0 && (
                            <p className="text-xs text-white/30 mt-0.5 truncate">
                              {usedBy.map((e) => data.courses.find((c) => c.id === e.courseId)?.code).filter(Boolean).join(", ")}
                            </p>
                          )}
                        </div>
                        <div className="flex items-center gap-3 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                          <button onClick={() => openEdit(slot)} className="text-xs text-white/50 hover:text-violet-400 font-medium transition-colors">Edit</button>
                          <button onClick={() => { if (confirm("Delete this time slot?")) deleteTimeSlot(slot.id); }} className="text-xs text-white/30 hover:text-red-400 font-medium transition-colors">Delete</button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center z-50 p-0 sm:p-4">
          <div className="glass-strong rounded-t-2xl sm:rounded-2xl shadow-2xl shadow-black/50 w-full sm:max-w-md">
            <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between">
              <h3 className="text-base font-bold text-white">{editing ? "Edit Time Slot" : "Add Time Slot"}</h3>
              <button onClick={() => setShowForm(false)} className="p-1.5 text-white/40 hover:text-white rounded-lg hover:bg-white/8 transition-colors">
                <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="3" y1="3" x2="13" y2="13"/><line x1="13" y1="3" x2="3" y2="13"/></svg>
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-white/50 mb-1.5">Exam Date *</label>
                <input required type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className="glass-input w-full px-3 py-2 rounded-lg text-sm" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-white/50 mb-1.5">Start Time *</label>
                  <input required type="time" value={form.startTime} onChange={(e) => setForm({ ...form, startTime: e.target.value })} className="glass-input w-full px-3 py-2 rounded-lg text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-white/50 mb-1.5">End Time *</label>
                  <input required type="time" value={form.endTime} onChange={(e) => setForm({ ...form, endTime: e.target.value })} className="glass-input w-full px-3 py-2 rounded-lg text-sm" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-white/50 mb-1.5">Label (Optional)</label>
                <input value={form.label} onChange={(e) => setForm({ ...form, label: e.target.value })} placeholder="e.g. Morning Session 1" className="glass-input w-full px-3 py-2 rounded-lg text-sm" />
              </div>
              <div className="flex gap-3 pt-1">
                <button type="button" onClick={() => setShowForm(false)} className="flex-1 px-4 py-2.5 bg-white/8 border border-white/12 text-white/70 text-sm font-semibold rounded-xl hover:bg-white/12 transition-colors">Cancel</button>
                <button type="submit" className="flex-1 px-4 py-2.5 bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold rounded-xl transition-colors shadow-lg shadow-violet-600/25">{editing ? "Save Changes" : "Add Slot"}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
