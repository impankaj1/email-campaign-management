import React, { useState } from 'react';
import { Loader2 } from 'lucide-react';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '../ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Button } from '../ui/button';
import { Separator } from '../ui/separator';
import { DNSRecordDisplay } from './DNSRecordDisplay';
import { domainService } from '../../services/domain.service';
import type { Domain } from '../../types/domain.types';
import { toast } from 'sonner';

interface DomainVerificationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  domain: Domain;
  organizationId: string;
  onSuccess: () => void;
}

export const DomainVerificationDialog: React.FC<
  DomainVerificationDialogProps
> = ({ open, onOpenChange, domain, organizationId, onSuccess }) => {
  const [isVerifying, setIsVerifying] = useState(false);
  const [isVerifyingOperational, setIsVerifyingOperational] = useState(false);
  const [activeTab, setActiveTab] = useState<string>(
    domain.is_verified ? 'operational' : 'verification'
  );

  const handleVerifyDomain = async () => {
    try {
      setIsVerifying(true);
      const result = await domainService.verifyDomain(
        organizationId,
        domain.id
      );

      if (result.is_verified) {
        toast.success(result.message);
        setActiveTab('operational');
        onSuccess();
      } else {
        toast.error(result.message);
      }
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Failed to verify domain');
    } finally {
      setIsVerifying(false);
    }
  };

  const handleVerifyOperationalRecords = async () => {
    try {
      setIsVerifyingOperational(true);
      const result = await domainService.verifyOperationalRecords(
        organizationId,
        domain.id
      );

      if (result.status === 'success') {
        toast.success('All operational records verified successfully!');
        onSuccess();
      } else if (result.status === 'partial') {
        toast.warning(
          `Partial verification: ${result.verified.join(', ')} verified`
        );
        onSuccess();
      } else {
        toast.error('Operational records verification failed');
      }
    } catch (error: any) {
      toast.error(
        error.response?.data?.detail || 'Failed to verify operational records'
      );
    } finally {
      setIsVerifyingOperational(false);
    }
  };
  console.log('domain', domain);

  // Construct DNS records from domain fields
  const verificationRecord = {
    type: 'TXT' as const,
    name: `_domainverify.${domain.domain}`,
    value: domain.verification_token,
  };

  const dkimRecord = {
    type: 'TXT' as const,
    name: `${domain.dkim_selector}._domainkey.${domain.domain}`,
    value: domain.dkim_public_key,
  };

  const spfRecord = domain.spf_record
    ? {
        type: 'TXT' as const,
        name: domain.domain,
        value: domain.spf_record,
      }
    : null;

  const dmarcRecord = domain.dmarc_record
    ? {
        type: 'TXT' as const,
        name: `_dmarc.${domain.domain}`,
        value: domain.dmarc_record,
      }
    : null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='sm:max-w-[700px] max-h-[90vh] overflow-y-auto'>
        <DialogHeader>
          <DialogTitle>Domain Setup & Verification</DialogTitle>
          <DialogDescription>
            Configure DNS records and verify your domain: {domain.domain}
          </DialogDescription>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab} className='mt-4'>
          <TabsList className='grid w-full grid-cols-2'>
            <TabsTrigger value='verification'>
              Step 1: Domain Verification
            </TabsTrigger>
            <TabsTrigger value='operational' disabled={!domain.is_verified}>
              Step 2: Email Records
            </TabsTrigger>
          </TabsList>

          {/* Step 1: Domain Verification */}
          <TabsContent value='verification' className='space-y-4 mt-4'>
            <div className='space-y-2'>
              <h3 className='font-medium'>Verify Domain Ownership</h3>
              <p className='text-sm text-slate-500'>
                Add the following TXT record to your DNS settings to verify
                domain ownership.
              </p>
            </div>

            {verificationRecord && (
              <DNSRecordDisplay
                type='TXT'
                name={verificationRecord.name}
                value={verificationRecord.value}
                verified={domain.is_verified}
                purpose='Domain Verification'
              />
            )}

            <Separator />

            <div className='flex justify-between items-center'>
              <p className='text-sm text-slate-500'>
                {domain.is_verified
                  ? '✓ Domain verified successfully'
                  : 'Click verify after adding the DNS record'}
              </p>
              <Button
                onClick={handleVerifyDomain}
                disabled={isVerifying || domain.is_verified}
              >
                {isVerifying ? (
                  <>
                    <Loader2 className='mr-2 h-4 w-4 animate-spin' />
                    Verifying...
                  </>
                ) : domain.is_verified ? (
                  'Verified'
                ) : (
                  'Verify Domain'
                )}
              </Button>
            </div>
          </TabsContent>

          {/* Step 2: Operational Records */}
          <TabsContent value='operational' className='space-y-4 mt-4'>
            <div className='space-y-2'>
              <h3 className='font-medium'>Email Authentication Records</h3>
              <p className='text-sm text-slate-500'>
                Add these records to enable email sending with proper
                authentication.
              </p>
            </div>

            <div className='space-y-3'>
              {dkimRecord && (
                <DNSRecordDisplay
                  type='TXT'
                  name={dkimRecord.name}
                  value={dkimRecord.value}
                  verified={domain.dkim_verified}
                  purpose='DKIM (Email Signing)'
                />
              )}

              {spfRecord && (
                <DNSRecordDisplay
                  type='TXT'
                  name={spfRecord.name}
                  value={spfRecord.value}
                  verified={domain.spf_verified}
                  purpose='SPF (Sender Policy)'
                />
              )}

              {dmarcRecord && (
                <DNSRecordDisplay
                  type='TXT'
                  name={dmarcRecord.name}
                  value={dmarcRecord.value}
                  verified={domain.dmarc_verified}
                  purpose='DMARC (Email Policy)'
                />
              )}
            </div>

            <Separator />

            <div className='flex justify-between items-center'>
              <p className='text-sm text-slate-500'>
                {domain.spf_verified &&
                domain.dkim_verified &&
                domain.dmarc_verified
                  ? '✓ All records verified'
                  : 'Click verify after adding all DNS records'}
              </p>
              <Button
                onClick={handleVerifyOperationalRecords}
                disabled={isVerifyingOperational}
              >
                {isVerifyingOperational ? (
                  <>
                    <Loader2 className='mr-2 h-4 w-4 animate-spin' />
                    Verifying...
                  </>
                ) : (
                  'Verify All Records'
                )}
              </Button>
            </div>

            {domain.operational_verification_status && (
              <div className='mt-4 p-3 bg-slate-100 dark:bg-slate-800 rounded-md text-sm'>
                <p className='font-medium mb-2'>Verification Status:</p>
                {domain.operational_verification_status.verified.length > 0 && (
                  <p className='text-green-600 dark:text-green-400'>
                    ✓ Verified:{' '}
                    {domain.operational_verification_status.verified.join(', ')}
                  </p>
                )}
                {domain.operational_verification_status.missing.length > 0 && (
                  <p className='text-orange-600 dark:text-orange-400'>
                    ⚠ Missing:{' '}
                    {domain.operational_verification_status.missing.join(', ')}
                  </p>
                )}
                {domain.operational_verification_status.incorrect.length >
                  0 && (
                  <p className='text-red-600 dark:text-red-400'>
                    ✗ Incorrect:{' '}
                    {domain.operational_verification_status.incorrect.join(
                      ', '
                    )}
                  </p>
                )}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
};
