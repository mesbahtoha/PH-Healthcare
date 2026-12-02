import type { UserRole } from "./user.type";

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  meta?: PaginationMeta;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface Paginated<T> {
  data: T[];
  meta: PaginationMeta;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: "ACTIVE" | "BLOCKED" | "DELETED";
  emailVerified: boolean;
  needPasswordChange: boolean;
  imageUrl?: string;
  patient?: Patient | null;
  doctor?: Doctor | null;
}

export interface Patient {
  id: string;
  name: string;
  email: string;
  contactNumber?: string | null;
  address?: string | null;
  userId?: string;
  user?: User;
}

export type DoctorVerificationStatus = "PENDING" | "APPROVED" | "REJECTED";

export interface Doctor {
  id: string;
  name: string;
  email: string;
  address?: string | null;
  specialization: string;
  licenseNumber: string;
  qualifications: string;
  experienceYears: number;
  bio?: string | null;
  consultationFee?: number | string | null;
  contactNumber?: string | null;
  verificationStatus: DoctorVerificationStatus;
  rejectionReason?: string | null;
  resume?: string | null;
  createdAt: string;
  user?: User;
  schedules?: Schedule[];
}

export type ScheduleStatus = "DRAFT" | "PUBLISHED";

export interface Schedule {
  id: string;
  startDateTime: string;
  endDateTime: string;
  totalSlots: number;
  availableSlots: number;
  meetingLink: string;
  status: ScheduleStatus;
  doctorId: string;
  doctor?: Doctor;
  appointments?: Appointment[];
  createdAt: string;
}

export type AppointmentStatus =
  | "PENDING"
  | "CONFIRMED"
  | "CANCELLED"
  | "ONGOING"
  | "COMPLETED";

export interface Appointment {
  id: string;
  status: AppointmentStatus;
  serialNumber?: number | null;
  joiningTime?: string | null;
  prescriptionUrl?: string | null;
  createdAt: string;
  patientId: string;
  doctorId: string;
  scheduleId: string;
  patient?: Patient;
  doctor?: Doctor;
  schedule?: Schedule;
  payment?: Payment | null;
}

export type PaymentStatus =
  | "UNPAID"
  | "PAID"
  | "FAILED"
  | "CANCELLED"
  | "REFUNDED";

export interface Payment {
  id: string;
  status: PaymentStatus;
  amount: number | string;
  currency: string;
  bkashPaymentId?: string | null;
  bkashTrxId?: string | null;
  refundTrxId?: string | null;
  refundAmount?: number | string | null;
  paidAt?: string | null;
  createdAt: string;
  appointmentId: string;
  appointment?: Appointment;
}

export interface PrescriptionResult {
  appointment: Appointment;
  prescription: string;
}

export interface PatientAnalytics {
  totalAppointments: number;
  upcomingAppointments: number;
  completedAppointments: number;
  cancelledAppointments: number;
  totalAmountSpent: number;
  totalRefunded: number;
}

export interface DoctorAnalytics {
  totalSchedules: number;
  publishedSchedules: number;
  totalAppointments: number;
  upcomingAppointments: number;
  ongoingAppointments: number;
  completedAppointments: number;
  cancelledAppointments: number;
  totalDoctorEarnings: number;
  totalDoctorRefunded: number;
}

export interface AdminAnalytics {
  totalDoctors: number;
  totalPendingDoctorApplications: number;
  totalApprovedDoctors: number;
  totalRejectedDoctors: number;
  totalPatients: number;
  totalAppointments: number;
  totalCompletedAppointments: number;
  totalCancelledAppointments: number;
  totalRevenue: number;
  totalRefunded: number;
}

export interface MedicineInput {
  name: string;
  dosage: string;
  duration: string;
  instructions?: string;
}
