import { api } from '../lib/api';
import type {
  Organization,
  OrganizationMember,
  InviteMemberRequest,
  OrganizationUpdate,
} from '../types/organization.types';

export const organizationService = {
  async getMyOrganizations(): Promise<Organization[]> {
    const response = await api.get<Organization[]>('/organizations/');
    return response.data;
  },

  async getOrganization(organizationId: string): Promise<Organization> {
    const response = await api.get<Organization>(
      `/organizations/${organizationId}`
    );
    return response.data;
  },

  async updateOrganization(
    organizationId: string,
    data: OrganizationUpdate
  ): Promise<Organization> {
    const response = await api.patch<Organization>(
      `/organizations/${organizationId}`,
      data
    );
    return response.data;
  },

  async getOrganizationMembers(
    organizationId: string
  ): Promise<OrganizationMember[]> {
    const response = await api.get<OrganizationMember[]>(
      `/organizations/${organizationId}/members`
    );
    return response.data;
  },

  async inviteMember(
    organizationId: string,
    data: InviteMemberRequest
  ): Promise<OrganizationMember> {
    const response = await api.post<OrganizationMember>(
      `/organizations/${organizationId}/members`,
      data
    );
    return response.data;
  },
};
