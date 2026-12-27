export type Role = 'ADMIN' | 'FACULTY' | 'STUDENT';

export interface LoginRequest {
  username: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  tokenType: string;
  username: string;
  role: Role;
  studentId: number | null;
}