import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { Invite, Resource, User } from '../../../core/models/dentio.models';
import { unwrap, unwrapCollection } from '../../../core/utils/http-resource';

@Injectable({ providedIn: 'root' })
export class TeamService {
  private http = inject(HttpClient);
  private api = environment.apiBaseUrl;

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
