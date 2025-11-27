import React, { useEffect, useState } from 'react';
import { Plus, Search, Mail } from 'lucide-react';

import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Card, CardContent } from '../components/ui/card';
import { CampaignCard } from '../components/campaigns/CampaignCard';
import { CreateCampaignDialog } from '../components/campaigns/CreateCampaignDialog';
import { campaignService } from '../services/campaign.service';
import type { Campaign, CampaignStatus } from '../types/campaign.types';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'sonner';

type FilterTab = 'all' | CampaignStatus;

export const CampaignsPage: React.FC = () => {
  const { organizationId } = useAuth();
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [filteredCampaigns, setFilteredCampaigns] = useState<Campaign[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<FilterTab>('all');
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);

  const fetchCampaigns = async () => {
    if (!organizationId) return;

    try {
      setIsLoading(true);
      const data = await campaignService.getCampaigns(organizationId);
      setCampaigns(data);
      setFilteredCampaigns(data);
    } catch (error: any) {
      const message =
        error.response?.data?.detail || 'Failed to load campaigns';
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (organizationId) {
      fetchCampaigns();
    }
  }, [organizationId]);

  useEffect(() => {
    let filtered = campaigns;

    // Apply status filter
    if (activeFilter !== 'all') {
      filtered = filtered.filter(
        (campaign) => campaign.status === activeFilter
      );
    }

    // Apply search filter
    if (searchQuery) {
      filtered = filtered.filter(
        (campaign) =>
          campaign.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          campaign.subject.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    setFilteredCampaigns(filtered);
  }, [searchQuery, activeFilter, campaigns]);

  const filterTabs: { value: FilterTab; label: string }[] = [
    { value: 'all', label: 'All' },
    { value: 'draft', label: 'Draft' },
    { value: 'scheduled', label: 'Scheduled' },
    { value: 'running', label: 'Running' },
    { value: 'completed', label: 'Completed' },
  ];

  return (
    <div>
      <div className='flex items-center justify-between mb-8'>
        <div>
          <h1 className='text-3xl font-bold text-slate-900 dark:text-white mb-2'>
            Campaigns
          </h1>
          <p className='text-slate-600 dark:text-slate-400'>
            Create and manage your email campaigns
          </p>
        </div>
        <Button
          disabled={!organizationId}
          onClick={() => setIsCreateDialogOpen(true)}
        >
          <Plus className='mr-2 h-4 w-4' />
          Create Campaign
        </Button>
      </div>

      {/* Filter Tabs */}
      <div className='flex items-center gap-2 mb-6 overflow-x-auto'>
        {filterTabs.map((tab) => (
          <Button
            key={tab.value}
            variant={activeFilter === tab.value ? 'default' : 'outline'}
            size='sm'
            onClick={() => setActiveFilter(tab.value)}
          >
            {tab.label}
          </Button>
        ))}
      </div>

      {/* Search Bar */}
      <div className='mb-6'>
        <div className='relative max-w-md'>
          <Search className='absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400' />
          <Input
            placeholder='Search campaigns...'
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className='pl-10'
          />
        </div>
      </div>

      {/* Campaigns Grid */}
      {isLoading ? (
        <div className='flex items-center justify-center py-12'>
          <div className='text-center'>
            <div className='inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-current border-r-transparent'></div>
            <p className='mt-4 text-slate-600 dark:text-slate-400'>
              Loading campaigns...
            </p>
          </div>
        </div>
      ) : filteredCampaigns.length === 0 ? (
        <Card>
          <CardContent className='flex flex-col items-center justify-center py-12'>
            <Mail className='h-12 w-12 text-slate-400 mb-4' />
            <h3 className='text-lg font-semibold text-slate-900 dark:text-white mb-2'>
              {searchQuery || activeFilter !== 'all'
                ? 'No campaigns found'
                : 'No campaigns yet'}
            </h3>
            <p className='text-slate-600 dark:text-slate-400 mb-4'>
              {searchQuery || activeFilter !== 'all'
                ? 'Try adjusting your filters or search term'
                : 'Create your first email campaign to get started'}
            </p>
            {!searchQuery && activeFilter === 'all' && (
              <Button
                disabled={!organizationId}
                onClick={() => setIsCreateDialogOpen(true)}
              >
                <Plus className='mr-2 h-4 w-4' />
                Create Campaign
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className='grid gap-6 md:grid-cols-2 lg:grid-cols-3'>
          {filteredCampaigns.map((campaign) => (
            <CampaignCard
              key={campaign.id}
              campaign={campaign}
              organizationId={organizationId || ''}
              onDelete={fetchCampaigns}
            />
          ))}
        </div>
      )}

      <CreateCampaignDialog
        open={isCreateDialogOpen}
        onOpenChange={setIsCreateDialogOpen}
        organizationId={organizationId || ''}
        onSuccess={fetchCampaigns}
      />
    </div>
  );
};
