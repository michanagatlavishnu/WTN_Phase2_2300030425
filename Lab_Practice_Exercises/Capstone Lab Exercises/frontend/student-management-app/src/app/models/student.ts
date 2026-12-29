export interface Student {
  studentId?: number;
  studentName: string;
  email: string;
  department: string;
}

export interface StudentProfileData {
  studentId: number;
  studentName: string;
  email: string;
  department: string;
  mobileNumber?: string | null;
  dateOfBirth?: string | null;
  city?: string | null;
  address?: string | null;
  aboutMe?: string | null;
  hasProfilePhoto: boolean;
  profilePhotoUpdatedAt?: string | null;
}

export interface StudentProfileUpdate {
  studentName: string;
  mobileNumber?: string | null;
  dateOfBirth?: string | null;
  city?: string | null;
  address?: string | null;
  aboutMe?: string | null;
}
