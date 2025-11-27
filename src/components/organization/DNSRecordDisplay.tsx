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
          <div className='flex items-center w-full gap-2'>
            <div className='flex  w-full items-center justify-between gap-2'>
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
          </div>
        </div>

        <div className='space-y-3 text-xs'>
          <div className='flex gap-2 items-start'>
            <span className='text-slate-500 min-w-[60px] pt-1'>Type:</span>
            <span className='font-mono flex-1'>{type}</span>
          </div>

          <div className='flex gap-2 items-start'>
            <span className='text-slate-500 min-w-[60px] pt-1'>Name:</span>
            <span className='font-mono break-all flex-1'>{name}</span>
            <Button
              variant='ghost'
              size='sm'
              className='h-7 px-2'
              onClick={() => copyToClipboard(name, 'Name')}
            >
              <Copy className='h-3 w-3' />
            </Button>
          </div>

          <div className='flex gap-2 items-start'>
            <span className='text-slate-500 min-w-[60px] pt-1'>Value:</span>
            <span className='font-mono break-all text-slate-700 dark:text-slate-300 flex-1'>
              {value}
            </span>
            <Button
              variant='ghost'
              size='sm'
              className='h-7 px-2'
              onClick={() => copyToClipboard(value, 'Value')}
            >
              <Copy className='h-3 w-3' />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
