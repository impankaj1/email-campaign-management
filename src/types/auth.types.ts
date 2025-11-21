export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  full_name?: string;
  organization_name?: string;
}

export interface Token {
  access_token: string;
  token_type: string;
}

export interface UserResponse {
  id: string;
  email: string;
  full_name?: string;
  is_active: boolean;
  created_at: string;
  organization_id?: string;
}

export interface OrganizationResponse {
  id: string | null;
  name: string | null;
  slug: string | null;
}

export interface AuthResponse {
  user: UserResponse;
  organization: OrganizationResponse;
  access_token: string;
  token_type: string;
}
