import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { CompanyDashboardSummary, Invite, Resource, User } from '../models/dentio.models';
import { unwrap, unwrapCollection } from '../utils/http-resource';

@Injectable({ providedIn: 'root' })
export class CompanyService {
  private http = inject(HttpClient);
  private api = environment.apiBaseUrl;

  dashboard(): Observable<CompanyDashboardSummary> {
    return this.http
      .get<Resource<CompanyDashboardSummary> | CompanyDashboardSummary>(`${this.api}/dashboard`)
      .pipe(map(unwrap));
  }
  staff(): Observable<User[]> {
    return this.http
      .get<Resource<User[]> | User[]>(`${this.api}/company/staff`)
      .pipe(map(unwrapCollection));
  }
  team(): Observable<User[]> {
    return this.http
      .get<Resource<User[]> | User[]>(`${this.api}/company/team`)
      .pipe(map(unwrapCollection));
  }
  invites(): Observable<Invite[]> {
    return this.http
      .get<Resource<Invite[]> | Invite[]>(`${this.api}/company/invites`)
      .pipe(map(unwrapCollection));
  }
  invite(payload: { email: string; role: 'dentist' | 'nurse' }): Observable<Invite> {
    return this.http
      .post<Resource<Invite>>(`${this.api}/company/invites`, payload)
      .pipe(map(unwrap));
  }
}
