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
  AWAITING_CONFIRMATION = 'AWAITING_CONFIRMATION', // New status after mutual acceptance
  DONATION_COMPLETED = 'DONATION_COMPLETED',     // New status after recipient confirms
  DONATION_CANCELLED = 'DONATION_CANCELLED',     // New status if recipient cancels
  DONOR_DECLINED = 'DONOR_DECLINED',
  RECIPIENT_DECLINED = 'RECIPIENT_DECLINED',
}

export interface User {
  _id: string;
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
  lastDonationDate?: Date | null;
  isAvailable?: boolean;
  hospitalName?: string;
  hospitalAddress?: string;
  isRequestActive?: boolean; // For Recipients
}

export interface BloodGroupData {
  name: string;
  value: number;
}

export interface DonorsByCityData {
  city: string;
  donors: number;
}

export interface Match {
  _id: string;
  donorId: User | string;
  recipientId: User | string;
  status: MatchStatus;
  completedDate?: Date;
}

export interface Notification {
  _id: string;
  userId: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}