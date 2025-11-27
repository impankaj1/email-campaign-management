import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../components/ui/card';
import {
  Mail,
  Users,
  ListFilter,
  UserCheck,
  UserX,
  Send,
  TrendingUp,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import { contactsService } from '../services/contacts.service';
import { campaignService } from '../services/campaign.service';
import type { ContactStats } from '../types/contacts.types';
import type { Campaign } from '../types/campaign.types';

export const DashboardPage: React.FC = () => {
  const { user, organizationId } = useAuth();
  const [contactStats, setContactStats] = useState<ContactStats | null>(null);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      if (!organizationId) return;

      try {
        setIsLoading(true);
        const [contactData, campaignData] = await Promise.all([
          contactsService.getContactStats(organizationId),
          campaignService.getCampaigns(organizationId),
        ]);
        setContactStats(contactData);
        setCampaigns(campaignData);
      } catch (error) {
        console.error('Failed to fetch dashboard data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [organizationId]);

  // Calculate campaign stats
  const totalCampaigns = campaigns.length;
  const draftCampaigns = campaigns.filter((c) => c.status === 'draft').length;
  const scheduledCampaigns = campaigns.filter(
    (c) => c.status === 'scheduled'
  ).length;
  const runningCampaigns = campaigns.filter(
    (c) => c.status === 'running'
  ).length;
  const completedCampaigns = campaigns.filter(
    (c) => c.status === 'completed'
  ).length;

  return (
    <div>
      <div className='mb-8'>
        <h1 className='text-3xl font-bold text-slate-900 dark:text-white mb-2'>
          Welcome back{user?.full_name ? `, ${user.full_name}` : ''}!
        </h1>
        <p className='text-slate-600 dark:text-slate-400'>
          Here's an overview of your email campaign platform.
        </p>
      </div>

      {/* Contact Stats Grid */}
      <div className='mb-6'>
        <h2 className='text-lg font-semibold text-slate-900 dark:text-white mb-4'>
          Contact Overview
        </h2>
        <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-4'>
          <Card>
            <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
              <CardTitle className='text-sm font-medium'>
                Total Contacts
              </CardTitle>
              <Users className='h-4 w-4 text-slate-600 dark:text-slate-400' />
            </CardHeader>
            <CardContent>
              <div className='text-2xl font-bold'>
                {isLoading ? '...' : contactStats?.total_contacts || 0}
              </div>
              <p className='text-xs text-slate-600 dark:text-slate-400 mt-1'>
                All contacts in your database
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
              <CardTitle className='text-sm font-medium'>
                Active Contacts
              </CardTitle>
              <UserCheck className='h-4 w-4 text-green-600 dark:text-green-400' />
            </CardHeader>
            <CardContent>
              <div className='text-2xl font-bold text-green-600 dark:text-green-400'>
                {isLoading ? '...' : contactStats?.active_contacts || 0}
              </div>
              <p className='text-xs text-slate-600 dark:text-slate-400 mt-1'>
                Ready to receive emails
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
              <CardTitle className='text-sm font-medium'>
                Unsubscribed
              </CardTitle>
              <UserX className='h-4 w-4 text-red-600 dark:text-red-400' />
            </CardHeader>
            <CardContent>
              <div className='text-2xl font-bold text-red-600 dark:text-red-400'>
                {isLoading ? '...' : contactStats?.unsubscribed_contacts || 0}
              </div>
              <p className='text-xs text-slate-600 dark:text-slate-400 mt-1'>
                Opted out of emails
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
              <CardTitle className='text-sm font-medium'>
                Contact Lists
              </CardTitle>
              <ListFilter className='h-4 w-4 text-slate-600 dark:text-slate-400' />
            </CardHeader>
            <CardContent>
              <div className='text-2xl font-bold'>
                {isLoading ? '...' : contactStats?.total_lists || 0}
              </div>
              <p className='text-xs text-slate-600 dark:text-slate-400 mt-1'>
                Organized segments
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Campaign Stats Grid */}
      <div className='mb-6'>
        <h2 className='text-lg font-semibold text-slate-900 dark:text-white mb-4'>
          Campaign Overview
        </h2>
        <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-4'>
          <Card>
            <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
              <CardTitle className='text-sm font-medium'>
                Total Campaigns
              </CardTitle>
              <Mail className='h-4 w-4 text-slate-600 dark:text-slate-400' />
            </CardHeader>
            <CardContent>
              <div className='text-2xl font-bold'>
                {isLoading ? '...' : totalCampaigns}
              </div>
              <p className='text-xs text-slate-600 dark:text-slate-400 mt-1'>
                All campaigns created
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
              <CardTitle className='text-sm font-medium'>Running</CardTitle>
              <Send className='h-4 w-4 text-blue-600 dark:text-blue-400' />
            </CardHeader>
            <CardContent>
              <div className='text-2xl font-bold text-blue-600 dark:text-blue-400'>
                {isLoading ? '...' : runningCampaigns}
              </div>
              <p className='text-xs text-slate-600 dark:text-slate-400 mt-1'>
                Currently sending
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
              <CardTitle className='text-sm font-medium'>Scheduled</CardTitle>
              <Clock className='h-4 w-4 text-purple-600 dark:text-purple-400' />
            </CardHeader>
            <CardContent>
              <div className='text-2xl font-bold text-purple-600 dark:text-purple-400'>
                {isLoading ? '...' : scheduledCampaigns}
              </div>
              <p className='text-xs text-slate-600 dark:text-slate-400 mt-1'>
                Queued to send
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
              <CardTitle className='text-sm font-medium'>Completed</CardTitle>
              <CheckCircle2 className='h-4 w-4 text-green-600 dark:text-green-400' />
            </CardHeader>
            <CardContent>
              <div className='text-2xl font-bold text-green-600 dark:text-green-400'>
                {isLoading ? '...' : completedCampaigns}
              </div>
              <p className='text-xs text-slate-600 dark:text-slate-400 mt-1'>
                Successfully sent
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Additional Info Cards */}
      <div className='grid gap-6 md:grid-cols-2 lg:grid-cols-3'>
        <Card>
          <CardHeader>
            <CardTitle>Account Information</CardTitle>
            <CardDescription>Your profile details</CardDescription>
          </CardHeader>
          <CardContent className='space-y-4'>
            <div>
              <p className='text-sm font-medium text-slate-600 dark:text-slate-400'>
                Email
              </p>
              <p className='text-base text-slate-900 dark:text-white'>
                {user?.email}
              </p>
            </div>
            {user?.full_name && (
              <div>
                <p className='text-sm font-medium text-slate-600 dark:text-slate-400'>
                  Full Name
                </p>
                <p className='text-base text-slate-900 dark:text-white'>
                  {user.full_name}
                </p>
              </div>
            )}
            <div>
              <p className='text-sm font-medium text-slate-600 dark:text-slate-400'>
                Member Since
              </p>
              <p className='text-base text-slate-900 dark:text-white'>
                {user?.created_at
                  ? new Date(user.created_at).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })
                  : 'N/A'}
              </p>
            </div>
            <div>
              <p className='text-sm font-medium text-slate-600 dark:text-slate-400'>
                Account Status
              </p>
              <p className='text-base text-slate-900 dark:text-white'>
                {user?.is_active ? (
                  <span className='inline-flex items-center gap-1 text-green-600 dark:text-green-400'>
                    <UserCheck className='h-4 w-4' />
                    Active
                  </span>
                ) : (
                  <span className='inline-flex items-center gap-1 text-red-600 dark:text-red-400'>
                    <UserX className='h-4 w-4' />
                    Inactive
                  </span>
                )}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Campaign Status</CardTitle>
            <CardDescription>Breakdown by status</CardDescription>
          </CardHeader>
          <CardContent className='space-y-3'>
            <div className='flex items-center justify-between'>
              <div className='flex items-center gap-2'>
                <div className='h-2 w-2 rounded-full bg-slate-400' />
                <span className='text-sm text-slate-600 dark:text-slate-400'>
                  Draft
                </span>
              </div>
              <span className='text-lg font-semibold text-slate-900 dark:text-white'>
                {isLoading ? '...' : draftCampaigns}
              </span>
            </div>
            <div className='flex items-center justify-between'>
              <div className='flex items-center gap-2'>
                <div className='h-2 w-2 rounded-full bg-purple-500' />
                <span className='text-sm text-slate-600 dark:text-slate-400'>
                  Scheduled
                </span>
              </div>
              <span className='text-lg font-semibold text-slate-900 dark:text-white'>
                {isLoading ? '...' : scheduledCampaigns}
              </span>
            </div>
            <div className='flex items-center justify-between'>
              <div className='flex items-center gap-2'>
                <div className='h-2 w-2 rounded-full bg-blue-500' />
                <span className='text-sm text-slate-600 dark:text-slate-400'>
                  Running
                </span>
              </div>
              <span className='text-lg font-semibold text-slate-900 dark:text-white'>
                {isLoading ? '...' : runningCampaigns}
              </span>
            </div>
            <div className='flex items-center justify-between'>
              <div className='flex items-center gap-2'>
                <div className='h-2 w-2 rounded-full bg-green-500' />
                <span className='text-sm text-slate-600 dark:text-slate-400'>
                  Completed
                </span>
              </div>
              <span className='text-lg font-semibold text-slate-900 dark:text-white'>
                {isLoading ? '...' : completedCampaigns}
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Quick Stats</CardTitle>
            <CardDescription>Platform metrics</CardDescription>
          </CardHeader>
          <CardContent className='space-y-3'>
            <div className='flex items-center justify-between'>
              <div className='flex items-center gap-2'>
                <ListFilter className='h-4 w-4 text-slate-600 dark:text-slate-400' />
                <span className='text-sm text-slate-600 dark:text-slate-400'>
                  Avg. List Size
                </span>
              </div>
              <span className='text-lg font-semibold text-slate-900 dark:text-white'>
                {isLoading
                  ? '...'
                  : contactStats && contactStats.total_lists > 0
                  ? Math.round(
                      contactStats.total_contacts / contactStats.total_lists
                    )
                  : 0}
              </span>
            </div>
            <div className='flex items-center justify-between'>
              <div className='flex items-center gap-2'>
                <TrendingUp className='h-4 w-4 text-slate-600 dark:text-slate-400' />
                <span className='text-sm text-slate-600 dark:text-slate-400'>
                  Active Rate
                </span>
              </div>
              <span className='text-lg font-semibold text-slate-900 dark:text-white'>
                {isLoading
                  ? '...'
                  : contactStats && contactStats.total_contacts > 0
                  ? Math.round(
                      (contactStats.active_contacts /
                        contactStats.total_contacts) *
                        100
                    ) + '%'
                  : '0%'}
              </span>
            </div>
            <div className='flex items-center justify-between'>
              <div className='flex items-center gap-2'>
                <Mail className='h-4 w-4 text-slate-600 dark:text-slate-400' />
                <span className='text-sm text-slate-600 dark:text-slate-400'>
                  Total Campaigns
                </span>
              </div>
              <span className='text-lg font-semibold text-slate-900 dark:text-white'>
                {isLoading ? '...' : totalCampaigns}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

