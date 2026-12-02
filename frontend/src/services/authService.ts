import { UserProfile } from '../models/skillzvilleModels.js';

const CURRENT_USER_STORAGE_KEY = 'skillzvilleCurrentUser';

export interface AuthResult {
  success: boolean;
  message: string;
  user?: UserProfile;
}

export class AuthService {
  private apiBaseUrl: string;

  constructor(apiBaseUrl = '/api') {
    this.apiBaseUrl = apiBaseUrl;
  }

  public async initializeUsers(): Promise<UserProfile[]> {
    const response = await fetch(`${this.apiBaseUrl}/users`);
    if (!response.ok) {
      throw new Error('Failed to load users from REST API.');
    }
    return (await response.json()) as UserProfile[];
  }

  public async loginUser(email: string, password: string): Promise<AuthResult> {
    const response = await fetch(`${this.apiBaseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });

    if (!response.ok) {
      return {
        success: false,
        message: 'Invalid email or password. Try a demo account or register below.'
      };
    }

    const matchedUser = (await response.json()) as UserProfile;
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
    const response = await fetch(`${this.apiBaseUrl}/users`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fullName, email, password, bio })
    });

    if (!response.ok) {
      const errorBody = (await response.json().catch(() => ({}))) as { message?: string };
      return {
        success: false,
        message: errorBody.message || 'Unable to create account.'
      };
    }

    const createdUser = (await response.json()) as UserProfile;
    localStorage.setItem(CURRENT_USER_STORAGE_KEY, JSON.stringify(createdUser));

    return {
      success: true,
      message: `Account created! Welcome to Skillzville, ${createdUser.fullName}.`,
      user: createdUser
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