import type { Appointment, ConsultationNote, ContactInquiry, MedicalReport } from '../types';

const KEYS = {
  appointments: 'gynaecare_appointments_v1',
  reports: 'gynaecare_reports_v1',
  consultations: 'gynaecare_consultations_v1',
  inquiries: 'gynaecare_inquiries_v1',
};

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): { ok: boolean; error?: string } {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return { ok: true };
  } catch (err) {
    if (err instanceof DOMException && (err.name === 'QuotaExceededError' || err.code === 22)) {
      return {
        ok: false,
        error: 'Browser storage is full. Please delete older large reports before saving new files.',
      };
    }
    return { ok: false, error: 'Unable to save locally in this browser.' };
  }
}

export function loadAppointments(): Appointment[] {
  return readJson<Appointment[]>(KEYS.appointments, []);
}

export function saveAppointments(items: Appointment[]) {
  return writeJson(KEYS.appointments, items);
}

export function loadReports(): MedicalReport[] {
  return readJson<MedicalReport[]>(KEYS.reports, []);
}

export function saveReports(items: MedicalReport[]) {
  return writeJson(KEYS.reports, items);
}

export function loadConsultations(): ConsultationNote[] {
  return readJson<ConsultationNote[]>(KEYS.consultations, []);
}

export function saveConsultations(items: ConsultationNote[]) {
  return writeJson(KEYS.consultations, items);
}

export function loadInquiries(): ContactInquiry[] {
  return readJson<ContactInquiry[]>(KEYS.inquiries, []);
}

export function saveInquiries(items: ContactInquiry[]) {
  return writeJson(KEYS.inquiries, items);
}

export function generateReference(prefix = 'GC'): string {
  const num = Math.floor(100000 + Math.random() * 900000);
  return `${prefix}-${num}`;
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function formatDateDisplay(isoDate: string): string {
  if (!isoDate) return '';
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return isoDate;
  const dt = new Date(parts[0], parts[1] - 1, parts[2]);
  return dt.toLocaleDateString('en-PK', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function getUpcomingDates(count = 14): { iso: string; weekday: string; day: string; month: string }[] {
  const result: { iso: string; weekday: string; day: string; month: string }[] = [];
  const today = new Date();
  let offset = 0;
  while (result.length < count) {
    const dt = new Date(today.getFullYear(), today.getMonth(), today.getDate() + offset);
    offset += 1;
    // Clinic runs Monday - Saturday; skip Sundays for routine booking
    if (dt.getDay() === 0) continue;
    const yyyy = dt.getFullYear();
    const mm = String(dt.getMonth() + 1).padStart(2, '0');
    const dd = String(dt.getDate()).padStart(2, '0');
    result.push({
      iso: `${yyyy}-${mm}-${dd}`,
      weekday: dt.toLocaleDateString('en-US', { weekday: 'short' }),
      day: String(dt.getDate()),
      month: dt.toLocaleDateString('en-US', { month: 'short' }),
    });
  }
  return result;
}
