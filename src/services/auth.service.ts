import { api } from '../lib/api';
import type {
  LoginRequest,
  RegisterRequest,
  Token,
  UserResponse,
  AuthResponse,
} from '../types/auth.types';

export const authService = {
  async login(email: string, password: string): Promise<Token> {
    const response = await api.post<Token>('/auth/login', {
      email,
      password,
    } as LoginRequest);

    if (response.data.access_token) {
      this.setToken(response.data.access_token);
    }

    return response.data;
  },

  async register(
    email: string,
    password: string,
    fullName?: string,
    organizationName?: string
  ): Promise<AuthResponse> {
    const response = await api.post<AuthResponse>('/auth/register', {
      email,
      password,
      full_name: fullName,
      organization_name: organizationName,
    } as RegisterRequest);

    if (response.data.access_token) {
      this.setToken(response.data.access_token);
      this.setUser(response.data.user);
    }

    return response.data;
  },

  async getCurrentUser(): Promise<UserResponse> {
    const response = await api.get<UserResponse>('/auth/me');
    this.setUser(response.data);
    return response.data;
  },

  setToken(token: string): void {
    localStorage.setItem('access_token', token);
  },

  getToken(): string | null {
    return localStorage.getItem('access_token');
  },

  removeToken(): void {
    localStorage.removeItem('access_token');
  },

  setUser(user: UserResponse): void {
    localStorage.setItem('user', JSON.stringify(user));
  },

  getUser(): UserResponse | null {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  },

  removeUser(): void {
    localStorage.removeItem('user');
  },

  logout(): void {
    this.removeToken();
    this.removeUser();
  },
};
