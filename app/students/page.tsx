"use client";

import { useState } from "react";
import { useApp } from "@/context/AppContext";
import { ConflictGroup } from "@/lib/types";

type FormState = Omit<ConflictGroup, "id">;
const EMPTY: FormState = { name: "", courseIds: [] };

export default function GroupsPage() {
  const { data, addConflictGroup, updateConflictGroup, deleteConflictGroup } = useApp();
  const [editing, setEditing] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY);
  const [showForm, setShowForm] = useState(false);

  function openAdd() { setEditing(null); setForm(EMPTY); setShowForm(true); }
  function openEdit(g: ConflictGroup) {
    setEditing(g.id); setForm({ name: g.name, courseIds: [...g.courseIds] }); setShowForm(true);
  }
  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (editing) updateConflictGroup(editing, form);
    else addConflictGroup(form);
    setShowForm(false); setEditing(null); setForm(EMPTY);
  }
  function toggleCourse(id: string) {
    setForm((f) => ({ ...f, courseIds: f.courseIds.includes(id) ? f.courseIds.filter((x) => x !== id) : [...f.courseIds, id] }));
  }

  const ungroupedCourses = data.courses.filter(
    (c) => !data.conflictGroups.some((g) => g.courseIds.includes(c.id))
  );

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-4xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-white">Exam Groups</h2>
          <p className="text-white/40 text-sm mt-0.5">
            {data.conflictGroups.length} group{data.conflictGroups.length !== 1 ? "s" : ""} · defines which courses share students
          </p>
        </div>
        <button onClick={openAdd} className="self-start sm:self-auto px-4 py-2 bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold rounded-xl transition-colors shadow-lg shadow-violet-600/25 shrink-0">
          + Add Group
        </button>
      </div>

      <div className="mb-5 p-4 rounded-xl border border-blue-500/20 bg-blue-500/8 text-sm text-blue-300/80">
        <p className="font-semibold text-blue-300 mb-1">What are Exam Groups?</p>
        Courses in the same group share a student cohort — the scheduler ensures they never run at the same time.
      </div>

      {ungroupedCourses.length > 0 && (
        <div className="mb-4 p-4 rounded-xl border border-amber-500/25 bg-amber-500/10 text-sm text-amber-300">
          <span className="font-semibold">⚠ {ungroupedCourses.length} ungrouped course{ungroupedCourses.length !== 1 ? "s" : ""}:</span>{" "}
          {ungroupedCourses.map((c) => c.code).join(", ")} — scheduled without conflict checking.
        </div>
      )}

      {data.conflictGroups.length === 0 ? (
        <div className="glass rounded-2xl py-14 text-center text-white/30">
          <p className="text-3xl mb-3 opacity-50">🔗</p>
          <p className="font-semibold text-sm">No groups yet</p>
          <p className="text-sm mt-1">Add a group to define which courses can&apos;t run at the same time.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {data.conflictGroups.map((group) => {
            const courses = group.courseIds.map((id) => data.courses.find((c) => c.id === id)).filter(Boolean);
            const totalEnrolled = courses.reduce((s, c) => s + (c?.enrolledCount ?? 0), 0);
            return (
              <div key={group.id} className="glass rounded-2xl p-5 hover:bg-white/5 transition-colors group/card">
                <div className="flex items-start justify-between gap-4 mb-3">
                  <div className="min-w-0">
                    <h3 className="font-bold text-white truncate">{group.name}</h3>
                    <p className="text-xs text-white/35 mt-0.5">
                      {courses.length} course{courses.length !== 1 ? "s" : ""} · ~{totalEnrolled.toLocaleString()} students
                    </p>
                  </div>
                  <div className="flex gap-3 shrink-0 opacity-0 group-hover/card:opacity-100 transition-opacity">
                    <button onClick={() => openEdit(group)} className="text-xs text-white/50 hover:text-violet-400 font-medium transition-colors">Edit</button>
                    <button onClick={() => { if (confirm(`Delete "${group.name}"?`)) deleteConflictGroup(group.id); }} className="text-xs text-white/30 hover:text-red-400 font-medium transition-colors">Delete</button>
                  </div>
                </div>
                {courses.length === 0 ? (
                  <p className="text-sm text-white/25 italic">No courses assigned</p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {courses.map((c) => c && (
                      <span key={c.id} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold border" style={{ backgroundColor: `${c.color ?? "#6B7280"}18`, borderColor: `${c.color ?? "#6B7280"}30`, color: c.color ?? "#6B7280" }}>
                        <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: c.color ?? "#6B7280" }} />
                        {c.code}
                        <span className="text-white/30 font-normal">· {c.enrolledCount}</span>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center z-50 p-0 sm:p-4">
          <div className="glass-strong rounded-t-2xl sm:rounded-2xl shadow-2xl shadow-black/50 w-full sm:max-w-md flex flex-col max-h-[90vh]">
            <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between shrink-0">
              <h3 className="text-base font-bold text-white">{editing ? "Edit Group" : "Add Exam Group"}</h3>
              <button onClick={() => setShowForm(false)} className="p-1.5 text-white/40 hover:text-white rounded-lg hover:bg-white/8 transition-colors">
                <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="3" y1="3" x2="13" y2="13"/><line x1="13" y1="3" x2="3" y2="13"/></svg>
              </button>
            </div>
            <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-white/50 mb-1.5">Group Name *</label>
                <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. 300L Computer Science" className="glass-input w-full px-3 py-2 rounded-lg text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-white/50 mb-2">Courses in this group</label>
                <div className="border border-white/10 rounded-xl overflow-hidden max-h-52 overflow-y-auto bg-white/4">
                  {data.courses.length === 0 ? (
                    <p className="p-3 text-sm text-white/30">No courses available</p>
                  ) : (
                    data.courses.map((c) => (
                      <label key={c.id} className="flex items-center gap-3 px-3 py-2.5 hover:bg-white/5 cursor-pointer border-b border-white/5 last:border-b-0">
                        <input type="checkbox" checked={form.courseIds.includes(c.id)} onChange={() => toggleCourse(c.id)} className="rounded accent-violet-500 shrink-0" />
                        <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: c.color ?? "#6B7280" }} />
                        <span className="text-xs font-mono text-white/50 shrink-0">{c.code}</span>
                        <span className="text-sm text-white/70 flex-1 truncate">{c.name}</span>
                        <span className="text-xs text-white/30 shrink-0 tabular-nums">{c.enrolledCount}</span>
                      </label>
                    ))
                  )}
                </div>
                <p className="text-[11px] text-white/30 mt-1.5">Courses in this group will never be scheduled at the same time.</p>
              </div>
              <div className="flex gap-3 pt-1">
                <button type="button" onClick={() => setShowForm(false)} className="flex-1 px-4 py-2.5 bg-white/8 border border-white/12 text-white/70 text-sm font-semibold rounded-xl hover:bg-white/12 transition-colors">Cancel</button>
                <button type="submit" className="flex-1 px-4 py-2.5 bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold rounded-xl transition-colors shadow-lg shadow-violet-600/25">{editing ? "Save" : "Add Group"}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
