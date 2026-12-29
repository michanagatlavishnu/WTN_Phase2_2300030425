import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Marks, MarksDetails, NotificationItem } from '../models/marks';

@Injectable({
  providedIn: 'root'
})
export class MarksService {

  private http = inject(HttpClient);
  private apiUrl = '/api/marks';

  getAllMarks(): Observable<Marks[]> {
    return this.http.get<Marks[]>(this.apiUrl);
  }

  getMarksById(id: number): Observable<Marks> {
    return this.http.get<Marks>(`${this.apiUrl}/${id}`);
  }

  getMarksByStudentId(studentId: number): Observable<Marks[]> {
    return this.http.get<Marks[]>(`${this.apiUrl}/student/${studentId}`);
  }

  getMarksByCourseId(courseId: number): Observable<Marks[]> {
    return this.http.get<Marks[]>(`${this.apiUrl}/course/${courseId}`);
  }

  getMarksDetails(id: number): Observable<MarksDetails> {
    return this.http.get<MarksDetails>(`${this.apiUrl}/details/${id}`);
  }

  getNotifications(): Observable<NotificationItem[]> {
    return this.http.get<NotificationItem[]>(`${this.apiUrl}/notifications`);
  }

  addMarks(marks: Marks): Observable<Marks> {
    return this.http.post<Marks>(this.apiUrl, marks);
  }

  updateMarks(id: number, marks: Marks): Observable<Marks> {
    return this.http.put<Marks>(`${this.apiUrl}/${id}`, marks);
  }

  deleteMarks(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
