export interface Contact {
  id: string;
  organization_id: string;
  email: string;
  name?: string;
  phone?: string;
  company?: string;
  contact_metadata?: Record<string, any>;
  unsubscribed: boolean;
  unsubscribed_at?: string;
  deleted: boolean;
  deleted_at?: string;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface ContactList {
  id: string;
  organization_id: string;
  name: string;
  description?: string;
  created_by: string;
  created_at: string;
  updated_at: string;
  contact_count?: number;
}

export interface ContactCreate {
  email: string;
  name?: string;
  phone?: string;
  company?: string;
  metadata?: Record<string, any>;
}

export interface ContactUpdate {
  name?: string;
  phone?: string;
  company?: string;
  metadata?: Record<string, any>;
}

export interface ContactListCreate {
  name: string;
  description?: string;
}

export interface ContactListUpdate {
  name?: string;
  description?: string;
}

export interface BulkContactCreate {
  contacts: ContactCreate[];
  list_id?: string;
}

export interface BulkContactResponse {
  created: number;
  updated: number;
  errors: string[];
}

export interface ContactStats {
  total_contacts: number;
  active_contacts: number;
  unsubscribed_contacts: number;
  total_lists: number;
}

export interface ContactListWithContacts extends ContactList {
  contacts: Contact[];
}
