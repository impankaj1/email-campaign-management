import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Play, Pause, XCircle, Users } from 'lucide-react';

import { Button } from '../components/ui/button';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '../components/ui/card';
import { Badge } from '../components/ui/badge';
// import { CampaignStatsCards } from '../components/campaigns/CampaignStatsCards';
import { CampaignSendsTable } from '../components/campaigns/CampaignSendsTable';
import { campaignService } from '../services/campaign.service';
import type {
  CampaignDetail,
  // CampaignStats,
  CampaignSendDetail,
} from '../types/campaign.types';
import { getCampaignStatusInfo } from '../types/campaign.types';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'sonner';

export const CampaignDetailPage: React.FC = () => {
  const { campaignId } = useParams<{ campaignId: string }>();
  const navigate = useNavigate();
  const { organizationId } = useAuth();

  const [campaign, setCampaign] = useState<CampaignDetail | null>(null);
  // const [stats, setStats] = useState<CampaignStats | null>(null);
  const [sends, setSends] = useState<CampaignSendDetail[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (organizationId && campaignId) {
      fetchCampaignData();
    }
  }, [organizationId, campaignId]);

  const fetchCampaignData = async () => {
    if (!organizationId || !campaignId) return;

    try {
      setIsLoading(true);
      const [campaignData, sendsData] = await Promise.all([
        campaignService.getCampaign(organizationId, campaignId),
        // campaignService.getCampaignStats(organizationId, campaignId),
        campaignService.getCampaignSends(organizationId, campaignId),
      ]);

      setCampaign(campaignData);
      // setStats(statsData);
      setSends(sendsData);
    } catch (error: any) {
      const message = error.response?.data?.detail || 'Failed to load campaign';
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  const handlePopulate = async () => {
    if (!organizationId || !campaignId) return;

    try {
      await campaignService.populateCampaign(organizationId, campaignId);
      toast.success('Campaign populated successfully');
      fetchCampaignData();
    } catch (error: any) {
      const message =
        error.response?.data?.detail || 'Failed to populate campaign';
      toast.error(message);
    }
  };

  const handleUpdateStatus = async (newStatus: string) => {
    if (!organizationId || !campaignId) return;

    try {
      await campaignService.updateCampaignStatus(
        organizationId,
        campaignId,
        newStatus as any
      );
      toast.success(`Campaign ${newStatus}`);
      fetchCampaignData();
    } catch (error: any) {
      const message = error.response?.data?.detail || 'Failed to update status';
      toast.error(message);
    }
  };

  if (isLoading) {
    return (
      <div className='flex items-center justify-center py-12'>
        <div className='text-center'>
          <div className='inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-current border-r-transparent'></div>
          <p className='mt-4 text-slate-600 dark:text-slate-400'>
            Loading campaign...
          </p>
        </div>
      </div>
    );
  }

  if (!campaign) {
    return null;
  }

  const statusInfo = getCampaignStatusInfo(campaign.status);

  return (
    <div>
      {/* Header */}
      <div className='flex items-center justify-between mb-8'>
        <div className='flex items-center gap-4'>
          <Button
            variant='ghost'
            size='sm'
            onClick={() => navigate('/campaigns')}
          >
            <ArrowLeft className='h-4 w-4 mr-2' />
            Back to Campaigns
          </Button>
          <div>
            <div className='flex items-center gap-2 mb-1'>
              <h1 className='text-3xl font-bold text-slate-900 dark:text-white'>
                {campaign.name}
              </h1>
              <Badge variant={statusInfo.variant}>{statusInfo.label}</Badge>
            </div>
            <p className='text-slate-600 dark:text-slate-400'>
              {campaign.subject}
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className='flex gap-2'>
          {campaign.status === 'draft' && (
            <>
              <Button variant='outline' onClick={handlePopulate}>
                <Users className='h-4 w-4 mr-2' />
                Populate Sends
              </Button>
              <Button onClick={() => handleUpdateStatus('running')}>
                <Play className='h-4 w-4 mr-2' />
                Start Campaign
              </Button>
            </>
          )}

          {campaign.status === 'running' && (
            <Button
              variant='outline'
              onClick={() => handleUpdateStatus('paused')}
            >
              <Pause className='h-4 w-4 mr-2' />
              Pause
            </Button>
          )}

          {campaign.status === 'paused' && (
            <Button onClick={() => handleUpdateStatus('running')}>
              <Play className='h-4 w-4 mr-2' />
              Resume
            </Button>
          )}

          {(campaign.status === 'draft' || campaign.status === 'scheduled') && (
            <Button
              variant='destructive'
              onClick={() => handleUpdateStatus('cancelled')}
            >
              <XCircle className='h-4 w-4 mr-2' />
              Cancel
            </Button>
          )}
        </div>
      </div>

      {/* Campaign Info */}
      <div className='grid gap-6 md:grid-cols-2 mb-8'>
        <Card>
          <CardHeader>
            <CardTitle>Campaign Details</CardTitle>
          </CardHeader>
          <CardContent className='space-y-2'>
            <div>
              <span className='text-sm text-slate-500'>From:</span>
              <p className='font-medium'>
                {campaign.from_name || 'Not set'}{' '}
                {campaign.from_email && `<${campaign.from_email}>`}
              </p>
            </div>
            <div>
              <span className='text-sm text-slate-500'>Reply-To:</span>
              <p className='font-medium'>{campaign.reply_to || 'Not set'}</p>
            </div>
            <div>
              <span className='text-sm text-slate-500'>Created:</span>
              <p className='font-medium'>
                {new Date(campaign.created_at).toLocaleString()}
              </p>
            </div>
            {campaign.scheduled_at && (
              <div>
                <span className='text-sm text-slate-500'>Scheduled:</span>
                <p className='font-medium'>
                  {new Date(campaign.scheduled_at).toLocaleString()}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recipients</CardTitle>
          </CardHeader>
          <CardContent className='space-y-2'>
            <div>
              <span className='text-sm text-slate-500'>Total Recipients:</span>
              <p className='text-2xl font-bold'>{campaign.total_recipients}</p>
            </div>
            <div>
              <span className='text-sm text-slate-500'>Lists:</span>
              <div className='flex flex-wrap gap-2 mt-1'>
                {campaign.lists.map((list) => (
                  <Badge key={list.id} variant='outline'>
                    {list.name} ({list.contact_count})
                  </Badge>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Statistics */}
      {/* {stats && (
        <div className='mb-8'>
          <h2 className='text-xl font-semibold mb-4'>Campaign Statistics</h2>
          <CampaignStatsCards stats={stats} />
        </div>
      )} */}

      {/* Email Content */}
      <Card className='mb-8'>
        <CardHeader>
          <CardTitle>Email Content</CardTitle>
        </CardHeader>
        <CardContent>
          <div className='bg-slate-50 dark:bg-slate-800 p-4 rounded-lg'>
            <pre className='whitespace-pre-wrap text-sm'>
              {campaign.content}
            </pre>
          </div>
        </CardContent>
      </Card>

      {/* Campaign Sends */}
      <div>
        <h2 className='text-xl font-semibold mb-4'>Campaign Sends</h2>
        <CampaignSendsTable sends={sends} />
      </div>
    </div>
  );
};
