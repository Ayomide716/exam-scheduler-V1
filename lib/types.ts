export interface Course {
  id: string;
  code: string;
  name: string;
  department: string;
  instructorName: string;
  enrolledCount: number;
  duration: number;
  color?: string;
}

export interface Venue {
  id: string;
  name: string;
  building: string;
  capacity: number;
  floor?: string;
  type: "hall" | "lab" | "room";
}

export interface ConflictGroup {
  id: string;
  name: string;
  courseIds: string[];
}

export interface TimeSlot {
  id: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  label?: string;
}

export interface ScheduledExam {
  id: string;
  courseId: string;
  venueId: string;
  timeSlotId: string;
  invigilators: string[];
  notes?: string;
}

export interface Settings {
  universityName: string;
  academicSession: string;
  semester: string;
}

export interface AppData {
  courses: Course[];
  venues: Venue[];
  conflictGroups: ConflictGroup[];
  timeSlots: TimeSlot[];
  scheduledExams: ScheduledExam[];
  settings: Settings;
}
