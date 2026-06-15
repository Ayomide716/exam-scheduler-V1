"use client";

import { useState } from "react";
import { useApp } from "@/context/AppContext";
import { generateSchedule, exportScheduleCSV } from "@/lib/store";
import { ScheduledExam } from "@/lib/types";

type ViewMode = "table" | "calendar";

export default function SchedulePage() {
  const { data, setScheduledExams, clearSchedule } = useApp();
  const [conflicts, setConflicts] = useState<{ courseId: string; reason: string }[]>([]);
  const [generated, setGenerated] = useState(false);
  const [view, setView] = useState<ViewMode>("table");
  const [editingInvigilators, setEditingInvigilators] = useState<string | null>(null);
  const [invigilatorInput, setInvigilatorInput] = useState("");

  function handleGenerate() {
    const result = generateSchedule(data);
    setScheduledExams(result.scheduled);
    setConflicts(result.conflicts);
    setGenerated(true);
  }
  function handleClear() {
    if (confirm("Clear the entire exam schedule?")) {
      clearSchedule(); setConflicts([]); setGenerated(false);
    }
  }
  function handleManualEdit(exam: ScheduledExam, field: "venueId" | "timeSlotId", value: string) {
    setScheduledExams(data.scheduledExams.map((e) => e.id === exam.id ? { ...e, [field]: value } : e));
  }
  function openInvigilators(exam: ScheduledExam) {
    setEditingInvigilators(exam.id);
    setInvigilatorInput(exam.invigilators.join(", "));
  }
  function saveInvigilators(examId: string) {
    const names = invigilatorInput.split(",").map((s) => s.trim()).filter(Boolean);
    setScheduledExams(data.scheduledExams.map((e) => e.id === examId ? { ...e, invigilators: names } : e));
    setEditingInvigilators(null);
  }
  function handleExportCSV() {
    const csv = exportScheduleCSV(data);
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    const session = [data.settings.academicSession, data.settings.semester].filter(Boolean).join("-").replace(/\s+/g, "_") || "schedule";
    a.download = `exam_schedule_${session}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const enriched = data.scheduledExams
    .map((exam) => ({
      exam,
      course: data.courses.find((c) => c.id === exam.courseId),
      venue: data.venues.find((v) => v.id === exam.venueId),
      slot: data.timeSlots.find((t) => t.id === exam.timeSlotId),
    }))
    .filter((e) => e.course && e.venue && e.slot)
    .sort((a, b) => `${a.slot!.date}T${a.slot!.startTime}`.localeCompare(`${b.slot!.date}T${b.slot!.startTime}`));

  const byDate = new Map<string, typeof enriched>();
  for (const e of enriched) {
    const k = e.slot!.date;
    if (!byDate.has(k)) byDate.set(k, []);
    byDate.get(k)!.push(e);
  }
  const sortedDates = Array.from(byDate.keys()).sort();

  function formatDate(d: string) {
    return new Date(d + "T00:00:00").toLocaleDateString("en-NG", { weekday: "short", month: "short", day: "numeric" });
  }

  const isReady = data.courses.length > 0 && data.venues.length > 0 && data.timeSlots.length > 0;

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-white">Exam Schedule</h2>
          <p className="text-white/40 text-sm mt-0.5">
            {data.scheduledExams.length} of {data.courses.length} courses scheduled
            {conflicts.length > 0 && <span className="text-amber-400 ml-2">· {conflicts.length} conflict{conflicts.length !== 1 ? "s" : ""}</span>}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 print-hidden">
          {data.scheduledExams.length > 0 && (
            <>
              <div className="flex rounded-xl overflow-hidden border border-white/10 text-sm">
                <button onClick={() => setView("table")} className={`px-3 py-1.5 font-medium transition-colors ${view === "table" ? "bg-white/15 text-white" : "text-white/40 hover:text-white/70 hover:bg-white/6"}`}>Table</button>
                <button onClick={() => setView("calendar")} className={`px-3 py-1.5 font-medium transition-colors ${view === "calendar" ? "bg-white/15 text-white" : "text-white/40 hover:text-white/70 hover:bg-white/6"}`}>Calendar</button>
              </div>
              <button onClick={handleExportCSV} className="px-3 py-1.5 bg-emerald-500/15 border border-emerald-500/25 text-emerald-400 text-sm font-semibold rounded-xl hover:bg-emerald-500/25 transition-colors">
                ↓ CSV
              </button>
              <button onClick={() => window.print()} className="px-3 py-1.5 bg-white/8 border border-white/12 text-white/60 text-sm font-semibold rounded-xl hover:bg-white/12 transition-colors">
                🖨 Print
              </button>
              <button onClick={handleClear} className="px-3 py-1.5 bg-red-500/15 border border-red-500/25 text-red-400 text-sm font-semibold rounded-xl hover:bg-red-500/25 transition-colors">
                Clear
              </button>
            </>
          )}
          <button
            onClick={handleGenerate}
            disabled={!isReady}
            className="px-4 py-1.5 bg-violet-600 hover:bg-violet-500 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-semibold rounded-xl transition-colors shadow-lg shadow-violet-600/25"
          >
            ⚡ {data.scheduledExams.length > 0 ? "Re-Generate" : "Generate"}
          </button>
        </div>
      </div>

      {/* Readiness warning */}
      {!isReady && (
        <div className="mb-5 p-4 rounded-2xl border border-amber-500/25 bg-amber-500/10">
          <p className="font-semibold text-amber-300 mb-2 text-sm">Before generating a schedule, you need:</p>
          <ul className="space-y-1 text-sm text-amber-400/80">
            {data.courses.length === 0 && <li>• At least one course → <a href="/courses" className="underline text-amber-300">Add courses</a></li>}
            {data.venues.length === 0 && <li>• At least one venue → <a href="/venues" className="underline text-amber-300">Add venues</a></li>}
            {data.timeSlots.length === 0 && <li>• At least one time slot → <a href="/timeslots" className="underline text-amber-300">Add time slots</a></li>}
          </ul>
        </div>
      )}

      {/* Conflicts */}
      {conflicts.length > 0 && (
        <div className="mb-5 p-4 rounded-2xl border border-red-500/25 bg-red-500/10">
          <p className="font-semibold text-red-300 mb-2 text-sm">⚠ Could not schedule {conflicts.length} course{conflicts.length !== 1 ? "s" : ""}:</p>
          <ul className="space-y-1 text-sm text-red-400/80">
            {conflicts.map((c) => {
              const course = data.courses.find((co) => co.id === c.courseId);
              return <li key={c.courseId}>• <strong className="text-red-300">{course?.code ?? c.courseId}</strong>: {c.reason}</li>;
            })}
          </ul>
          <p className="text-xs text-red-400/60 mt-2">Add more time slots, larger venues, or adjust exam groups to resolve.</p>
        </div>
      )}

      {/* Empty state */}
      {data.scheduledExams.length === 0 && isReady && !generated && (
        <div className="glass rounded-2xl py-16 text-center">
          <p className="text-4xl mb-3 opacity-60">📋</p>
          <p className="text-white/60 font-semibold">No schedule generated yet</p>
          <p className="text-white/30 text-sm mt-1 mb-5">Click Generate to automatically assign courses to time slots and venues.</p>
          <button onClick={handleGenerate} className="px-6 py-2.5 bg-violet-600 hover:bg-violet-500 text-white font-semibold rounded-xl transition-colors shadow-lg shadow-violet-600/25 text-sm">
            ⚡ Generate Schedule
          </button>
        </div>
      )}

      {/* Table View */}
      {data.scheduledExams.length > 0 && view === "table" && (
        <div className="glass rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm min-w-[700px]">
              <thead>
                <tr className="border-b border-white/8">
                  <th className="text-left px-4 py-3 text-xs font-semibold text-white/40 uppercase tracking-wide">Course</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-white/40 uppercase tracking-wide">Date</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-white/40 uppercase tracking-wide">Time</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-white/40 uppercase tracking-wide">Venue</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-white/40 uppercase tracking-wide">Seats</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-white/40 uppercase tracking-wide print-hidden">Invigilators</th>
                  <th className="text-right px-4 py-3 text-xs font-semibold text-white/40 uppercase tracking-wide print-hidden">Override</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {enriched.map(({ exam, course, venue, slot }) => {
                  const pct = Math.round((course!.enrolledCount / venue!.capacity) * 100);
                  const over = course!.enrolledCount > venue!.capacity;
                  const isEditingInvig = editingInvigilators === exam.id;
                  return (
                    <tr key={exam.id} className="hover:bg-white/4 transition-colors group">
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: course!.color ?? "#6B7280", boxShadow: `0 0 6px ${course!.color ?? "#6B7280"}80` }} />
                          <div>
                            <p className="font-mono font-bold text-white text-xs">{course!.code}</p>
                            <p className="text-xs text-white/40 truncate max-w-[120px]">{course!.name}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-white/70 text-sm font-medium whitespace-nowrap">{slot!.date}</td>
                      <td className="px-4 py-3.5 text-white/50 text-xs whitespace-nowrap">{slot!.startTime}–{slot!.endTime}</td>
                      <td className="px-4 py-3.5">
                        <p className="text-white/80 font-medium text-sm">{venue!.name}</p>
                        <p className="text-xs text-white/35">{venue!.building}</p>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-1.5">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold border tabular-nums whitespace-nowrap ${over ? "bg-red-500/15 text-red-300 border-red-500/20" : "bg-emerald-500/15 text-emerald-300 border-emerald-500/20"}`}>
                            {course!.enrolledCount}/{venue!.capacity}
                          </span>
                          <div className="w-10 h-1.5 rounded-full bg-white/8 overflow-hidden shrink-0">
                            <div className={`h-full rounded-full ${over ? "bg-red-500" : pct > 80 ? "bg-amber-400" : "bg-emerald-500"}`} style={{ width: `${Math.min(pct, 100)}%` }} />
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 print-hidden">
                        {isEditingInvig ? (
                          <div className="flex items-center gap-1.5">
                            <input
                              autoFocus
                              value={invigilatorInput}
                              onChange={(e) => setInvigilatorInput(e.target.value)}
                              onKeyDown={(e) => { if (e.key === "Enter") saveInvigilators(exam.id); if (e.key === "Escape") setEditingInvigilators(null); }}
                              placeholder="Names, comma-separated"
                              className="glass-input px-2 py-1 rounded-lg text-xs w-36"
                            />
                            <button onClick={() => saveInvigilators(exam.id)} className="text-xs text-emerald-400 font-medium whitespace-nowrap">Save</button>
                          </div>
                        ) : (
                          <button onClick={() => openInvigilators(exam)} className="group/inv text-left w-full">
                            {exam.invigilators.length > 0 ? (
                              <span className="text-xs text-white/50 group-hover/inv:text-violet-400 transition-colors truncate block max-w-[130px]">
                                {exam.invigilators.join(", ")}
                              </span>
                            ) : (
                              <span className="text-xs text-white/20 group-hover/inv:text-white/50 transition-colors">+ Add invigilators</span>
                            )}
                          </button>
                        )}
                      </td>
                      <td className="px-4 py-3.5 print-hidden">
                        <div className="flex items-center gap-1.5 justify-end opacity-0 group-hover:opacity-100 transition-opacity">
                          <select value={exam.venueId} onChange={(e) => handleManualEdit(exam, "venueId", e.target.value)} className="glass-input px-2 py-1 rounded-lg text-xs max-w-[110px]">
                            {data.venues.map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}
                          </select>
                          <select value={exam.timeSlotId} onChange={(e) => handleManualEdit(exam, "timeSlotId", e.target.value)} className="glass-input px-2 py-1 rounded-lg text-xs max-w-[110px]">
                            {data.timeSlots.sort((a, b) => a.date.localeCompare(b.date)).map((t) => <option key={t.id} value={t.id}>{t.date} {t.startTime}</option>)}
                          </select>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Calendar View */}
      {data.scheduledExams.length > 0 && view === "calendar" && (
        <div className="space-y-4">
          {sortedDates.map((date) => (
            <div key={date} className="glass rounded-2xl overflow-hidden">
              <div className="px-5 py-3.5 border-b border-white/8 bg-white/4">
                <p className="font-bold text-white text-sm">{formatDate(date)}</p>
                <p className="text-xs text-white/35 mt-0.5">{byDate.get(date)!.length} exam{byDate.get(date)!.length !== 1 ? "s" : ""}</p>
              </div>
              <div className="divide-y divide-white/5">
                {byDate.get(date)!.map(({ exam, course, venue, slot }) => {
                  const pct = Math.round((course!.enrolledCount / venue!.capacity) * 100);
                  return (
                    <div key={exam.id} className="px-5 py-4 flex items-center gap-3 sm:gap-4 hover:bg-white/4 transition-colors">
                      <div className="w-12 text-center shrink-0">
                        <p className="text-xs font-bold text-white/70">{slot!.startTime}</p>
                        <div className="my-1 w-px h-2.5 bg-white/15 mx-auto" />
                        <p className="text-[10px] text-white/30">{slot!.endTime}</p>
                      </div>
                      <div className="w-0.5 h-10 rounded-full shrink-0" style={{ backgroundColor: course!.color ?? "#6B7280", boxShadow: `0 0 8px ${course!.color ?? "#6B7280"}60` }} />
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-white text-sm truncate">{course!.code} — {course!.name}</p>
                        <p className="text-xs text-white/40 mt-0.5 truncate">{course!.instructorName}</p>
                        {exam.invigilators.length > 0 && (
                          <p className="text-xs text-white/30 mt-0.5 truncate">Invigilators: {exam.invigilators.join(", ")}</p>
                        )}
                      </div>
                      <div className="text-right shrink-0 hidden sm:block">
                        <p className="font-semibold text-white/80 text-sm">{venue!.name}</p>
                        <p className="text-xs text-white/40">{venue!.building}</p>
                        <div className="flex items-center gap-1.5 mt-1 justify-end">
                          <span className="text-xs text-white/30 tabular-nums">{course!.enrolledCount}/{venue!.capacity}</span>
                          <div className="w-8 h-1 rounded-full bg-white/8 overflow-hidden">
                            <div className={`h-full rounded-full ${pct > 100 ? "bg-red-500" : pct > 80 ? "bg-amber-400" : "bg-emerald-500"}`} style={{ width: `${Math.min(pct, 100)}%` }} />
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Invigilator modal */}
      {editingInvigilators && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setEditingInvigilators(null)}>
          <div className="glass-strong rounded-2xl p-5 w-full max-w-sm shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <h3 className="font-bold text-white mb-1">Assign Invigilators</h3>
            <p className="text-xs text-white/40 mb-4">Enter names separated by commas</p>
            <input
              autoFocus
              value={invigilatorInput}
              onChange={(e) => setInvigilatorInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") saveInvigilators(editingInvigilators); }}
              placeholder="e.g. Dr. Smith, Prof. Johnson"
              className="glass-input w-full px-3 py-2.5 rounded-xl text-sm mb-4"
            />
            <div className="flex gap-3">
              <button onClick={() => setEditingInvigilators(null)} className="flex-1 px-4 py-2.5 bg-white/8 border border-white/12 text-white/70 text-sm font-semibold rounded-xl hover:bg-white/12 transition-colors">Cancel</button>
              <button onClick={() => saveInvigilators(editingInvigilators)} className="flex-1 px-4 py-2.5 bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold rounded-xl transition-colors">Save</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
