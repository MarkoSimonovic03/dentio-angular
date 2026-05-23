import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import {
  Appointment,
  Intervention,
  PaginatedResource,
  Patient,
  Invite,
  PatientStatus,
  PatientTask,
  Resource,
} from '../../../core/models/dentio.models';
import { toParams, unwrap } from '../../../core/utils/http-resource';

export interface PatientListFilters {
  search?: string;
  status?: string;
  primary_dentist_id?: number | string;
  has_open_tasks?: boolean | string;
  has_debt?: boolean | string;
  page?: number;
  per_page?: number;
}

@Injectable({ providedIn: 'root' })
export class PatientService {
  private http = inject(HttpClient);
  private api = environment.apiBaseUrl;

  list(filters: PatientListFilters = {}): Observable<PaginatedResource<Patient>> {
    return this.http.get<PaginatedResource<Patient>>(`${this.api}/patients`, {
      params: toParams(filters),
    });
  }
  get(id: number | string): Observable<Patient> {
    return this.http.get<Resource<Patient>>(`${this.api}/patients/${id}`).pipe(map(unwrap));
  }
  create(payload: Partial<Patient>): Observable<Patient> {
    return this.http.post<Resource<Patient>>(`${this.api}/patients`, payload).pipe(map(unwrap));
  }
  update(id: number | string, payload: Partial<Patient>): Observable<Patient> {
    return this.http
      .put<Resource<Patient>>(`${this.api}/patients/${id}`, payload)
      .pipe(map(unwrap));
  }
  delete(id: number | string): Observable<void> {
    return this.http.delete<void>(`${this.api}/patients/${id}`);
  }
  updateStatus(
    id: number | string,
    manual_status: PatientStatus,
    manual_status_reason?: string | null,
  ): Observable<Patient> {
    return this.http
      .patch<
        Resource<Patient>
      >(`${this.api}/patients/${id}/status`, { manual_status, manual_status_reason })
      .pipe(map(unwrap));
  }
  createTask(patientId: number | string, payload: Partial<PatientTask>): Observable<PatientTask> {
    return this.http
      .post<Resource<PatientTask>>(`${this.api}/patients/${patientId}/tasks`, payload)
      .pipe(map(unwrap));
  }
  completeTask(patientId: number | string, taskId: number | string): Observable<PatientTask> {
    return this.http
      .patch<
        Resource<PatientTask>
      >(`${this.api}/patients/${patientId}/tasks/${taskId}/complete`, {})
      .pipe(map(unwrap));
  }
  createAppointment(
    patientId: number | string,
    payload: Record<string, unknown>,
  ): Observable<Appointment> {
    return this.http
      .post<Resource<Appointment>>(`${this.api}/patients/${patientId}/appointments`, payload)
      .pipe(map(unwrap));
  }
  createIntervention(
    patientId: number | string,
    payload: Record<string, unknown>,
  ): Observable<Intervention> {
    return this.http
      .post<Resource<Intervention>>(`${this.api}/patients/${patientId}/interventions`, payload)
      .pipe(map(unwrap));
  }
  inviteToPortal(patientId: number | string): Observable<Invite> {
    return this.http
      .post<Resource<Invite>>(`${this.api}/patients/${patientId}/portal-invite`, {})
      .pipe(map(unwrap));
  }
}
