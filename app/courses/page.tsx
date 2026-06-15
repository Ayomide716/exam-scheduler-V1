"use client";

import { useState } from "react";
import { useApp } from "@/context/AppContext";
import { Course } from "@/lib/types";

const DEPARTMENTS = ["Computer Science", "Mathematics", "Physics", "Electrical Engineering", "Civil Engineering", "Mechanical Engineering", "Chemistry", "Economics", "Accounting", "Law"];
const COLORS = ["#8B5CF6","#6366F1","#3B82F6","#06B6D4","#10B981","#F59E0B","#EF4444","#EC4899","#F97316","#84CC16"];

type FormState = Omit<Course, "id">;
const EMPTY_FORM: FormState = { code: "", name: "", department: "", instructorName: "", enrolledCount: 0, duration: 120, color: COLORS[0] };

export default function CoursesPage() {
  const { data, addCourse, updateCourse, deleteCourse } = useApp();
  const [editing, setEditing] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");

  const maxVenueCap = data.venues.length > 0 ? Math.max(...data.venues.map((v) => v.capacity)) : 0;
  const totalEnrollment = data.courses.reduce((s, c) => s + c.enrolledCount, 0);

  function openAdd() { setEditing(null); setForm(EMPTY_FORM); setShowForm(true); }
  function openEdit(c: Course) {
    setEditing(c.id);
    setForm({ code: c.code, name: c.name, department: c.department, instructorName: c.instructorName, enrolledCount: c.enrolledCount, duration: c.duration, color: c.color ?? COLORS[0] });
    setShowForm(true);
  }
  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (editing) updateCourse(editing, form);
    else addCourse(form);
    setShowForm(false); setEditing(null); setForm(EMPTY_FORM);
  }

  const filtered = data.courses.filter((c) => {
    const q = search.toLowerCase();
    return c.code.toLowerCase().includes(q) || c.name.toLowerCase().includes(q) || c.department.toLowerCase().includes(q);
  });

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-white">Courses</h2>
          <p className="text-white/40 text-sm mt-0.5">
            {data.courses.length} courses · {totalEnrollment.toLocaleString()} total enrolled
          </p>
        </div>
        <button onClick={openAdd} className="self-start sm:self-auto px-4 py-2 bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold rounded-xl transition-colors shadow-lg shadow-violet-600/25 shrink-0">
          + Add Course
        </button>
      </div>

      <div className="mb-4">
        <input
          type="text"
          placeholder="Search by code, name, or department..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="glass-input w-full max-w-md px-4 py-2.5 rounded-xl text-sm"
        />
      </div>

      <div className="glass rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[640px]">
            <thead>
              <tr className="border-b border-white/8">
                <th className="text-left px-4 py-3 font-semibold text-white/40 text-xs uppercase tracking-wide">Code</th>
                <th className="text-left px-4 py-3 font-semibold text-white/40 text-xs uppercase tracking-wide">Course Name</th>
                <th className="text-left px-4 py-3 font-semibold text-white/40 text-xs uppercase tracking-wide hidden md:table-cell">Department</th>
                <th className="text-left px-4 py-3 font-semibold text-white/40 text-xs uppercase tracking-wide hidden lg:table-cell">Instructor</th>
                <th className="text-right px-4 py-3 font-semibold text-white/40 text-xs uppercase tracking-wide">Students</th>
                <th className="text-right px-4 py-3 font-semibold text-white/40 text-xs uppercase tracking-wide hidden sm:table-cell">Duration</th>
                <th className="text-right px-4 py-3 font-semibold text-white/40 text-xs uppercase tracking-wide">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-white/30 text-sm">
                    {data.courses.length === 0 ? 'No courses yet. Click "Add Course" to get started.' : "No results found."}
                  </td>
                </tr>
              )}
              {filtered.map((course) => {
                const overCapacity = maxVenueCap > 0 && course.enrolledCount > maxVenueCap;
                return (
                  <tr key={course.id} className="hover:bg-white/4 transition-colors group">
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: course.color ?? "#6B7280", boxShadow: `0 0 6px ${course.color ?? "#6B7280"}80` }} />
                        <span className="font-mono font-bold text-white text-xs sm:text-sm">{course.code}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-white/70 text-sm max-w-[180px]">
                      <p className="truncate">{course.name}</p>
                      <p className="text-xs text-white/35 mt-0.5 truncate md:hidden">{course.department}</p>
                    </td>
                    <td className="px-4 py-3.5 text-white/50 text-sm hidden md:table-cell">{course.department}</td>
                    <td className="px-4 py-3.5 text-white/50 text-sm hidden lg:table-cell">{course.instructorName}</td>
                    <td className="px-4 py-3.5 text-right">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold border tabular-nums ${overCapacity ? "bg-red-500/15 text-red-300 border-red-500/20" : "bg-violet-500/20 text-violet-300 border-violet-500/20"}`}>
                        {course.enrolledCount.toLocaleString()}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-white/50 text-sm text-right hidden sm:table-cell">{course.duration} min</td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="flex items-center justify-end gap-3">
                        <button onClick={() => openEdit(course)} className="text-white/40 hover:text-violet-400 text-xs font-medium transition-colors">Edit</button>
                        <button onClick={() => { if (confirm(`Delete ${course.code}?`)) deleteCourse(course.id); }} className="text-white/30 hover:text-red-400 text-xs font-medium transition-colors">Delete</button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center z-50 p-0 sm:p-4">
          <div className="glass-strong rounded-t-2xl sm:rounded-2xl shadow-2xl shadow-black/50 w-full sm:max-w-md max-h-[92vh] flex flex-col">
            <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between">
              <h3 className="text-base font-bold text-white">{editing ? "Edit Course" : "Add Course"}</h3>
              <button onClick={() => setShowForm(false)} className="p-1.5 text-white/40 hover:text-white rounded-lg hover:bg-white/8 transition-colors">
                <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="3" y1="3" x2="13" y2="13"/><line x1="13" y1="3" x2="3" y2="13"/></svg>
              </button>
            </div>
            <form onSubmit={handleSubmit} className="overflow-y-auto p-5 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-white/50 mb-1.5">Course Code *</label>
                  <input required value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} placeholder="e.g. CSC301" className="glass-input w-full px-3 py-2 rounded-lg text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-white/50 mb-1.5">Duration (min) *</label>
                  <input required type="number" min={30} max={300} value={form.duration} onChange={(e) => setForm({ ...form, duration: Number(e.target.value) })} className="glass-input w-full px-3 py-2 rounded-lg text-sm" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-white/50 mb-1.5">Course Name *</label>
                <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Data Structures & Algorithms" className="glass-input w-full px-3 py-2 rounded-lg text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-white/50 mb-1.5">Department *</label>
                <select required value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} className="glass-input w-full px-3 py-2 rounded-lg text-sm">
                  <option value="">Select department...</option>
                  {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-white/50 mb-1.5">Instructor Name *</label>
                <input required value={form.instructorName} onChange={(e) => setForm({ ...form, instructorName: e.target.value })} placeholder="e.g. Dr. Adebayo" className="glass-input w-full px-3 py-2 rounded-lg text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-white/50 mb-1.5">Number of Students *</label>
                <input
                  required type="number" min={1} max={10000}
                  value={form.enrolledCount || ""}
                  onChange={(e) => setForm({ ...form, enrolledCount: Number(e.target.value) })}
                  placeholder="e.g. 150"
                  className="glass-input w-full px-3 py-2 rounded-lg text-sm"
                />
                <p className="text-[11px] text-white/30 mt-1">Total students sitting this exam</p>
              </div>
              <div>
                <label className="block text-xs font-semibold text-white/50 mb-2">Color Tag</label>
                <div className="flex gap-2 flex-wrap">
                  {COLORS.map((c) => (
                    <button key={c} type="button" onClick={() => setForm({ ...form, color: c })}
                      className={`w-7 h-7 rounded-full transition-all duration-150 ${form.color === c ? "scale-125 ring-2 ring-white/60 ring-offset-2 ring-offset-transparent" : "hover:scale-110 opacity-70 hover:opacity-100"}`}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
              </div>
              <div className="flex gap-3 pt-1 pb-1">
                <button type="button" onClick={() => setShowForm(false)} className="flex-1 px-4 py-2.5 bg-white/8 border border-white/12 text-white/70 text-sm font-semibold rounded-xl hover:bg-white/12 transition-colors">Cancel</button>
                <button type="submit" className="flex-1 px-4 py-2.5 bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold rounded-xl transition-colors shadow-lg shadow-violet-600/25">{editing ? "Save Changes" : "Add Course"}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
