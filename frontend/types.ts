export enum Role {
  ADMIN = 'Admin',
  DONOR = 'Donor',
  RECIPIENT = 'Recipient',
}

export enum BloodGroup {
  A_POSITIVE = 'A+',
  A_NEGATIVE = 'A-',
  B_POSITIVE = 'B+',
  B_NEGATIVE = 'B-',
  AB_POSITIVE = 'AB+',
  AB_NEGATIVE = 'AB-',
  O_POSITIVE = 'O+',
  O_NEGATIVE = 'O-',
}

export enum MatchStatus {
  AWAITING_DONOR_APPROVAL = 'AWAITING_DONOR_APPROVAL',
  AWAITING_RECIPIENT_APPROVAL = 'AWAITING_RECIPIENT_APPROVAL',
  MUTUALLY_ACCEPTED = 'MUTUALLY_ACCEPTED',
  DONOR_DECLINED = 'DONOR_DECLINED',
  RECIPIENT_DECLINED = 'RECIPIENT_DECLINED',
}


export interface User {
  _id: string; // Changed from id to _id for MongoDB
  name: string;
  email: string;
  password?: string;
  role: Role;
  city: string;
  phone: string;
  age: number;
  sex: 'Male' | 'Female' | 'Other';
  bloodGroup: BloodGroup;
  lastLogin: string;
  isBlocked: boolean;
  
  // Donor specific
  lastDonationDate?: Date | null;
  isAvailable?: boolean;

  // Recipient specific
  hospitalName?: string;
  hospitalAddress?: string;
}

export interface BloodGroupData {
  name: string;
  value: number;
}

export interface DonorsByCityData {
  city: string;
  donors: number;
}

export type BloodRequestStatus = 'Active - Searching' | 'Fulfilled' | 'Cancelled';

export interface Match {
  _id: string; // Changed from id to _id
  donorId: User | string; // Can be populated
  recipientId: User | string; // Can be populated
  status: MatchStatus;
  completedDate?: Date;
}

export interface Notification {
  _id: string; // Changed from id to _id
  userId: string;
  message: string;
  isRead: boolean;
  timestamp: Date;
}
