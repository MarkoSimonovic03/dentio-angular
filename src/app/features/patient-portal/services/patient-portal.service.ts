import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { PatientPortal, Resource } from '../../../core/models/dentio.models';
import { unwrap } from '../../../core/utils/http-resource';

@Injectable({ providedIn: 'root' })
export class PatientPortalService {
  private http = inject(HttpClient);
  private api = environment.apiBaseUrl;

  me(): Observable<PatientPortal> {
    return this.http
      .get<Resource<PatientPortal>>(`${this.api}/patient-portal/me`)
      .pipe(map(unwrap));
  }
}
