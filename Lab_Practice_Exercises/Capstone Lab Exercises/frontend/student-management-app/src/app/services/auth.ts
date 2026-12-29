import { Injectable, inject, signal } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';

import {
  AdmissionRequest,
  AdmissionSummary,
  AuthResponse,
  ChangePasswordRequest,
  CreateFacultyRequest,
  FacultyProfile,
  FacultySelfUpdateRequest,
  LoginRequest,
  ProvisionStudentAccountRequest,
  RegistrationSubmittedResponse,
  Role,
  StudentSelfRegisterRequest,
  UpdateFacultyRequest
} from '../models/auth';
import { StudentService } from './student';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  private studentService = inject(StudentService);

  private apiUrl = '/api/auth';
  private currentUser = signal<AuthResponse | null>(null);

  readonly user = this.currentUser.asReadonly();
  readonly myFacultyName = signal<string | null>(null);

  login(credentials: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/login`, credentials).pipe(
      tap(response => {
        this.currentUser.set(response);
      })
    );
  }

  registerStudentSelf(payload: StudentSelfRegisterRequest): Observable<RegistrationSubmittedResponse> {
    return this.http.post<RegistrationSubmittedResponse>(`${this.apiUrl}/register-student`, payload);
  }

  getAdmissionRequests(status?: string, search?: string): Observable<AdmissionRequest[]> {
    let params = new HttpParams();
    if (status && status !== 'ALL') params = params.set('status', status);
    if (search && search.trim()) params = params.set('search', search.trim());
    return this.http.get<AdmissionRequest[]>(`${this.apiUrl}/admission-requests`, { params });
  }

  getAdmissionSummary(): Observable<AdmissionSummary> {
    return this.http.get<AdmissionSummary>(`${this.apiUrl}/admission-requests/summary`);
  }

  approveRegistration(userId: number): Observable<AdmissionRequest> {
    return this.http.post<AdmissionRequest>(`${this.apiUrl}/admission-requests/${userId}/approve`, {});
  }

  rejectRegistration(userId: number, reason: string): Observable<AdmissionRequest> {
    return this.http.post<AdmissionRequest>(
      `${this.apiUrl}/admission-requests/${userId}/reject`,
      { reason: reason.trim() }
    );
  }

  provisionStudentAccount(payload: ProvisionStudentAccountRequest): Observable<AdmissionRequest> {
    return this.http.post<AdmissionRequest>(`${this.apiUrl}/student-accounts`, payload);
  }

  getActiveLinkedStudentIds(): Observable<number[]> {
    return this.http.get<number[]>(`${this.apiUrl}/student-accounts/student-ids`);
  }

  changePassword(payload: ChangePasswordRequest): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.apiUrl}/change-password`, payload);
  }

  // Faculty Management (ADMIN)
  getAllFaculty(department?: string, status?: string, search?: string): Observable<FacultyProfile[]> {
    let params = new HttpParams();
    if (department && department !== 'ALL') params = params.set('department', department);
    if (status && status !== 'ALL') params = params.set('status', status);
    if (search && search.trim()) params = params.set('search', search.trim());
    return this.http.get<FacultyProfile[]>(`${this.apiUrl}/faculty`, { params });
  }

  getFacultyById(userId: number): Observable<FacultyProfile> {
    return this.http.get<FacultyProfile>(`${this.apiUrl}/faculty/${userId}`);
  }

  createFaculty(payload: CreateFacultyRequest): Observable<FacultyProfile> {
    return this.http.post<FacultyProfile>(`${this.apiUrl}/faculty`, payload);
  }

  updateFaculty(userId: number, payload: UpdateFacultyRequest): Observable<FacultyProfile> {
    return this.http.put<FacultyProfile>(`${this.apiUrl}/faculty/${userId}`, payload);
  }

  setFacultyStatus(userId: number, active: boolean): Observable<FacultyProfile> {
    return this.http.patch<FacultyProfile>(`${this.apiUrl}/faculty/${userId}/status`, { active });
  }

  // Faculty Self-Profile (FACULTY)
  getMyFacultyProfile(): Observable<FacultyProfile> {
    return this.http.get<FacultyProfile>(`${this.apiUrl}/faculty/me`).pipe(
      tap(p => this.myFacultyName.set(p.fullName || null))
    );
  }

  updateMyFacultyProfile(payload: FacultySelfUpdateRequest): Observable<FacultyProfile> {
    return this.http.patch<FacultyProfile>(`${this.apiUrl}/faculty/me`, payload).pipe(
      tap(p => this.myFacultyName.set(p.fullName || null))
    );
  }

  mustChangePassword(): boolean {
    return Boolean(this.currentUser()?.mustChangePassword);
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
    this.studentService.clearProfileCache();
    this.myFacultyName.set(null);
    this.currentUser.set(null);
    this.router.navigate(['/login']);
  }
}
