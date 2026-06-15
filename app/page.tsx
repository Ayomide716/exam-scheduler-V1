"use client";

import Link from "next/link";
import { useApp } from "@/context/AppContext";

const STAT_CARDS = [
  { key: "courses", label: "Total Courses", href: "/courses", accent: "from-violet-500/20 to-violet-500/5 border-violet-500/20", dot: "bg-violet-400", glow: "shadow-violet-500/10" },
  { key: "venues", label: "Venues", href: "/venues", accent: "from-blue-500/20 to-blue-500/5 border-blue-500/20", dot: "bg-blue-400", glow: "shadow-blue-500/10" },
  { key: "groups", label: "Exam Groups", href: "/students", accent: "from-emerald-500/20 to-emerald-500/5 border-emerald-500/20", dot: "bg-emerald-400", glow: "shadow-emerald-500/10" },
  { key: "scheduled", label: "Scheduled", href: "/schedule", accent: "from-amber-500/20 to-amber-500/5 border-amber-500/20", dot: "bg-amber-400", glow: "shadow-amber-500/10" },
];

function QuickAction({ href, icon, label, desc }: { href: string; icon: string; label: string; desc: string }) {
  return (
    <Link href={href} className="glass flex items-start gap-3 p-3.5 rounded-xl hover:bg-white/10 transition-all duration-200 group">
      <span className="text-lg mt-0.5 shrink-0 group-hover:scale-110 transition-transform duration-200">{icon}</span>
      <div className="min-w-0">
        <p className="font-semibold text-white text-sm truncate">{label}</p>
        <p className="text-xs text-white/40 mt-0.5 truncate">{desc}</p>
      </div>
    </Link>
  );
}

