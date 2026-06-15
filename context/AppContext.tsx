"use client";

import { createContext, useContext, useState, useCallback, ReactNode } from "react";
import { AppData, Course, Venue, ConflictGroup, TimeSlot, ScheduledExam, Settings } from "@/lib/types";
import { loadData, saveData, resetData } from "@/lib/store";

interface AppContextValue {
  data: AppData;
  addCourse: (course: Omit<Course, "id">) => void;
  updateCourse: (id: string, updates: Partial<Course>) => void;
  deleteCourse: (id: string) => void;
  addVenue: (venue: Omit<Venue, "id">) => void;
  updateVenue: (id: string, updates: Partial<Venue>) => void;
  deleteVenue: (id: string) => void;
  addConflictGroup: (group: Omit<ConflictGroup, "id">) => void;
  updateConflictGroup: (id: string, updates: Partial<ConflictGroup>) => void;
  deleteConflictGroup: (id: string) => void;
  addTimeSlot: (slot: Omit<TimeSlot, "id">) => void;
  updateTimeSlot: (id: string, updates: Partial<TimeSlot>) => void;
  deleteTimeSlot: (id: string) => void;
  setScheduledExams: (exams: ScheduledExam[]) => void;
  clearSchedule: () => void;
  updateSettings: (updates: Partial<Settings>) => void;
  resetToDefaults: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function uid() {
  return Math.random().toString(36).slice(2, 10);
}

function initData(): AppData {
  if (typeof window === "undefined") {
    return { courses: [], venues: [], conflictGroups: [], timeSlots: [], scheduledExams: [], settings: { universityName: "", academicSession: "", semester: "First Semester" } };
  }
  return loadData();
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData>(initData);

  const update = useCallback((updater: (prev: AppData) => AppData) => {
    setData((prev) => {
      const next = updater(prev);
      saveData(next);
      return next;
    });
  }, []);

  const addCourse = useCallback((course: Omit<Course, "id">) => {
    update((d) => ({ ...d, courses: [...d.courses, { ...course, id: uid() }] }));
  }, [update]);

  const updateCourse = useCallback((id: string, updates: Partial<Course>) => {
    update((d) => ({ ...d, courses: d.courses.map((c) => c.id === id ? { ...c, ...updates } : c) }));
  }, [update]);

  const deleteCourse = useCallback((id: string) => {
    update((d) => ({
      ...d,
      courses: d.courses.filter((c) => c.id !== id),
      conflictGroups: d.conflictGroups.map((g) => ({ ...g, courseIds: g.courseIds.filter((cId) => cId !== id) })),
      scheduledExams: d.scheduledExams.filter((e) => e.courseId !== id),
    }));
  }, [update]);

  const addVenue = useCallback((venue: Omit<Venue, "id">) => {
    update((d) => ({ ...d, venues: [...d.venues, { ...venue, id: uid() }] }));
  }, [update]);

  const updateVenue = useCallback((id: string, updates: Partial<Venue>) => {
    update((d) => ({ ...d, venues: d.venues.map((v) => v.id === id ? { ...v, ...updates } : v) }));
  }, [update]);

  const deleteVenue = useCallback((id: string) => {
    update((d) => ({
      ...d,
      venues: d.venues.filter((v) => v.id !== id),
      scheduledExams: d.scheduledExams.filter((e) => e.venueId !== id),
    }));
  }, [update]);

  const addConflictGroup = useCallback((group: Omit<ConflictGroup, "id">) => {
    update((d) => ({ ...d, conflictGroups: [...d.conflictGroups, { ...group, id: uid() }] }));
  }, [update]);

  const updateConflictGroup = useCallback((id: string, updates: Partial<ConflictGroup>) => {
    update((d) => ({ ...d, conflictGroups: d.conflictGroups.map((g) => g.id === id ? { ...g, ...updates } : g) }));
  }, [update]);

  const deleteConflictGroup = useCallback((id: string) => {
    update((d) => ({ ...d, conflictGroups: d.conflictGroups.filter((g) => g.id !== id) }));
  }, [update]);

  const addTimeSlot = useCallback((slot: Omit<TimeSlot, "id">) => {
    update((d) => ({ ...d, timeSlots: [...d.timeSlots, { ...slot, id: uid() }] }));
  }, [update]);

  const updateTimeSlot = useCallback((id: string, updates: Partial<TimeSlot>) => {
    update((d) => ({ ...d, timeSlots: d.timeSlots.map((t) => t.id === id ? { ...t, ...updates } : t) }));
  }, [update]);

  const deleteTimeSlot = useCallback((id: string) => {
    update((d) => ({
      ...d,
      timeSlots: d.timeSlots.filter((t) => t.id !== id),
      scheduledExams: d.scheduledExams.filter((e) => e.timeSlotId !== id),
    }));
  }, [update]);

  const setScheduledExams = useCallback((exams: ScheduledExam[]) => {
    update((d) => ({ ...d, scheduledExams: exams }));
  }, [update]);

  const clearSchedule = useCallback(() => {
    update((d) => ({ ...d, scheduledExams: [] }));
  }, [update]);

  const updateSettings = useCallback((updates: Partial<Settings>) => {
    update((d) => ({ ...d, settings: { ...d.settings, ...updates } }));
  }, [update]);

  const resetToDefaults = useCallback(() => {
    resetData();
    setData(loadData());
  }, []);

  return (
    <AppContext.Provider value={{
      data, addCourse, updateCourse, deleteCourse,
      addVenue, updateVenue, deleteVenue,
      addConflictGroup, updateConflictGroup, deleteConflictGroup,
      addTimeSlot, updateTimeSlot, deleteTimeSlot,
      setScheduledExams, clearSchedule, updateSettings, resetToDefaults,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
