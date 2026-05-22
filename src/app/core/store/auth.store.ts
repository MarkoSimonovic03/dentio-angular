import { computed, inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, map, Observable, of, tap } from 'rxjs';
import { LoginResponse, Role, User } from '../models/dentio.models';
import { AuthService } from '../../features/auth/services/auth.service';

const TOKEN_KEY = 'dentio_api_token';
const USER_KEY = 'dentio_user';

@Injectable({ providedIn: 'root' })
export class AuthStore {
  private auth = inject(AuthService);
  private router = inject(Router);

  token = signal<string | null>(localStorage.getItem(TOKEN_KEY));
  user = signal<User | null>(this.readUser());
  isLoggedIn = computed(() => !!this.token());
  role = computed<Role | null>(() => this.user()?.role ?? null);
  isPlatformAdmin = computed(() => this.role() === 'platform_admin');
  isCompanyUser = computed(() => ['company_admin', 'dentist', 'nurse'].includes(this.role() ?? ''));
  isPatient = computed(() => this.role() === 'patient');

  restoreFromStorage(): void {
    this.token.set(localStorage.getItem(TOKEN_KEY));
    this.user.set(this.readUser());
  }

  login(email: string, password: string): Observable<LoginResponse> {
    return this.auth.login({ email, password }).pipe(
      tap((res) => this.setSession(res)),
      tap((res) => this.router.navigateByUrl(this.homeUrlForRole(res.user.role))),
    );
  }

  ensureUser(): Observable<User | null> {
    if (!this.token()) return of(null);
    if (this.user()) return of(this.user());
    return this.auth.me().pipe(
      tap((user) => this.user.set(user)),
      catchError(() => {
        this.clearSession();
        return of(null);
      }),
    );
  }

  logout(): void {
    this.auth
      .logout()
      .pipe(catchError(() => of(null)))
      .subscribe(() => {
        this.clearSession();
        this.router.navigateByUrl('/login');
      });
  }

  hasRole(roles: Role[]): boolean {
    const role = this.role();
    return !!role && roles.includes(role);
  }

  homeUrlForRole(role: Role | null): string {
    if (role === 'platform_admin') return '/admin/dashboard';
    if (role === 'patient') return '/patient-portal';
    return '/dashboard';
  }

  setSession(res: LoginResponse): void {
    localStorage.setItem(TOKEN_KEY, res.token);
    localStorage.setItem(USER_KEY, JSON.stringify(res.user));
    this.token.set(res.token);
    this.user.set(res.user);
  }

  clearSession(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    this.token.set(null);
    this.user.set(null);
  }

  private readUser(): User | null {
    const raw = localStorage.getItem(USER_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as User;
    } catch {
      return null;
    }
  }
}
