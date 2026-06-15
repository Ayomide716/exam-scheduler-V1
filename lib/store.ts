import { AppData, ScheduledExam } from "./types";

const STORAGE_KEY = "exam_scheduler_v3";

export const DEFAULT_SETTINGS = {
  universityName: "",
  academicSession: "",
  semester: "First Semester",
};

const DEFAULT_DATA: AppData = {
  courses: [],
  venues: [],
  conflictGroups: [],
  timeSlots: [],
  scheduledExams: [],
  settings: { ...DEFAULT_SETTINGS },
};

export function loadData(): AppData {
  if (typeof window === "undefined") return DEFAULT_DATA;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_DATA;
    const parsed = JSON.parse(raw) as AppData;
    if (!parsed.conflictGroups || !parsed.settings) return DEFAULT_DATA;
    return parsed;
  } catch {
    return DEFAULT_DATA;
  }
}

export function saveData(data: AppData): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function resetData(): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_DATA));
}

export function generateSchedule(data: AppData): { scheduled: ScheduledExam[]; conflicts: { courseId: string; reason: string }[] } {
  const scheduled: ScheduledExam[] = [];
  const conflicts: { courseId: string; reason: string }[] = [];

  const venueTimeUsed = new Map<string, Set<string>>();
  const groupTimeUsed = new Map<string, Set<string>>();

  for (const course of data.courses) {
    let assigned = false;
    const courseGroups = data.conflictGroups.filter((g) => g.courseIds.includes(course.id));
    const maxVenueCap = Math.max(...data.venues.map((v) => v.capacity), 0);

    if (course.enrolledCount > maxVenueCap && data.venues.length > 0) {
      conflicts.push({ courseId: course.id, reason: `Enrollment (${course.enrolledCount}) exceeds largest venue capacity (${maxVenueCap}).` });
      continue;
    }

    for (const slot of data.timeSlots) {
      const hasGroupConflict = courseGroups.some((g) => {
        const usedSlots = groupTimeUsed.get(g.id) ?? new Set<string>();
        return usedSlots.has(slot.id);
      });
      if (hasGroupConflict) continue;

      const availableVenue = data.venues.find((venue) => {
        if (venue.capacity < course.enrolledCount) return false;
        const usedSlots = venueTimeUsed.get(venue.id) ?? new Set<string>();
        return !usedSlots.has(slot.id);
      });
      if (!availableVenue) continue;

      scheduled.push({
        id: `exam_${course.id}_${slot.id}`,
        courseId: course.id,
        venueId: availableVenue.id,
        timeSlotId: slot.id,
        invigilators: [],
      });

      if (!venueTimeUsed.has(availableVenue.id)) venueTimeUsed.set(availableVenue.id, new Set());
      venueTimeUsed.get(availableVenue.id)!.add(slot.id);

      for (const g of courseGroups) {
        if (!groupTimeUsed.has(g.id)) groupTimeUsed.set(g.id, new Set());
        groupTimeUsed.get(g.id)!.add(slot.id);
      }

      assigned = true;
      break;
    }

    if (!assigned) {
      conflicts.push({
        courseId: course.id,
        reason: courseGroups.length > 0
          ? "No time slot available without conflict group clashes. Add more time slots."
          : "No available venue with sufficient capacity for this slot.",
      });
    }
  }

  return { scheduled, conflicts };
}

export function exportScheduleCSV(data: AppData): string {
  const rows = [["Course Code", "Course Name", "Department", "Instructor", "Students", "Date", "Start Time", "End Time", "Venue", "Building", "Invigilators", "Notes"]];
  for (const exam of data.scheduledExams) {
    const course = data.courses.find((c) => c.id === exam.courseId);
    const venue = data.venues.find((v) => v.id === exam.venueId);
    const slot = data.timeSlots.find((t) => t.id === exam.timeSlotId);
    if (!course || !venue || !slot) continue;
    rows.push([
      course.code,
      course.name,
      course.department,
      course.instructorName,
      String(course.enrolledCount),
      slot.date,
      slot.startTime,
      slot.endTime,
      venue.name,
      venue.building,
      exam.invigilators.join("; "),
      exam.notes ?? "",
    ]);
  }
  return rows.map((r) => r.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(",")).join("\n");
}
