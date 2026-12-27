import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap } from 'rxjs';

import {
  LoginRequest,
  AuthResponse,
  Role
} from '../models/auth';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private http = inject(HttpClient);
  private router = inject(Router);

private apiUrl = '/api/auth';

  private currentUser = signal<AuthResponse | null>(null);

  readonly user = this.currentUser.asReadonly();

  login(credentials: LoginRequest) {
    return this.http.post<AuthResponse>(
      `${this.apiUrl}/login`,
      credentials
    ).pipe(
      tap(response => {
        this.currentUser.set(response);
      })
    );
  }

  getToken(): string | null {
    return this.currentUser()?.token ?? null;
  }

  getRole(): Role | null {
    return this.currentUser()?.role ?? null;
  }

  getUsername(): string {
    return this.currentUser()?.username ?? '';
  }

  getStudentId(): number | null {
    return this.currentUser()?.studentId ?? null;
  }

  isAuthenticated(): boolean {
    return !!this.getToken();
  }

  hasRole(roles: Role[]): boolean {
    const role = this.getRole();
    return role !== null && roles.includes(role);
  }

  logout(): void {
    this.currentUser.set(null);
    this.router.navigate(['/login']);
  }
}