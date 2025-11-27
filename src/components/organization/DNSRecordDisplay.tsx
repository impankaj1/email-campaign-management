import React from 'react';
import { Copy, CheckCircle, XCircle } from 'lucide-react';
import { Card, CardContent } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { toast } from 'sonner';

interface DNSRecordDisplayProps {
  type: 'TXT' | 'CNAME' | 'MX';
  name: string;
  value: string;
  verified?: boolean;
  purpose: string;
}

export const DNSRecordDisplay: React.FC<DNSRecordDisplayProps> = ({
  type,
  name,
  value,
  verified,
  purpose,
}) => {
  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast.success(`${label} copied to clipboard`);
  };

  return (
    <Card className='bg-slate-50 dark:bg-slate-900'>
      <CardContent className='p-4'>
        <div className='flex items-start justify-between mb-3'>
          <div className='flex items-center gap-2'>
            <p className='font-medium text-sm'>{purpose}</p>
            {verified !== undefined && (
              <Badge
                variant={verified ? 'default' : 'outline'}
                className='gap-1'
              >
                {verified ? (
                  <>
                    <CheckCircle className='h-3 w-3' />
                    Verified
                  </>
                ) : (
                  <>
                    <XCircle className='h-3 w-3' />
                    Not Verified
                  </>
                )}
              </Badge>
            )}
          </div>
          <Button
            variant='ghost'
            size='sm'
            onClick={() => copyToClipboard(value, purpose)}
          >
            <Copy className='h-3 w-3' />
          </Button>
        </div>

        <div className='space-y-2 text-xs'>
          <div className='flex gap-2'>
            <span className='text-slate-500 min-w-[60px]'>Type:</span>
            <span className='font-mono'>{type}</span>
          </div>
          <div className='flex gap-2'>
            <span className='text-slate-500 min-w-[60px]'>Name:</span>
            <span className='font-mono break-all'>{name}</span>
          </div>
          <div className='flex gap-2'>
            <span className='text-slate-500 min-w-[60px]'>Value:</span>
            <span className='font-mono break-all text-slate-700 dark:text-slate-300'>
              {value}
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
