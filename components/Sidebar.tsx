"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useApp } from "@/context/AppContext";

const NAV_ITEMS = [
  { href: "/", label: "Dashboard", icon: "⊞" },
  { href: "/courses", label: "Courses", icon: "📚" },
  { href: "/venues", label: "Venues", icon: "🏛" },
  { href: "/students", label: "Exam Groups", icon: "🔗" },
  { href: "/timeslots", label: "Time Slots", icon: "🕐" },
  { href: "/schedule", label: "Schedule", icon: "📋" },
  { href: "/settings", label: "Settings", icon: "⚙" },
];

export default function Sidebar({ onClose }: { onClose?: () => void }) {
  const pathname = usePathname();
  const { data } = useApp();
  const { universityName, academicSession, semester } = data.settings;

  return (
    <aside className="glass w-64 min-h-screen flex flex-col shrink-0 border-r border-white/8 relative z-10">
      {/* Logo */}
      <div className="px-6 py-5 border-b border-white/8 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-linear-to-br from-violet-500 to-indigo-600 flex items-center justify-center text-sm font-bold shadow-lg shadow-violet-500/30">
            U
          </div>
          <div>
            <h1 className="text-sm font-bold text-white tracking-wide">UniExam</h1>
            <p className="text-[10px] text-white/40 mt-0.5 leading-none">Scheduling System</p>
          </div>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-white/40 hover:text-white hover:bg-white/8 transition-colors lg:hidden"
            aria-label="Close menu"
          >
            <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <line x1="3" y1="3" x2="13" y2="13" />
              <line x1="13" y1="3" x2="3" y2="13" />
            </svg>
          </button>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 py-4">
        <p className="px-5 mb-2 text-[10px] font-semibold tracking-widest text-white/25 uppercase">Navigation</p>
        <ul className="space-y-0.5 px-3">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href));
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                    active
                      ? "bg-white/15 text-white shadow-sm border border-white/15"
                      : "text-white/50 hover:text-white hover:bg-white/8"
                  }`}
                >
                  <span className="text-base leading-none opacity-80">{item.icon}</span>
                  {item.label}
                  {active && <span className="ml-auto w-1.5 h-1.5 rounded-full bg-violet-400" />}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Footer */}
      <div className="px-5 py-4 border-t border-white/8">
        <Link href="/settings" className="block px-3 py-3 rounded-xl bg-white/5 hover:bg-white/8 transition-colors">
          {universityName ? (
            <>
              <p className="text-xs font-medium text-white/60 truncate">{universityName}</p>
              <p className="text-[10px] text-white/30 mt-0.5 truncate">
                {[academicSession, semester].filter(Boolean).join(" · ") || "No session set"}
              </p>
            </>
          ) : (
            <>
              <p className="text-xs font-medium text-white/40">No institution set</p>
              <p className="text-[10px] text-violet-400/70 mt-0.5">Click to configure →</p>
            </>
          )}
        </Link>
      </div>
    </aside>
  );
}
