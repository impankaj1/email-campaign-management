// Campaign type definitions

// Campaign List Info
export interface CampaignListInfo {
  id: string;
  name: string;
  contact_count: number;
}

// Campaign Send Contact Info
export interface CampaignSendContact {
  id: string;
  email: string;
  name?: string;
  company?: string;
}

// Base Campaign
export interface Campaign {
  id: string;
  organization_id: string;
  name: string;
  subject: string;
  content: string;
  from_email?: string;
  from_name?: string;
  reply_to?: string;
  status: CampaignStatus;
  created_at: string;
  scheduled_at?: string;
  started_at?: string;
  completed_at?: string;
}

// Campaign with Details
export interface CampaignDetail extends Campaign {
  lists: CampaignListInfo[];
  total_recipients: number;
}

// Campaign Create Payload
export interface CampaignCreate {
  name: string;
  subject: string;
  content: string;
  from_email?: string;
  from_name?: string;
  reply_to?: string;
  list_ids: string[];
  scheduled_at?: string;
}

// Campaign Update Payload
export interface CampaignUpdate {
  name?: string;
  subject?: string;
  content?: string;
  status?: CampaignStatus;
}

// Campaign Statistics
export interface CampaignStats {
  campaign_id: string;
  total_sends: number;
  pending: number;
  queued: number;
  delivered: number;
  failed_temp: number;
  failed_perm: number;
  bounced: number;
  opened: number;
  clicked: number;
  open_rate: number;
  click_rate: number;
}

// Campaign Send
export interface CampaignSend {
  id: string;
  campaign_id: string;
  contact_id: string;
  status: SendStatus;
  scheduled_for: string;
  sent_at?: string;
  delivered_at?: string;
  opened_at?: string;
  clicked_at?: string;
  bounce_type?: string;
  error_message?: string;
  mx_host?: string;
  duration_ms?: number;
  attempt_number?: number;
  metadata?: Record<string, any>;
}

// Campaign Send with Contact Details
export interface CampaignSendDetail {
  id: string;
  campaign_id: string;
  contact: CampaignSendContact;
  status: SendStatus;
  scheduled_for: string;
  sent_at?: string;
  delivered_at?: string;
  opened_at?: string;
  clicked_at?: string;
  bounce_type?: string;
  error_message?: string;
  mx_host?: string;
  duration_ms?: number;
  attempt_number?: number;
  metadata?: Record<string, any>;
}

// Campaign Status Enum
export type CampaignStatus =
  | 'draft'
  | 'scheduled'
  | 'running'
  | 'paused'
  | 'completed'
  | 'cancelled';

// Send Status Enum
export type SendStatus =
  | 'pending'
  | 'queued'
  | 'delivered'
  | 'failed_temp'
  | 'failed_perm'
  | 'bounced';

// Status Display Info
export interface StatusInfo {
  label: string;
  color: string;
  variant: 'default' | 'secondary' | 'destructive' | 'outline';
}

// Helper function to get status display info
export const getCampaignStatusInfo = (status: CampaignStatus): StatusInfo => {
  const statusMap: Record<CampaignStatus, StatusInfo> = {
    draft: { label: 'Draft', color: 'gray', variant: 'secondary' },
    scheduled: { label: 'Scheduled', color: 'blue', variant: 'default' },
    running: { label: 'Running', color: 'yellow', variant: 'outline' },
    paused: { label: 'Paused', color: 'purple', variant: 'outline' },
    completed: { label: 'Completed', color: 'green', variant: 'default' },
    cancelled: { label: 'Cancelled', color: 'red', variant: 'destructive' },
  };
  return statusMap[status];
};

export const getSendStatusInfo = (status: SendStatus): StatusInfo => {
  const statusMap: Record<SendStatus, StatusInfo> = {
    pending: { label: 'Pending', color: 'gray', variant: 'secondary' },
    queued: { label: 'Queued', color: 'blue', variant: 'outline' },
    delivered: { label: 'Delivered', color: 'green', variant: 'default' },
    failed_temp: {
      label: 'Failed (Temp)',
      color: 'orange',
      variant: 'outline',
    },
    failed_perm: { label: 'Failed', color: 'red', variant: 'destructive' },
    bounced: { label: 'Bounced', color: 'red', variant: 'destructive' },
  };
  return statusMap[status];
};
