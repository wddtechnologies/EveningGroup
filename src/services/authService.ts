import { SkillzvilleSeedData, UserProfile } from '../models/skillzvilleModels.js';

const USERS_STORAGE_KEY = 'skillzvilleUsers';
const CURRENT_USER_STORAGE_KEY = 'skillzvilleCurrentUser';

export interface AuthResult {
  success: boolean;
  message: string;
  user?: UserProfile;
}

export class AuthService {
  private seedFilePath: string;

  constructor(seedFilePath = './data/skillzvilleSeed.json') {
    this.seedFilePath = seedFilePath;
  }

  public async initializeUsers(): Promise<UserProfile[]> {
    const existingUsersJson = localStorage.getItem(USERS_STORAGE_KEY);
    if (existingUsersJson) {
      return JSON.parse(existingUsersJson) as UserProfile[];
    }

    const response = await fetch(this.seedFilePath);
    if (!response.ok) {
      throw new Error(`Failed to load seed users from ${this.seedFilePath}`);
    }

    const seedData = (await response.json()) as SkillzvilleSeedData;
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(seedData.users));
    return seedData.users;
  }

  public async loginUser(email: string, password: string): Promise<AuthResult> {
    const users = await this.initializeUsers();
    const normalizedEmail = email.trim().toLowerCase();

    const matchedUser = users.find(
      (user) => user.email.toLowerCase() === normalizedEmail && user.password === password
    );

    if (!matchedUser) {
      return {
        success: false,
        message: 'Invalid email or password. Try a demo account or register below.'
      };
    }

    localStorage.setItem(CURRENT_USER_STORAGE_KEY, JSON.stringify(matchedUser));
    return {
      success: true,
      message: `Welcome back, ${matchedUser.fullName}!`,
      user: matchedUser
    };
  }

  public async registerUser(
    fullName: string,
    email: string,
    password: string,
    bio = ''
  ): Promise<AuthResult> {
    const users = await this.initializeUsers();
    const normalizedEmail = email.trim().toLowerCase();

    const emailAlreadyExists = users.some(
      (user) => user.email.toLowerCase() === normalizedEmail
    );

    if (emailAlreadyExists) {
      return {
        success: false,
        message: 'An account with that email already exists.'
      };
    }

    const newUser: UserProfile = {
      userId: `user-${Date.now()}`,
      fullName: fullName.trim(),
      email: normalizedEmail,
      password,
      bio: bio.trim() || 'Ready to swap skills in Skillzville!',
      joinedDate: new Date().toISOString().split('T')[0]
    };

    const updatedUsers = [...users, newUser];
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(updatedUsers));
    localStorage.setItem(CURRENT_USER_STORAGE_KEY, JSON.stringify(newUser));

    return {
      success: true,
      message: `Account created! Welcome to Skillzville, ${newUser.fullName}.`,
      user: newUser
    };
  }

  public getCurrentUser(): UserProfile | null {
    const currentUserJson = localStorage.getItem(CURRENT_USER_STORAGE_KEY);
    return currentUserJson ? (JSON.parse(currentUserJson) as UserProfile) : null;
  }

  public logoutUser(): void {
    localStorage.removeItem(CURRENT_USER_STORAGE_KEY);
  }
}