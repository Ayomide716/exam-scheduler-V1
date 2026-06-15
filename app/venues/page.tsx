"use client";

import { useState } from "react";
import { useApp } from "@/context/AppContext";
import { Venue } from "@/lib/types";

type FormState = Omit<Venue, "id">;
const EMPTY: FormState = { name: "", building: "", capacity: 100, floor: "", type: "hall" };
const TYPE_ICONS: Record<Venue["type"], string> = { hall: "🏛", lab: "🖥", room: "🚪" };
const TYPE_COLORS: Record<Venue["type"], string> = {
  hall: "bg-blue-500/15 text-blue-300 border-blue-500/20",
  lab: "bg-violet-500/15 text-violet-300 border-violet-500/20",
  room: "bg-slate-500/15 text-slate-300 border-slate-500/20",
};

export default function VenuesPage() {
  const { data, addVenue, updateVenue, deleteVenue } = useApp();
  const [editing, setEditing] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY);
  const [showForm, setShowForm] = useState(false);

  function openAdd() { setEditing(null); setForm(EMPTY); setShowForm(true); }
  function openEdit(v: Venue) { setEditing(v.id); setForm({ name: v.name, building: v.building, capacity: v.capacity, floor: v.floor ?? "", type: v.type }); setShowForm(true); }
  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (editing) updateVenue(editing, form);
    else addVenue(form);
    setShowForm(false); setEditing(null); setForm(EMPTY);
  }

  const totalCapacity = data.venues.reduce((s, v) => s + v.capacity, 0);
  const maxSingleCourse = data.courses.length > 0 ? Math.max(...data.courses.map((c) => c.enrolledCount)) : 0;
  const largestVenue = data.venues.length > 0 ? Math.max(...data.venues.map((v) => v.capacity)) : 0;
  const oversizedCourses = data.courses.filter((c) => c.enrolledCount > largestVenue && largestVenue > 0);

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-white">Venues</h2>
          <p className="text-white/40 text-sm mt-0.5">{data.venues.length} venues · {totalCapacity.toLocaleString()} total seats</p>
        </div>
        <button onClick={openAdd} className="self-start sm:self-auto px-4 py-2 bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold rounded-xl transition-colors shadow-lg shadow-violet-600/25 shrink-0">
          + Add Venue
        </button>
      </div>

      {oversizedCourses.length > 0 && (
        <div className="mb-5 p-4 rounded-xl border border-red-500/25 bg-red-500/10 text-sm text-red-300">
          ⚠ {oversizedCourses.map((c) => c.code).join(", ")} {oversizedCourses.length === 1 ? "has" : "have"} more students than any venue can hold.
        </div>
      )}

      {data.venues.length > 0 && maxSingleCourse > 0 && largestVenue >= maxSingleCourse && (
        <div className="mb-5 p-3.5 rounded-xl border border-emerald-500/20 bg-emerald-500/8 text-sm text-emerald-300/80">
          All courses fit within existing venue capacities.
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {data.venues.length === 0 && (
          <div className="col-span-full glass rounded-2xl py-14 text-center text-white/30 text-sm">
            No venues yet. Click &quot;Add Venue&quot; to get started.
          </div>
        )}
        {data.venues.map((venue) => {
          const usedIn = data.scheduledExams.filter((e) => e.venueId === venue.id).length;
          const fillRate = maxSingleCourse > 0 ? Math.min((maxSingleCourse / venue.capacity) * 100, 100) : 0;
          return (
            <div key={venue.id} className="glass rounded-2xl p-5 hover:bg-white/8 transition-all duration-200 group">
              <div className="flex items-start justify-between mb-4">
                <span className="text-2xl">{TYPE_ICONS[venue.type]}</span>
                <div className="flex gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => openEdit(venue)} className="text-xs text-white/50 hover:text-violet-400 font-medium transition-colors">Edit</button>
                  <button onClick={() => { if (confirm(`Delete ${venue.name}?`)) deleteVenue(venue.id); }} className="text-xs text-white/30 hover:text-red-400 font-medium transition-colors">Delete</button>
                </div>
              </div>
              <h3 className="font-bold text-white text-base leading-tight">{venue.name}</h3>
              <p className="text-sm text-white/40 mt-0.5">{venue.building}{venue.floor ? `, ${venue.floor} Floor` : ""}</p>
              <div className="mt-4">
                <div className="flex items-end justify-between mb-2.5">
                  <div>
                    <p className="text-3xl font-bold text-white tabular-nums">{venue.capacity.toLocaleString()}</p>
                    <p className="text-xs text-white/35 mt-0.5">seats</p>
                  </div>
                  <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold capitalize border ${TYPE_COLORS[venue.type]}`}>
                    {TYPE_ICONS[venue.type]} {venue.type}
                  </span>
                </div>
                {maxSingleCourse > 0 && (
                  <>
                    <div className="h-1.5 rounded-full bg-white/8 overflow-hidden">
                      <div className="h-full rounded-full bg-linear-to-r from-violet-500 to-blue-500 transition-all duration-500" style={{ width: `${fillRate}%` }} />
                    </div>
                    <p className="text-[10px] text-white/25 mt-1">Largest course uses {Math.round(fillRate)}% capacity</p>
                  </>
                )}
                {usedIn > 0 && <p className="text-xs text-white/30 mt-1.5">{usedIn} exam{usedIn !== 1 ? "s" : ""} scheduled</p>}
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center z-50 p-0 sm:p-4">
          <div className="glass-strong rounded-t-2xl sm:rounded-2xl shadow-2xl shadow-black/50 w-full sm:max-w-md">
            <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between">
              <h3 className="text-base font-bold text-white">{editing ? "Edit Venue" : "Add Venue"}</h3>
              <button onClick={() => setShowForm(false)} className="p-1.5 text-white/40 hover:text-white rounded-lg hover:bg-white/8 transition-colors">
                <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="3" y1="3" x2="13" y2="13"/><line x1="13" y1="3" x2="3" y2="13"/></svg>
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-white/50 mb-1.5">Venue Name *</label>
                <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Main Auditorium" className="glass-input w-full px-3 py-2 rounded-lg text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-white/50 mb-1.5">Building *</label>
                <input required value={form.building} onChange={(e) => setForm({ ...form, building: e.target.value })} placeholder="e.g. Faculty of Science" className="glass-input w-full px-3 py-2 rounded-lg text-sm" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-white/50 mb-1.5">Capacity *</label>
                  <input required type="number" min={1} value={form.capacity} onChange={(e) => setForm({ ...form, capacity: Number(e.target.value) })} className="glass-input w-full px-3 py-2 rounded-lg text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-white/50 mb-1.5">Floor</label>
                  <input value={form.floor} onChange={(e) => setForm({ ...form, floor: e.target.value })} placeholder="e.g. Ground" className="glass-input w-full px-3 py-2 rounded-lg text-sm" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-white/50 mb-2">Type</label>
                <div className="flex gap-2">
                  {(["hall", "lab", "room"] as Venue["type"][]).map((t) => (
                    <label key={t} className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-lg cursor-pointer text-sm font-medium transition-all border ${form.type === t ? "bg-violet-500/20 border-violet-500/40 text-violet-300" : "border-white/10 text-white/40 hover:bg-white/5 hover:text-white/70"}`}>
                      <input type="radio" name="type" value={t} checked={form.type === t} onChange={() => setForm({ ...form, type: t })} className="sr-only" />
                      {TYPE_ICONS[t]} {t.charAt(0).toUpperCase() + t.slice(1)}
                    </label>
                  ))}
                </div>
              </div>
              <div className="flex gap-3 pt-1">
                <button type="button" onClick={() => setShowForm(false)} className="flex-1 px-4 py-2.5 bg-white/8 border border-white/12 text-white/70 text-sm font-semibold rounded-xl hover:bg-white/12 transition-colors">Cancel</button>
                <button type="submit" className="flex-1 px-4 py-2.5 bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold rounded-xl transition-colors shadow-lg shadow-violet-600/25">{editing ? "Save Changes" : "Add Venue"}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
