export type Role = 'platform_admin' | 'company_admin' | 'dentist' | 'nurse' | 'patient';
export type PatientStatus = 'active' | 'inactive' | 'transferred' | 'completed';
export type AppointmentType = 'checkup' | 'intervention' | 'control';
export type AppointmentStatus = 'scheduled' | 'completed' | 'cancelled';
export type TaskStatus = 'open' | 'done' | 'cancelled';
export type StaffRole = 'company_admin' | 'dentist' | 'nurse';
export type InviteStatus = 'pending' | 'accepted' | 'expired';

export interface Resource<T> {
  data: T;
}
export interface PaginatedResource<T> {
  data: T[];
  links?: unknown;
  meta?: PaginationMeta;
}
export interface PaginationMeta {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
  from?: number;
  to?: number;
}

export interface Company {
  id: number;
  name: string;
  address?: string | null;
  email?: string | null;
  phone?: string | null;
  staff_count?: number;
  dentists_count?: number;
  nurses_count?: number;
  patients_count?: number;
  scheduled_appointments_count?: number;
  interventions_count?: number;
  pending_invites_count?: number;
  users?: User[];
  patients?: Patient[];
  invites?: Invite[];
  created_at?: string | null;
}

export interface User {
  id: number;
  company_id: number | null;
  name?: string | null;
  first_name?: string | null;
  last_name?: string | null;
  full_name: string;
  phone?: string | null;
  role: Role;
  email: string;
  company?: Company | null;
}

export interface PatientFinancials {
  total_cost: number;
  paid_amount: number;
  outstanding_amount: number;
}
export interface Patient {
  id: number;
  company_id: number;
  user_id?: number | null;
  primary_dentist_id?: number | null;
  first_name: string;
  last_name: string;
  full_name: string;
  address?: string | null;
  phone?: string | null;
  email?: string | null;
  manual_status: PatientStatus;
  manual_status_reason?: string | null;
  manual_status_changed_at?: string | null;
  notes?: string | null;
  open_tasks_count?: number;
  financials?: PatientFinancials;
  primary_dentist?: User | null;
  appointments?: Appointment[];
  interventions?: Intervention[];
  tasks?: PatientTask[];
  status_logs?: PatientStatusLog[];
  created_at?: string | null;
}

export interface Appointment {
  id: number;
  patient_id: number;
  scheduled_by_user_id?: number | null;
  assigned_user_id?: number | null;
  starts_at: string | null;
  ends_at?: string | null;
  type: AppointmentType;
  status: AppointmentStatus;
  notes?: string | null;
  reminder_staff_at?: string | null;
  reminder_patient_at?: string | null;
  patient?: Patient;
  scheduled_by?: User | null;
  assigned_to?: User | null;
}

export interface Intervention {
  id: number;
  patient_id: number;
  appointment_id?: number | null;
  performed_by_user_id?: number | null;
  title: string;
  description?: string | null;
  next_step?: string | null;
  intervention_date: string | null;
  total_cost: number;
  paid_amount: number;
  outstanding_amount: number;
  performed_by?: User | null;
  appointment?: Appointment | null;
}

export interface PatientTask {
  id: number;
  patient_id: number;
  description: string;
  due_date?: string | null;
  status: TaskStatus;
  closed_at?: string | null;
  assigned_to_user_id?: number | null;
  assigned_to?: User | null;
  created_by?: User | null;
  closed_by?: User | null;
}

export interface PatientStatusLog {
  id: number;
  previous_status?: PatientStatus | null;
  new_status: PatientStatus;
  reason?: string | null;
  changed_by?: User | null;
  created_at?: string | null;
}

export interface Invite {
  id: number;
  company_id?: number | null;
  email: string;
  role: Role | StaffRole;
  status?: InviteStatus;
  token?: string;
  expires_at?: string | null;
  accepted_at?: string | null;
  requires_company?: boolean;
  company?: Company | null;
  created_at?: string | null;
}

export interface CompanyDashboardSummary {
  patients_total: number;
  patients_with_open_tasks: number;
  appointments_today: number;
  reminders_due: number;
  outstanding_amount: number;
  upcoming_appointments: Appointment[];
}

export interface PlatformDashboardResponse {
  summary: Record<string, number>;
  companies: PaginatedResource<Company> | Company[];
}

export interface LoginResponse {
  user: User;
  token: string;
}

export interface PatientPortalPatient {
  id: number;
  first_name: string;
  last_name: string;
  full_name: string;
  address?: string | null;
  phone?: string | null;
  email?: string | null;
  manual_status: PatientStatus;
  manual_status_reason?: string | null;
  primary_dentist?: Pick<User, 'id' | 'full_name' | 'email' | 'phone'> | null;
}

export interface PatientPortal {
  patient: PatientPortalPatient;
  upcoming_appointments: Appointment[];
  appointment_history: Appointment[];
  interventions: Intervention[];
  open_tasks: PatientTask[];
  completed_tasks: PatientTask[];
}