export default function Dashboard() {
  const { data } = useApp();

  const scheduledCount = data.scheduledExams.length;
  const totalCourses = data.courses.length;
  const unscheduledCount = totalCourses - scheduledCount;
  const totalSeats = data.venues.reduce((s, v) => s + v.capacity, 0);
  const totalEnrollment = data.courses.reduce((s, c) => s + c.enrolledCount, 0);
  const { universityName, academicSession, semester } = data.settings;
  const sessionLabel = [academicSession, semester].filter(Boolean).join(" · ");

  const statValues = [
    { value: data.courses.length, sub: totalEnrollment > 0 ? `${totalEnrollment.toLocaleString()} total students` : "No courses yet" },
    { value: data.venues.length, sub: totalSeats > 0 ? `${totalSeats.toLocaleString()} total seats` : "No venues yet" },
    { value: data.conflictGroups.length, sub: "Student cohort groups" },
    { value: `${scheduledCount}/${totalCourses}`, sub: totalCourses === 0 ? "Add courses to begin" : unscheduledCount > 0 ? `${unscheduledCount} pending` : "All scheduled!" },
  ];

  const upcomingExams = data.scheduledExams
    .map((exam) => ({
      exam,
      course: data.courses.find((c) => c.id === exam.courseId),
      venue: data.venues.find((v) => v.id === exam.venueId),
      slot: data.timeSlots.find((t) => t.id === exam.timeSlotId),
    }))
    .filter((e) => e.slot)
    .sort((a, b) => `${a.slot!.date}T${a.slot!.startTime}`.localeCompare(`${b.slot!.date}T${b.slot!.startTime}`))
    .slice(0, 5);

  const deptMap = new Map<string, { courses: number; students: number }>();
  for (const c of data.courses) {
    const prev = deptMap.get(c.department) ?? { courses: 0, students: 0 };
    deptMap.set(c.department, { courses: prev.courses + 1, students: prev.students + c.enrolledCount });
  }

  const isEmpty = totalCourses === 0 && data.venues.length === 0;

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto">
      {/* Header */}
      <div className="mb-6 lg:mb-8">
        <h2 className="text-xl sm:text-2xl font-bold text-white">Dashboard</h2>
        <p className="text-white/40 mt-1 text-sm">
          {universityName
            ? `${universityName}${sessionLabel ? ` — ${sessionLabel} Examinations` : ""}`
            : <Link href="/settings" className="text-violet-400 hover:text-violet-300 transition-colors">Set up your institution in Settings →</Link>
          }
        </p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6 lg:mb-8">
        {STAT_CARDS.map((card, i) => (
          <Link
            key={card.key}
            href={card.href}
            className={`group relative rounded-2xl p-4 sm:p-5 border bg-linear-to-br ${card.accent} backdrop-blur-xl shadow-xl ${card.glow} hover:scale-[1.02] transition-all duration-200 overflow-hidden`}
          >
            <div className="absolute inset-0 bg-linear-to-br from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200 rounded-2xl" />
            <div className={`w-2 h-2 rounded-full ${card.dot} mb-3 shadow-lg`} />
            <p className="text-[11px] sm:text-xs font-medium text-white/50 leading-tight">{card.label}</p>
            <p className="text-2xl sm:text-3xl font-bold text-white mt-1">{statValues[i].value}</p>
            <p className="text-[10px] sm:text-[11px] mt-1 text-white/35 leading-tight">{statValues[i].sub}</p>
          </Link>
        ))}
      </div>

      {/* Setup prompt */}
      {isEmpty && (
        <div className="mb-6 p-5 rounded-2xl border border-violet-500/20 bg-violet-500/8">
          <p className="font-semibold text-white mb-1">Get started</p>
          <p className="text-sm text-white/50 mb-4">Set up your exam session in a few steps.</p>
          <div className="flex flex-wrap gap-2 text-xs sm:text-sm">
            <Link href="/settings" className="px-3 py-2 bg-violet-600 hover:bg-violet-500 text-white font-semibold rounded-xl transition-colors">1. Configure institution</Link>
            <Link href="/courses" className="px-3 py-2 bg-white/8 border border-white/12 text-white/70 font-semibold rounded-xl hover:bg-white/12 transition-colors">2. Add courses</Link>
            <Link href="/venues" className="px-3 py-2 bg-white/8 border border-white/12 text-white/70 font-semibold rounded-xl hover:bg-white/12 transition-colors">3. Add venues</Link>
            <Link href="/students" className="px-3 py-2 bg-white/8 border border-white/12 text-white/70 font-semibold rounded-xl hover:bg-white/12 transition-colors">4. Create groups</Link>
            <Link href="/timeslots" className="px-3 py-2 bg-white/8 border border-white/12 text-white/70 font-semibold rounded-xl hover:bg-white/12 transition-colors">5. Add time slots</Link>
            <Link href="/schedule" className="px-3 py-2 bg-white/8 border border-white/12 text-white/70 font-semibold rounded-xl hover:bg-white/12 transition-colors">6. Generate schedule</Link>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        {/* Upcoming Exams */}
        <div className="lg:col-span-2">
          <div className="glass rounded-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-white/8 flex items-center justify-between">
              <h3 className="font-semibold text-white text-sm">Upcoming Scheduled Exams</h3>
              <Link href="/schedule" className="text-xs text-violet-400 hover:text-violet-300 transition-colors shrink-0 ml-4">View all →</Link>
            </div>
            {upcomingExams.length === 0 ? (
              <div className="px-6 py-12 text-center">
                <p className="text-3xl mb-2 opacity-60">📋</p>
                <p className="text-white/40 text-sm">No exams scheduled yet.</p>
                {!isEmpty && <Link href="/schedule" className="mt-3 inline-block text-sm text-violet-400 hover:text-violet-300 transition-colors">Generate Schedule →</Link>}
              </div>
            ) : (
              <div className="divide-y divide-white/5">
                {upcomingExams.map(({ exam, course, venue, slot }) => (
                  <div key={exam.id} className="px-5 py-3.5 flex items-center gap-3 hover:bg-white/4 transition-colors">
                    <div className="w-1 h-9 rounded-full shrink-0" style={{ backgroundColor: course?.color ?? "#6B7280" }} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-white truncate">{course?.code} — {course?.name}</p>
                      <p className="text-xs text-white/40 mt-0.5 truncate">{venue?.name}, {venue?.building}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-xs font-semibold text-white/80">{slot?.date}</p>
                      <p className="text-xs text-white/40">{slot?.startTime} – {slot?.endTime}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column */}
        <div className="space-y-4">
          {/* Quick Actions */}
          <div className="glass rounded-2xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-white/8">
              <h3 className="font-semibold text-white text-sm">Quick Actions</h3>
            </div>
            <div className="p-3 space-y-1.5">
              <QuickAction href="/courses" icon="📚" label="Add Course" desc="Register a new exam course" />
              <QuickAction href="/venues" icon="🏛" label="Add Venue" desc="Register an exam hall or lab" />
              <QuickAction href="/students" icon="🔗" label="Manage Groups" desc="Define student cohort groups" />
              <QuickAction href="/schedule" icon="⚡" label="Generate Schedule" desc="Auto-schedule all exams" />
            </div>
          </div>

          {/* Enrollment by Department */}
          <div className="glass rounded-2xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-white/8">
              <h3 className="font-semibold text-white text-sm">Enrollment by Department</h3>
            </div>
            <div className="p-5 space-y-3">
              {deptMap.size === 0 ? (
                <p className="text-sm text-white/25 text-center py-2">No courses yet</p>
              ) : (
                Array.from(deptMap.entries()).map(([dept, { courses, students }]) => (
                  <div key={dept} className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm text-white/60 truncate">{dept}</p>
                      <p className="text-[10px] text-white/30">{courses} course{courses !== 1 ? "s" : ""}</p>
                    </div>
                    <span className="text-sm font-semibold text-white/80 shrink-0 tabular-nums">{students.toLocaleString()}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
