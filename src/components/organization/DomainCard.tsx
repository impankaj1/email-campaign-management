import React, { useState } from 'react';
import {
  CheckCircle,
  XCircle,
  MoreVertical,
  Shield,
  Trash2,
  RefreshCw,
  Settings,
} from 'lucide-react';

import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu';
import { DomainVerificationDialog } from './DomainVerificationDialog';
import type { Domain } from '../../types/domain.types';

interface DomainCardProps {
  domain: Domain;
  organizationId: string;
  onSetPrimary: (domainId: string) => void;
  onRegenerateDKIM: (domainId: string) => void;
  onDelete: (domainId: string) => void;
  onRefresh: () => void;
}

export const DomainCard: React.FC<DomainCardProps> = ({
  domain,
  organizationId,
  onSetPrimary,
  onRegenerateDKIM,
  onDelete,
  onRefresh,
}) => {
  const [showVerificationDialog, setShowVerificationDialog] = useState(false);

  const allOperationalVerified =
    domain.spf_verified && domain.dkim_verified && domain.dmarc_verified;

  return (
    <>
      <Card>
        <CardHeader>
          <div className='flex items-start justify-between'>
            <div className='flex-1'>
              <div className='flex items-center gap-2 flex-wrap'>
                <CardTitle className='text-lg'>{domain.domain}</CardTitle>
                {domain.is_primary && (
                  <Badge variant='default'>
                    <Shield className='h-3 w-3 mr-1' />
                    Primary
                  </Badge>
                )}
              </div>

              {/* Verification Status Badges */}
              <div className='flex items-center gap-2 mt-2 flex-wrap'>
                <Badge
                  variant={domain.is_verified ? 'default' : 'destructive'}
                  className='gap-1'
                >
                  {domain.is_verified ? (
                    <>
                      <CheckCircle className='h-3 w-3' />
                      Domain
                    </>
                  ) : (
                    <>
                      <XCircle className='h-3 w-3' />
                      Domain
                    </>
                  )}
                </Badge>

                {domain.is_verified && (
                  <>
                    <Badge
                      variant={domain.spf_verified ? 'default' : 'outline'}
                      className='gap-1'
                    >
                      {domain.spf_verified ? (
                        <CheckCircle className='h-3 w-3' />
                      ) : (
                        <XCircle className='h-3 w-3' />
                      )}
                      SPF
                    </Badge>

                    <Badge
                      variant={domain.dkim_verified ? 'default' : 'outline'}
                      className='gap-1'
                    >
                      {domain.dkim_verified ? (
                        <CheckCircle className='h-3 w-3' />
                      ) : (
                        <XCircle className='h-3 w-3' />
                      )}
                      DKIM
                    </Badge>

                    <Badge
                      variant={domain.dmarc_verified ? 'default' : 'outline'}
                      className='gap-1'
                    >
                      {domain.dmarc_verified ? (
                        <CheckCircle className='h-3 w-3' />
                      ) : (
                        <XCircle className='h-3 w-3' />
                      )}
                      DMARC
                    </Badge>
                  </>
                )}
              </div>

              <p className='text-sm text-slate-500 mt-2'>
                Added {new Date(domain.created_at).toLocaleDateString()}
              </p>
            </div>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant='ghost' size='sm'>
                  <MoreVertical className='h-4 w-4' />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align='end'>
                {domain.is_verified && !domain.is_primary && (
                  <DropdownMenuItem onClick={() => onSetPrimary(domain.id)}>
                    <Shield className='h-4 w-4 mr-2' />
                    Set as Primary
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem onClick={() => onRegenerateDKIM(domain.id)}>
                  <RefreshCw className='h-4 w-4 mr-2' />
                  Regenerate DKIM
                </DropdownMenuItem>
                <DropdownMenuItem
                  className='text-red-600'
                  onClick={() => onDelete(domain.id)}
                >
                  <Trash2 className='h-4 w-4 mr-2' />
                  Delete Domain
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </CardHeader>

        <CardContent>
          {!domain.is_verified ? (
            <Button
              onClick={() => setShowVerificationDialog(true)}
              className='w-full'
            >
              <Settings className='h-4 w-4 mr-2' />
              Setup & Verify Domain
            </Button>
          ) : !allOperationalVerified ? (
            <Button
              onClick={() => setShowVerificationDialog(true)}
              variant='outline'
              className='w-full'
            >
              <Settings className='h-4 w-4 mr-2' />
              Verify Email Records
            </Button>
          ) : (
            <div className='text-center py-2'>
              <p className='text-sm text-green-600 dark:text-green-400'>
                ✓ All records verified and ready to send emails
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      <DomainVerificationDialog
        open={showVerificationDialog}
        onOpenChange={setShowVerificationDialog}
        domain={domain}
        organizationId={organizationId}
        onSuccess={onRefresh}
      />
    </>
  );
};
