import React from 'react';
import { useNavigate } from 'react-router-dom';
import { MoreVertical, Trash2, Mail, Calendar } from 'lucide-react';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../ui/card';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { useConfirmDialog } from '../ui/confirm-dialog';
import type { Campaign } from '../../types/campaign.types';
import { getCampaignStatusInfo } from '../../types/campaign.types';
import { campaignService } from '../../services/campaign.service';
import { toast } from 'sonner';

interface CampaignCardProps {
  campaign: Campaign;
  organizationId: string;
  onDelete: () => void;
}

export const CampaignCard: React.FC<CampaignCardProps> = ({
  campaign,
  organizationId,
  onDelete,
}) => {
  const navigate = useNavigate();
  const [isDeleting, setIsDeleting] = React.useState(false);
  const { confirm, ConfirmDialog } = useConfirmDialog();

  const statusInfo = getCampaignStatusInfo(campaign.status);

  const handleDelete = async () => {
    try {
      setIsDeleting(true);
      await campaignService.deleteCampaign(organizationId, campaign.id);
      toast.success('Campaign deleted successfully');
      onDelete();
    } catch (error: any) {
      const message =
        error.response?.data?.detail || 'Failed to delete campaign';
      toast.error(message);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleDeleteClick = () => {
    confirm({
      title: 'Delete Campaign',
      description: `Are you sure you want to delete "${campaign.name}"? This action cannot be undone.`,
      confirmText: 'Delete',
      variant: 'destructive',
      onConfirm: handleDelete,
    });
  };

  const handleViewDetails = () => {
    navigate(`/campaigns/${campaign.id}`);
  };

  return (
    <>
      <ConfirmDialog />
      <Card
        className='hover:shadow-lg transition-shadow cursor-pointer'
        onClick={handleViewDetails}
      >
        <CardHeader className='flex flex-row items-start justify-between space-y-0'>
          <div className='flex-1'>
            <div className='flex items-center gap-2 mb-2'>
              <CardTitle className='text-lg'>{campaign.name}</CardTitle>
              <Badge variant={statusInfo.variant}>{statusInfo.label}</Badge>
            </div>
            <CardDescription className='line-clamp-1'>
              {campaign.subject}
            </CardDescription>
          </div>
          <div onClick={(e) => e.stopPropagation()}>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant='ghost' size='sm' className='h-8 w-8 p-0'>
                  <MoreVertical className='h-4 w-4' />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align='end'>
                <DropdownMenuItem onClick={handleViewDetails}>
                  <Mail className='mr-2 h-4 w-4' />
                  View Details
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={handleDeleteClick}
                  disabled={isDeleting}
                >
                  <Trash2 className='mr-2 h-4 w-4' />
                  {isDeleting ? 'Deleting...' : 'Delete'}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </CardHeader>
        <CardContent className=' flex flex-col justify-end  h-full'>
          <div className='flex  items-end justify-between text-sm'>
            <div className='flex flex-col gap-4 text-slate-600 dark:text-slate-400'>
              <div className='flex  items-center gap-1'>
                <Calendar className='h-4 w-4' />
                <span>
                  {new Date(campaign.created_at).toLocaleDateString()}
                </span>
              </div>
              {campaign.from_email && (
                <div className='flex items-center  gap-1'>
                  <Mail className='h-4 w-4' />
                  <span className='truncate max-w-[150px]'>
                    {campaign.from_email}
                  </span>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </>
  );
};
