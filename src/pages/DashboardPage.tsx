import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../components/ui/card';
import { Mail, Users, ListFilter, UserCheck, UserX } from 'lucide-react';
import { contactsService } from '../services/contacts.service';
import type { ContactStats } from '../types/contacts.types';

export const DashboardPage: React.FC = () => {
  const { user, organizationId } = useAuth();
  const [stats, setStats] = useState<ContactStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      if (!organizationId) return;

      try {
        setIsLoading(true);
        const data = await contactsService.getContactStats(organizationId);
        setStats(data);
      } catch (error) {
        console.error('Failed to fetch stats:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchStats();
  }, [organizationId]);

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

      {/* Stats Grid */}
      <div className='grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-8'>
        <Card>
          <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
            <CardTitle className='text-sm font-medium'>
              Total Contacts
            </CardTitle>
            <Users className='h-4 w-4 text-slate-600 dark:text-slate-400' />
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold'>
              {isLoading ? '...' : stats?.total_contacts || 0}
            </div>
            <p className='text-xs text-slate-600 dark:text-slate-400'>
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
              {isLoading ? '...' : stats?.active_contacts || 0}
            </div>
            <p className='text-xs text-slate-600 dark:text-slate-400'>
              Subscribed and ready to receive emails
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
            <CardTitle className='text-sm font-medium'>Unsubscribed</CardTitle>
            <UserX className='h-4 w-4 text-red-600 dark:text-red-400' />
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold text-red-600 dark:text-red-400'>
              {isLoading ? '...' : stats?.unsubscribed_contacts || 0}
            </div>
            <p className='text-xs text-slate-600 dark:text-slate-400'>
              Opted out of email communications
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
            <CardTitle className='text-sm font-medium'>Contact Lists</CardTitle>
            <ListFilter className='h-4 w-4 text-slate-600 dark:text-slate-400' />
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold'>
              {isLoading ? '...' : stats?.total_lists || 0}
            </div>
            <p className='text-xs text-slate-600 dark:text-slate-400'>
              Organized contact segments
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Additional Info Cards */}
      <div className='grid gap-6 md:grid-cols-2'>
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
            <CardTitle>Quick Stats</CardTitle>
            <CardDescription>Platform overview</CardDescription>
          </CardHeader>
          <CardContent className='space-y-4'>
            <div className='flex items-center justify-between'>
              <div className='flex items-center gap-2'>
                <Mail className='h-4 w-4 text-slate-600 dark:text-slate-400' />
                <span className='text-sm text-slate-600 dark:text-slate-400'>
                  Total Campaigns
                </span>
              </div>
              <span className='text-lg font-semibold text-slate-900 dark:text-white'>
                0
              </span>
            </div>
            <div className='flex items-center justify-between'>
              <div className='flex items-center gap-2'>
                <Users className='h-4 w-4 text-slate-600 dark:text-slate-400' />
                <span className='text-sm text-slate-600 dark:text-slate-400'>
                  Engagement Rate
                </span>
              </div>
              <span className='text-lg font-semibold text-slate-900 dark:text-white'>
                N/A
              </span>
            </div>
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
                  : stats && stats.total_lists > 0
                  ? Math.round(stats.total_contacts / stats.total_lists)
                  : 0}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
