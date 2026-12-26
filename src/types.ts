export type PageRoute =
  | '/'
  | '/services'
  | '/hospital'
  | '/appointments'
  | '/consultation'
  | '/reports'
  | '/contact';

export type VisitType = 'clinic' | 'video';

export type AppointmentStatus = 'Confirmed' | 'Completed' | 'Cancelled';

export interface Appointment {
  id: string;
  reference: string;
  patientName: string;
  phone: string;
  age: string;
  serviceId: string;
  serviceTitle: string;
  visitType: VisitType;
  date: string; // YYYY-MM-DD
  timeSlot: string;
  notes: string;
  attachedReportIds: string[];
  status: AppointmentStatus;
  createdAt: string;
}

export type ReportCategory =
  | 'Ultrasound Scan'
  | 'Blood Test'
  | 'Hormone Panel'
  | 'Prescription'
  | 'Discharge Summary'
  | 'Other';

export interface MedicalReport {
  id: string;
  title: string;
  patientName: string;
  category: ReportCategory;
  reportDate: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  dataUrl: string; // base64 data URL for preview/download
  notes: string;
  uploadedAt: string;
}

export interface ConsultationNote {
  id: string;
  appointmentRef?: string;
  patientName: string;
  createdAt: string;
  durationSeconds: number;
  symptoms: string;
  sharedReportIds: string[];
}

export interface ContactInquiry {
  id: string;
  name: string;
  phone: string;
  subject: string;
  message: string;
  createdAt: string;
}

export interface ServiceItem {
  id: string;
  number: string;
  category: 'Maternity' | 'Gynecology' | 'Diagnostics & Surgery';
  title: string;
  duration: string;
  summary: string;
  details: string[];
  image: string;
  imageAlt: string;
  cropFix?: boolean;
}

export interface FacilityPhoto {
  id: string;
  title: string;
  department: 'Reception & Lounge' | 'Consultation' | 'Wards & Suites' | 'Delivery & OT' | 'Newborn Care';
  description: string;
  image: string;
  imageAlt: string;
  featured?: boolean;
  cropFix?: boolean;
  aspect?: 'landscape' | 'portrait';
}
