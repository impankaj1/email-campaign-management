import React from 'react';
import { Eye, MousePointerClick, AlertTriangle } from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../ui/table';
import { Badge } from '../ui/badge';
import type { CampaignSendDetail } from '../../types/campaign.types';
import { getSendStatusInfo } from '../../types/campaign.types';

interface CampaignSendsTableProps {
  sends: CampaignSendDetail[];
}

export const CampaignSendsTable: React.FC<CampaignSendsTableProps> = ({
  sends,
}) => {
  const formatDate = (dateString?: string) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleString();
  };

  return (
    <div className='border rounded-lg overflow-hidden'>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Contact</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Scheduled</TableHead>
            <TableHead>Sent</TableHead>
            <TableHead>Delivered</TableHead>
            <TableHead className='text-center'>Opened</TableHead>
            <TableHead className='text-center'>Clicked</TableHead>
            <TableHead>Error</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {sends.length === 0 ? (
            <TableRow>
              <TableCell
                colSpan={8}
                className='text-center py-8 text-slate-500'
              >
                No sends found
              </TableCell>
            </TableRow>
          ) : (
            sends.map((send) => {
              const statusInfo = getSendStatusInfo(send.status);
              return (
                <TableRow key={send.id}>
                  <TableCell>
                    <div>
                      <div className='font-medium'>{send.contact.email}</div>
                      {send.contact.name && (
                        <div className='text-sm text-slate-500'>
                          {send.contact.name}
                        </div>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={statusInfo.variant}>
                      {statusInfo.label}
                    </Badge>
                  </TableCell>
                  <TableCell className='text-sm'>
                    {formatDate(send.scheduled_for)}
                  </TableCell>
                  <TableCell className='text-sm'>
                    {formatDate(send.sent_at)}
                  </TableCell>
                  <TableCell className='text-sm'>
                    {formatDate(send.delivered_at)}
                  </TableCell>
                  <TableCell className='text-center'>
                    {send.opened_at ? (
                      <Eye className='h-4 w-4 text-blue-600 mx-auto' />
                    ) : (
                      <span className='text-slate-400'>-</span>
                    )}
                  </TableCell>
                  <TableCell className='text-center'>
                    {send.clicked_at ? (
                      <MousePointerClick className='h-4 w-4 text-purple-600 mx-auto' />
                    ) : (
                      <span className='text-slate-400'>-</span>
                    )}
                  </TableCell>
                  <TableCell>
                    {send.error_message ? (
                      <div className='flex items-center gap-1 text-sm text-red-600'>
                        <AlertTriangle className='h-4 w-4' />
                        <span
                          className='truncate max-w-[200px]'
                          title={send.error_message}
                        >
                          {send.error_message}
                        </span>
                      </div>
                    ) : (
                      <span className='text-slate-400'>-</span>
                    )}
                  </TableCell>
                </TableRow>
              );
            })
          )}
        </TableBody>
      </Table>
    </div>
  );
};
