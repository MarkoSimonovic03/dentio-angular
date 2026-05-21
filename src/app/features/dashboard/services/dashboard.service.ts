import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { CompanyDashboardSummary, Resource } from '../../../core/models/dentio.models';
import { unwrap } from '../../../core/utils/http-resource';

@Injectable({ providedIn: 'root' })
export class DashboardService {
  private http = inject(HttpClient);
  private api = environment.apiBaseUrl;

  dashboard(): Observable<CompanyDashboardSummary> {
    return this.http
      .get<Resource<CompanyDashboardSummary> | CompanyDashboardSummary>(`${this.api}/dashboard`)
      .pipe(map(unwrap));
  }
}
