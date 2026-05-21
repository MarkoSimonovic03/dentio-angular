import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import {
  Company,
  Invite,
  PlatformDashboardResponse,
  Resource,
} from '../../../core/models/dentio.models';
import { unwrap } from '../../../core/utils/http-resource';

@Injectable({ providedIn: 'root' })
export class PlatformAdminService {
  private http = inject(HttpClient);
  private api = environment.apiBaseUrl;

  dashboard(search = ''): Observable<PlatformDashboardResponse> {
    return this.http.get<PlatformDashboardResponse>(`${this.api}/admin/dashboard`, {
      params: search ? { search } : {},
    });
  }
  company(id: number | string): Observable<Company> {
    return this.http.get<Resource<Company>>(`${this.api}/admin/companies/${id}`).pipe(map(unwrap));
  }
  inviteOwner(email: string): Observable<Invite> {
    return this.http
      .post<Resource<Invite>>(`${this.api}/admin/invites/company-owner`, { email })
      .pipe(map(unwrap));
  }
}
