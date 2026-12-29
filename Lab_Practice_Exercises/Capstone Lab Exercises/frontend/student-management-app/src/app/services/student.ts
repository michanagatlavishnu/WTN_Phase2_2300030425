import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { Student, StudentProfileData, StudentProfileUpdate } from '../models/student';

@Injectable({
  providedIn: 'root'
})
export class StudentService {
  private http = inject(HttpClient);
  private apiUrl = '/api/students';

  // Shared reactive student photo & display name for Profile, Dashboard, and Top Header
  readonly myPhotoUrl = signal<string | null>(null);
  readonly myDisplayName = signal<string | null>(null);

  getAllStudents(): Observable<Student[]> {
    return this.http.get<Student[]>(this.apiUrl);
  }

  getStudentById(id: number): Observable<Student> {
    return this.http.get<Student>(`${this.apiUrl}/${id}`);
  }

  getMyProfile(): Observable<StudentProfileData> {
    return this.http.get<StudentProfileData>(`${this.apiUrl}/me`).pipe(
      tap(profile => {
        this.myDisplayName.set(profile.studentName);
      })
    );
  }

  updateMyProfile(payload: StudentProfileUpdate): Observable<StudentProfileData> {
    return this.http.patch<StudentProfileData>(`${this.apiUrl}/me`, payload).pipe(
      tap(profile => {
        this.myDisplayName.set(profile.studentName);
      })
    );
  }

  uploadMyPhoto(file: File): Observable<StudentProfileData> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post<StudentProfileData>(`${this.apiUrl}/me/photo`, formData);
  }

  getMyPhotoBlob(): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/me/photo`, { responseType: 'blob' });
  }

  getStudentPhotoBlob(studentId: number): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/${studentId}/photo`, { responseType: 'blob' });
  }

  deleteMyPhoto(): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/me/photo`).pipe(
      tap(() => this.clearPhotoState())
    );
  }

  refreshMyPhoto(): void {
    this.getMyPhotoBlob().subscribe({
      next: blob => {
        const nextUrl = URL.createObjectURL(blob);
        this.replacePhotoUrl(nextUrl);
      },
      error: () => {
        this.clearPhotoState();
      }
    });
  }

  clearProfileCache(): void {
    this.myDisplayName.set(null);
    this.clearPhotoState();
  }

  registerStudent(student: Student): Observable<Student> {
    return this.http.post<Student>(this.apiUrl, student);
  }

  updateStudent(id: number, student: Student): Observable<Student> {
    return this.http.put<Student>(`${this.apiUrl}/${id}`, student);
  }

  deleteStudent(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  private replacePhotoUrl(nextUrl: string): void {
    const previous = this.myPhotoUrl();
    this.myPhotoUrl.set(nextUrl);
    if (previous) {
      URL.revokeObjectURL(previous);
    }
  }

  private clearPhotoState(): void {
    const previous = this.myPhotoUrl();
    this.myPhotoUrl.set(null);
    if (previous) {
      URL.revokeObjectURL(previous);
    }
  }
}
