import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { Resource, User } from '../../../core/models/dentio.models';
import { unwrapCollection } from '../../../core/utils/http-resource';

@Injectable({ providedIn: 'root' })
export class CompanyStaffService {
  private http = inject(HttpClient);
  private api = environment.apiBaseUrl;

  staff(): Observable<User[]> {
    return this.http
      .get<Resource<User[]> | User[]>(`${this.api}/company/staff`)
      .pipe(map(unwrapCollection));
  }
}
