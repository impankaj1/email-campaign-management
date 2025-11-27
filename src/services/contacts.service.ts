import { api } from '../lib/api';
import type {
  Contact,
  ContactList,
  ContactCreate,
  ContactUpdate,
  ContactListCreate,
  ContactListUpdate,
  BulkContactCreate,
  BulkContactResponse,
  ContactStats,
} from '../types/contacts.types';

export const contactsService = {
  // ============================================================================
  // Contact Lists
  // ============================================================================

  async getLists(organizationId: string): Promise<ContactList[]> {
    const response = await api.get<ContactList[]>(
      `/organizations/${organizationId}/lists`
    );
    return response.data;
  },

  async getList(organizationId: string, listId: string): Promise<ContactList> {
    const response = await api.get<ContactList>(
      `/organizations/${organizationId}/lists/${listId}`
    );
    return response.data;
  },

  async createList(
    organizationId: string,
    data: ContactListCreate
  ): Promise<ContactList> {
    const response = await api.post<ContactList>(
      `/organizations/${organizationId}/lists`,
      data
    );
    return response.data;
  },

  async updateList(
    organizationId: string,
    listId: string,
    data: ContactListUpdate
  ): Promise<ContactList> {
    const response = await api.patch<ContactList>(
      `/organizations/${organizationId}/lists/${listId}`,
      data
    );
    return response.data;
  },

  async deleteList(organizationId: string, listId: string): Promise<void> {
    await api.delete(`/organizations/${organizationId}/lists/${listId}`);
  },

  async getListContacts(
    organizationId: string,
    listId: string
  ): Promise<Contact[]> {
    const response = await api.get<Contact[]>(
      `/organizations/${organizationId}/lists/${listId}/contacts`
    );
    return response.data;
  },

  // ============================================================================
  // Contacts
  // ============================================================================

  async getContacts(
    organizationId: string,
    params?: {
      skip?: number;
      limit?: number;
      unsubscribed_only?: boolean;
      include_deleted?: boolean;
    }
  ): Promise<Contact[]> {
    const response = await api.get<Contact[]>(
      `/organizations/${organizationId}/contacts`,
      { params }
    );
    return response.data;
  },

  async getContact(
    organizationId: string,
    contactId: string
  ): Promise<Contact> {
    const response = await api.get<Contact>(
      `/organizations/${organizationId}/contacts/${contactId}`
    );
    return response.data;
  },

  async createContact(
    organizationId: string,
    data: ContactCreate
  ): Promise<Contact> {
    const response = await api.post<Contact>(
      `/organizations/${organizationId}/contacts`,
      data
    );
    return response.data;
  },

  async updateContact(
    organizationId: string,
    contactId: string,
    data: ContactUpdate
  ): Promise<Contact> {
    const response = await api.patch<Contact>(
      `/organizations/${organizationId}/contacts/${contactId}`,
      data
    );
    return response.data;
  },

  async deleteContact(organizationId: string, contactId: string): Promise<void> {
    await api.delete(`/organizations/${organizationId}/contacts/${contactId}`);
  },

  async bulkCreateContacts(
    organizationId: string,
    data: BulkContactCreate
  ): Promise<BulkContactResponse> {
    const response = await api.post<BulkContactResponse>(
      `/organizations/${organizationId}/contacts/bulk`,
      data
    );
    return response.data;
  },

  async unsubscribeContact(
    organizationId: string,
    contactId: string
  ): Promise<Contact> {
    const response = await api.post<Contact>(
      `/organizations/${organizationId}/contacts/${contactId}/unsubscribe`
    );
    return response.data;
  },

  async resubscribeContact(
    organizationId: string,
    contactId: string
  ): Promise<Contact> {
    const response = await api.post<Contact>(
      `/organizations/${organizationId}/contacts/${contactId}/resubscribe`
    );
    return response.data;
  },

  // ============================================================================
  // List-Contact Operations
  // ============================================================================

  async addContactsToList(
    organizationId: string,
    listId: string,
    contactIds: string[]
  ): Promise<void> {
    await api.post(
      `/organizations/${organizationId}/lists/${listId}/contacts`,
      contactIds
    );
  },

  async removeContactFromList(
    organizationId: string,
    listId: string,
    contactId: string
  ): Promise<void> {
    await api.delete(
      `/organizations/${organizationId}/lists/${listId}/contacts/${contactId}`
    );
  },

  // ============================================================================
  // Statistics
  // ============================================================================

  async getContactStats(organizationId: string): Promise<ContactStats> {
    const response = await api.get<ContactStats>(
      `/organizations/${organizationId}/contacts/stats/summary`
    );
    return response.data;
  },
};
