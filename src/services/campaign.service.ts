import { api } from '../lib/api';
import type {
  Campaign,
  CampaignDetail,
  CampaignCreate,
  CampaignUpdate,
  CampaignStats,
  CampaignSendDetail,
  CampaignStatus,
  SendStatus,
} from '../types/campaign.types';

export const campaignService = {
  // Get all campaigns
  async getCampaigns(
    organizationId: string,
    status?: CampaignStatus
  ): Promise<Campaign[]> {
    const params = status ? { status } : {};
    const response = await api.get<Campaign[]>(
      `/organizations/${organizationId}/campaigns`,
      { params }
    );
    return response.data;
  },

  // Get single campaign with details
  async getCampaign(
    organizationId: string,
    campaignId: string
  ): Promise<CampaignDetail> {
    const response = await api.get<CampaignDetail>(
      `/organizations/${organizationId}/campaigns/${campaignId}`
    );
    return response.data;
  },

  // Create campaign
  async createCampaign(
    organizationId: string,
    data: CampaignCreate
  ): Promise<CampaignDetail> {
    const response = await api.post<CampaignDetail>(
      `/organizations/${organizationId}/campaigns`,
      data
    );
    return response.data;
  },

  // Update campaign
  async updateCampaign(
    organizationId: string,
    campaignId: string,
    data: CampaignUpdate
  ): Promise<Campaign> {
    const response = await api.patch<Campaign>(
      `/organizations/${organizationId}/campaigns/${campaignId}`,
      data
    );
    return response.data;
  },

  // Delete campaign
  async deleteCampaign(
    organizationId: string,
    campaignId: string
  ): Promise<void> {
    await api.delete(
      `/organizations/${organizationId}/campaigns/${campaignId}`
    );
  },

  // Populate campaign sends
  async populateCampaign(
    organizationId: string,
    campaignId: string
  ): Promise<{ message: string }> {
    const response = await api.post<{ message: string }>(
      `/organizations/${organizationId}/campaigns/${campaignId}/populate`
    );
    return response.data;
  },

  // Update campaign status
  async updateCampaignStatus(
    organizationId: string,
    campaignId: string,
    status: CampaignStatus
  ): Promise<{ message: string; campaign: Campaign }> {
    const response = await api.post<{ message: string; campaign: Campaign }>(
      `/organizations/${organizationId}/campaigns/${campaignId}/status`,
      null,
      { params: { status } }
    );
    return response.data;
  },

  // Get campaign statistics
  async getCampaignStats(
    organizationId: string,
    campaignId: string
  ): Promise<CampaignStats> {
    const response = await api.get<CampaignStats>(
      `/organizations/${organizationId}/campaigns/${campaignId}/stats`
    );
    return response.data;
  },

  // Get campaign sends
  async getCampaignSends(
    organizationId: string,
    campaignId: string,
    status?: SendStatus
  ): Promise<CampaignSendDetail[]> {
    const params = status ? { status } : {};
    const response = await api.get<CampaignSendDetail[]>(
      `/organizations/${organizationId}/campaigns/${campaignId}/sends`,
      { params }
    );
    return response.data;
  },

  // Get single campaign send
  async getCampaignSend(
    organizationId: string,
    campaignId: string,
    sendId: string
  ): Promise<CampaignSendDetail> {
    const response = await api.get<CampaignSendDetail>(
      `/organizations/${organizationId}/campaigns/${campaignId}/sends/${sendId}`
    );
    return response.data;
  },
};
