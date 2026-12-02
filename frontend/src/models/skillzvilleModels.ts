export const SKILL_CATEGORIES = [
  'Coding & Tech',
  'Design & Creative',
  'Music & Audio',
  'Languages',
  'Business & Marketing',
  'Lifestyle & Wellness',
  'Academics & Tutoring'
] as const;

export type SkillCategory = (typeof SKILL_CATEGORIES)[number];

export type ListingType = 'offer' | 'request';

export type SkillLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export type SkillStatus = 'available' | 'pending' | 'matched';

export interface UserProfile {
  userId: string;
  fullName: string;
  email: string;
  password: string;
  bio: string;
  joinedDate: string;
}

export interface SkillItem {
  skillId: string;
  ownerId: string;
  ownerName: string;
  ownerEmail: string;
  listingType: ListingType;
  title: string;
  skillName: string;
  category: SkillCategory;
  skillLevel: SkillLevel;
  estimatedHours: number;
  description: string;
  status: SkillStatus;
  createdDate: string;
}

export interface SkillzvilleSeedData {
  users: UserProfile[];
  skills: SkillItem[];
}