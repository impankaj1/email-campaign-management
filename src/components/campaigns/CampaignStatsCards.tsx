import React from 'react';
import {
  Mail,
  Eye,
  MousePointerClick,
  AlertTriangle,
  CheckCircle,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import type { CampaignStats } from '../../types/campaign.types';

interface CampaignStatsCardsProps {
  stats: CampaignStats;
}

export const CampaignStatsCards: React.FC<CampaignStatsCardsProps> = ({
  stats,
}) => {
  const deliveryRate =
    stats.total_sends > 0
      ? ((stats.delivered / stats.total_sends) * 100).toFixed(1)
      : '0.0';

  return (
    <div className='grid gap-4 md:grid-cols-2 lg:grid-cols-4'>
      {/* Total Sends */}
      <Card>
        <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
          <CardTitle className='text-sm font-medium'>Total Sends</CardTitle>
          <Mail className='h-4 w-4 text-slate-500' />
        </CardHeader>
        <CardContent>
          <div className='text-2xl font-bold'>{stats.total_sends}</div>
          <div className='text-xs text-slate-500 mt-1'>
            {stats.pending} pending • {stats.queued} queued
          </div>
        </CardContent>
      </Card>

      {/* Delivered */}
      <Card>
        <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
          <CardTitle className='text-sm font-medium'>Delivered</CardTitle>
          <CheckCircle className='h-4 w-4 text-green-600' />
        </CardHeader>
        <CardContent>
          <div className='text-2xl font-bold'>{stats.delivered}</div>
          <div className='text-xs text-slate-500 mt-1'>
            {deliveryRate}% delivery rate
          </div>
          <div className='w-full bg-slate-200 rounded-full h-2 mt-2'>
            <div
              className='bg-green-600 h-2 rounded-full'
              style={{ width: `${deliveryRate}%` }}
            ></div>
          </div>
        </CardContent>
      </Card>

      {/* Opened */}
      <Card>
        <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
          <CardTitle className='text-sm font-medium'>Opened</CardTitle>
          <Eye className='h-4 w-4 text-blue-600' />
        </CardHeader>
        <CardContent>
          <div className='text-2xl font-bold'>{stats.opened}</div>
          <div className='text-xs text-slate-500 mt-1'>
            {stats.open_rate}% open rate
          </div>
          <div className='w-full bg-slate-200 rounded-full h-2 mt-2'>
            <div
              className='bg-blue-600 h-2 rounded-full'
              style={{ width: `${stats.open_rate}%` }}
            ></div>
          </div>
        </CardContent>
      </Card>

      {/* Clicked */}
      <Card>
        <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
          <CardTitle className='text-sm font-medium'>Clicked</CardTitle>
          <MousePointerClick className='h-4 w-4 text-purple-600' />
        </CardHeader>
        <CardContent>
          <div className='text-2xl font-bold'>{stats.clicked}</div>
          <div className='text-xs text-slate-500 mt-1'>
            {stats.click_rate}% click rate
          </div>
          <div className='w-full bg-slate-200 rounded-full h-2 mt-2'>
            <div
              className='bg-purple-600 h-2 rounded-full'
              style={{ width: `${stats.click_rate}%` }}
            ></div>
          </div>
        </CardContent>
      </Card>

      {/* Failed/Bounced */}
      {stats.failed_temp + stats.failed_perm + stats.bounced > 0 && (
        <Card className='md:col-span-2 lg:col-span-4'>
          <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
            <CardTitle className='text-sm font-medium'>Issues</CardTitle>
            <AlertTriangle className='h-4 w-4 text-orange-600' />
          </CardHeader>
          <CardContent>
            <div className='flex gap-6'>
              <div>
                <div className='text-lg font-semibold'>{stats.failed_temp}</div>
                <div className='text-xs text-slate-500'>Temp Failures</div>
              </div>
              <div>
                <div className='text-lg font-semibold'>{stats.failed_perm}</div>
                <div className='text-xs text-slate-500'>Perm Failures</div>
              </div>
              <div>
                <div className='text-lg font-semibold'>{stats.bounced}</div>
                <div className='text-xs text-slate-500'>Bounced</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
