import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { Invite, LoginResponse, Resource, User } from '../../../core/models/dentio.models';
import { unwrap } from '../../../core/utils/http-resource';

export interface AcceptInviteResponse {
  message: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private api = environment.apiBaseUrl;

  login(payload: { email: string; password: string }): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.api}/auth/login`, payload);
  }

  me(): Observable<User> {
    return this.http.get<Resource<User> | User>(`${this.api}/auth/me`).pipe(map(unwrap));
  }

  logout(): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.api}/auth/logout`, {});
  }

  invite(token: string): Observable<Invite> {
    return this.http.get<Resource<Invite>>(`${this.api}/invites/${token}`).pipe(map(unwrap));
  }

  acceptInvite(token: string, payload: Record<string, unknown>): Observable<AcceptInviteResponse> {
    return this.http.post<AcceptInviteResponse>(`${this.api}/invites/${token}/accept`, payload);
  }
}
