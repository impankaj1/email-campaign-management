import { api } from '../lib/api';
import type { Organization } from '../types/organization.types';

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
};
