export type Role = 'ADMIN' | 'FACULTY' | 'STUDENT';
export type AccountStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'INACTIVE';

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
  mustChangePassword?: boolean;
}

export interface StudentSelfRegisterRequest {
  fullName: string;
  email: string;
  department: string;
  username: string;
  password: string;
  confirmPassword: string;
}

export interface RegistrationSubmittedResponse {
  requestId: number;
  username: string;
  status: AccountStatus;
  message: string;
}

export interface AdmissionRequest {
  userId: number;
  username: string;
  fullName: string;
  email: string;
  department: string;
  status: AccountStatus;
  studentId: number | null;
  createdAt?: string;
  reviewedAt?: string;
  reviewedBy?: string;
  rejectionReason?: string;
}

export interface AdmissionSummary {
  pendingCount: number;
  approvedCount: number;
  rejectedCount: number;
  totalCount: number;
}

export interface ProvisionStudentAccountRequest {
  studentId: number;
  username: string;
  password: string;
  confirmPassword: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
  confirmNewPassword: string;
}

export interface FacultyProfile {
  userId: number;
  facultyId: string | null;
  username: string;
  fullName: string | null;
  email: string | null;
  mobileNumber: string | null;
  department: string | null;
  designation: string | null;
  status: 'ACTIVE' | 'INACTIVE';
  mustChangePassword: boolean;
  createdAt?: string;
}

export interface CreateFacultyRequest {
  fullName: string;
  email: string;
  mobileNumber?: string | null;
  department: string;
  designation: string;
  username: string;
  temporaryPassword: string;
}

export interface UpdateFacultyRequest {
  fullName: string;
  email: string;
  mobileNumber?: string | null;
  department: string;
  designation: string;
}

export interface FacultySelfUpdateRequest {
  fullName: string;
  mobileNumber?: string | null;
}
