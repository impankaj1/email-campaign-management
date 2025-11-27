import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Loader2,
  CheckCircle,
  XCircle,
  RefreshCw,
} from 'lucide-react';
import { toast } from 'sonner';

import { Button } from '../components/ui/button';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '../components/ui/card';
import { Separator } from '../components/ui/separator';
import { Badge } from '../components/ui/badge';
import { DNSRecordDisplay } from '../components/organization/DNSRecordDisplay';
import { domainService } from '../services/domain.service';
import { useAuth } from '../contexts/AuthContext';
import type { Domain } from '../types/domain.types';

export const DomainDetailsPage: React.FC = () => {
  const { domainId } = useParams<{
    domainId: string;
  }>();
  const { organizationId } = useAuth();
  const navigate = useNavigate();

  const [domain, setDomain] = useState<Domain | null>(null);
  const [dnsRecords, setDnsRecords] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isVerifyingOperational, setIsVerifyingOperational] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      if (!organizationId || !domainId) {
        navigate('/organization');
        return;
      }

      try {
        setIsLoading(true);
        const [domainData, dnsData] = await Promise.all([
          domainService.getDomain(organizationId, domainId),
          domainService.getDNSRecords(organizationId, domainId),
        ]);
        setDomain(domainData);
        setDnsRecords(dnsData);
      } catch (error: any) {
        toast.error('Failed to load domain details');
        navigate('/organization');
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [organizationId, domainId, navigate]);

  const refetchData = async () => {
    if (!organizationId || !domainId) return;

    try {
      const [domainData, dnsData] = await Promise.all([
        domainService.getDomain(organizationId, domainId),
        domainService.getDNSRecords(organizationId, domainId),
      ]);
      setDomain(domainData);
      setDnsRecords(dnsData);
    } catch (error: any) {
      toast.error('Failed to refresh domain details');
    }
  };

  const handleVerifyDomain = async () => {
    if (!organizationId || !domainId || !domain) return;

    try {
      setIsVerifying(true);
      const result = await domainService.verifyDomain(organizationId, domainId);

      if (result.is_verified) {
        toast.success(result.message);
        await refetchData();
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
    if (!organizationId || !domainId) return;

    try {
      setIsVerifyingOperational(true);
      const result = await domainService.verifyOperationalRecords(
        organizationId,
        domainId
      );

      if (result.status === 'success') {
        toast.success('All operational records verified successfully!');
        await refetchData();
      } else if (result.status === 'partial') {
        toast.warning(
          `Partial verification: ${result.verified.join(', ')} verified`
        );
        await refetchData();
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

  if (isLoading) {
    return (
      <div className='flex items-center justify-center h-screen'>
        <Loader2 className='h-8 w-8 animate-spin' />
      </div>
    );
  }

  if (!domain) return null;

  return (
    <div className='container mx-auto py-8 max-w-5xl space-y-8'>
      {/* Header */}
      <div className='flex items-center gap-4'>
        <Button
          variant='ghost'
          size='sm'
          onClick={() => navigate('/organization')}
        >
          <ArrowLeft className='h-4 w-4 mr-2' />
          Back
        </Button>
        <div>
          <h1 className='text-3xl font-bold tracking-tight'>{domain.domain}</h1>
          <p className='text-muted-foreground'>
            Manage DNS records and verification status
          </p>
        </div>
        <div className='ml-auto'>
          <Button variant='outline' size='sm' onClick={refetchData}>
            <RefreshCw className='h-4 w-4 mr-2' />
            Refresh
          </Button>
        </div>
      </div>

      <div className='grid gap-8 md:grid-cols-1'>
        {/* Domain Verification Section */}
        <Card>
          <CardHeader>
            <div className='flex items-center justify-between'>
              <div>
                <CardTitle>Domain Verification</CardTitle>
                <CardDescription>
                  Verify your ownership of {domain.domain}
                </CardDescription>
              </div>
              <Badge
                variant={domain.is_verified ? 'default' : 'destructive'}
                className='gap-1'
              >
                {domain.is_verified ? (
                  <>
                    <CheckCircle className='h-3 w-3' /> Verified
                  </>
                ) : (
                  <>
                    <XCircle className='h-3 w-3' /> Not Verified
                  </>
                )}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className='space-y-6'>
            {!domain.is_verified && (
              <div className='bg-amber-50 dark:bg-amber-950/30 p-4 rounded-md border border-amber-200 dark:border-amber-900'>
                <p className='text-sm text-amber-800 dark:text-amber-200'>
                  Please add the following TXT record to your DNS provider to
                  verify ownership.
                </p>
              </div>
            )}

            {dnsRecords?.records
              ?.filter((r: any) => r.purpose === 'domain_verification')
              .map((record: any, index: number) => (
                <DNSRecordDisplay
                  key={index}
                  type={record.type}
                  name={record.name}
                  value={record.value}
                  verified={domain.is_verified}
                  purpose='Domain Verification'
                />
              ))}

            <div className='flex justify-end'>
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
          </CardContent>
        </Card>

        {/* Operational Records Section */}
        {domain.is_verified && (
          <Card>
            <CardHeader>
              <div className='flex items-center justify-between'>
                <div>
                  <CardTitle>Operational Records</CardTitle>
                  <CardDescription>
                    Configure SPF, DKIM, and DMARC for email authentication
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className='space-y-6'>
              <div className='grid gap-4'>
                {dnsRecords?.records
                  ?.filter((r: any) => r.purpose !== 'domain_verification')
                  .map((record: any, index: number) => {
                    let isVerified = false;
                    let purposeLabel = '';

                    if (record.purpose === 'spf') {
                      isVerified = domain.spf_verified;
                      purposeLabel = 'SPF ';
                    } else if (record.purpose === 'dkim') {
                      isVerified = domain.dkim_verified;
                      purposeLabel = 'DKIM ';
                    } else if (record.purpose === 'dmarc') {
                      isVerified = domain.dmarc_verified;
                      purposeLabel = 'DMARC';
                    }

                    return (
                      <DNSRecordDisplay
                        key={index}
                        type={record.type}
                        name={record.name}
                        value={record.value}
                        verified={isVerified}
                        purpose={purposeLabel}
                      />
                    );
                  })}
              </div>

              <Separator />

              <div className='flex justify-between items-center'>
                <div className='text-sm text-muted-foreground'>
                  {domain.spf_verified &&
                  domain.dkim_verified &&
                  domain.dmarc_verified ? (
                    <span className='text-green-600 dark:text-green-400 flex items-center gap-1'>
                      <CheckCircle className='h-4 w-4' /> All operational
                      records verified
                    </span>
                  ) : (
                    'Verify after adding all records to your DNS provider'
                  )}
                </div>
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
                    'Verify Records'
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};
