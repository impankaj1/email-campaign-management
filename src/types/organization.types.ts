export interface Organization {
  id: string;
  name: string;
  slug: string;
  owner_id: string;
  plan: string;
  status: string;
  trial_ends_at?: string;
  settings?: Record<string, any>;
  org_metadata?: Record<string, any>;
  created_at: string;
  updated_at: string;
}

export interface OrganizationMember {
  id: string;
  organization_id: string;
  user_id: string;
  role: 'owner' | 'admin' | 'manager' | 'member' | 'viewer';
  permissions?: Record<string, any>;
  invited_by?: string;
  invited_at: string;
  joined_at?: string;
  status: 'invited' | 'active' | 'suspended';
  created_at: string;
  updated_at: string;
}
