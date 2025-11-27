import { api } from '../lib/api';
import type {
  Domain,
  DomainCreate,
  DomainUpdate,
  DomainVerificationResponse,
  DKIMKeysResponse,
} from '../types/domain.types';

export const domainService = {
  async getDomains(organizationId: string): Promise<Domain[]> {
    const response = await api.get<Domain[]>(
      `/organizations/${organizationId}/domains`
    );
    return response.data;
  },

  async getDomain(organizationId: string, domainId: string): Promise<Domain> {
    const response = await api.get<Domain>(
      `/organizations/${organizationId}/domains/${domainId}`
    );
    return response.data;
  },

  async createDomain(
    organizationId: string,
    data: DomainCreate
  ): Promise<Domain> {
    const response = await api.post<Domain>(
      `/organizations/${organizationId}/domains`,
      data
    );
    return response.data;
  },

  async updateDomain(
    organizationId: string,
    domainId: string,
    data: DomainUpdate
  ): Promise<Domain> {
    const response = await api.patch<Domain>(
      `/organizations/${organizationId}/domains/${domainId}`,
      data
    );
    return response.data;
  },

  async deleteDomain(organizationId: string, domainId: string): Promise<void> {
    await api.delete(`/organizations/${organizationId}/domains/${domainId}`);
  },

  async verifyDomain(
    organizationId: string,
    domainId: string
  ): Promise<DomainVerificationResponse> {
    const response = await api.post<DomainVerificationResponse>(
      `/organizations/${organizationId}/domains/${domainId}/verify`
    );
    return response.data;
  },

  async verifyOperationalRecords(
    organizationId: string,
    domainId: string
  ): Promise<any> {
    const response = await api.post(
      `/organizations/${organizationId}/domains/${domainId}/verify-operational`
    );
    return response.data;
  },

  async setPrimaryDomain(
    organizationId: string,
    domainId: string
  ): Promise<Domain> {
    const response = await api.post<Domain>(
      `/organizations/${organizationId}/domains/${domainId}/set-primary`
    );
    return response.data;
  },

  async regenerateDKIM(
    organizationId: string,
    domainId: string
  ): Promise<DKIMKeysResponse> {
    const response = await api.post<DKIMKeysResponse>(
      `/organizations/${organizationId}/domains/${domainId}/regenerate-dkim`
    );
    return response.data;
  },

  async getDNSRecords(organizationId: string, domainId: string): Promise<any> {
    const response = await api.get(
      `/organizations/${organizationId}/domains/${domainId}/dns-records`
    );
    return response.data;
  },
};
