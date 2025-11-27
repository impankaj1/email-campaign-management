import React, { useState, useRef } from 'react';
import { Upload, AlertCircle, CheckCircle, X } from 'lucide-react';
import { Button } from '../ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '../ui/dialog';
import { contactsService } from '../../services/contacts.service';
import { toast } from 'sonner';
import Papa from 'papaparse';
import type { ContactCreate } from '../../types/contacts.types';

interface BulkUploadDialogProps {
  organizationId: string;
  onSuccess: () => void;
  trigger?: React.ReactNode;
}

interface ParsedContact {
  email?: string;
  name?: string;
  phone?: string;
  company?: string;
}

interface UploadResult {
  created: number;
  updated: number;
  errors: string[];
}

export const BulkUploadDialog: React.FC<BulkUploadDialogProps> = ({
  organizationId,
  onSuccess,
  trigger,
}) => {
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [parsedContacts, setParsedContacts] = useState<ContactCreate[]>([]);
  const [uploadResult, setUploadResult] = useState<UploadResult | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.name.endsWith('.csv')) {
      toast.error('Please upload a CSV file');
      return;
    }

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const contacts: ContactCreate[] = [];
        const errors: string[] = [];

        results.data.forEach((row: any, index: number) => {
          const email = row.email?.trim();

          if (!email) {
            errors.push(`Row ${index + 2}: Email is required`);
            return;
          }

          // Validate email format
          const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
          if (!emailRegex.test(email)) {
            errors.push(`Row ${index + 2}: Invalid email format`);
            return;
          }

          contacts.push({
            email,
            name: row.name?.trim() || undefined,
            phone: row.phone?.trim() || undefined,
            company: row.company?.trim() || undefined,
          });
        });

        if (errors.length > 0) {
          errors.forEach((error) => toast.error(error));
        }

        if (contacts.length === 0) {
          toast.error('No valid contacts found in CSV');
          return;
        }

        setParsedContacts(contacts);
        toast.success(`Parsed ${contacts.length} contacts from CSV`);
      },
      error: (error) => {
        toast.error(`Error parsing CSV: ${error.message}`);
      },
    });

    // Reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleUpload = async () => {
    if (parsedContacts.length === 0) {
      toast.error('No contacts to upload');
      return;
    }

    try {
      setIsLoading(true);
      const result = await contactsService.bulkCreateContacts(organizationId, {
        contacts: parsedContacts,
      });

      setUploadResult(result);
      toast.success(
        `Successfully created ${result.created} and updated ${result.updated} contacts`
      );

      // Call parent callback after short delay
      setTimeout(() => {
        onSuccess();
        setParsedContacts([]);
        setUploadResult(null);
        setOpen(false);
      }, 1500);
    } catch (error: any) {
      const message =
        error.response?.data?.detail || 'Failed to upload contacts';
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setParsedContacts([]);
    setUploadResult(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button variant='outline'>
            <Upload className='mr-2 h-4 w-4' />
            Bulk Upload CSV
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className='sm:max-w-md max-h-[80vh] overflow-y-auto'>
        <DialogHeader>
          <DialogTitle>Bulk Upload Contacts</DialogTitle>
          <DialogDescription>Upload a CSV file</DialogDescription>
        </DialogHeader>

        <div className='space-y-6'>
          {/* File Upload Section */}
          {!uploadResult ? (
            <div className='space-y-4'>
              {/* File Input */}
              <div className='flex items-center justify-center w-full'>
                <label className='flex flex-col items-center justify-center w-full border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-lg cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors p-6'>
                  <div className='flex flex-col items-center justify-center pt-2 pb-2'>
                    <Upload className='h-8 w-8 text-slate-400 mb-2' />
                    <p className='text-sm font-medium text-slate-700 dark:text-slate-300'>
                      Click to select CSV file
                    </p>
                    <p className='text-xs text-slate-500 dark:text-slate-400'>
                      or drag and drop
                    </p>
                  </div>
                  <input
                    ref={fileInputRef}
                    type='file'
                    className='hidden'
                    accept='.csv'
                    onChange={handleFileSelect}
                  />
                </label>
              </div>

              {/* Parsed Contacts Preview */}
              {parsedContacts.length > 0 && (
                <div className='bg-slate-50 dark:bg-slate-900/30 rounded-lg p-4'>
                  <p className='text-sm font-medium text-slate-700 dark:text-slate-300 mb-3'>
                    Ready to upload: {parsedContacts.length} contact
                    {parsedContacts.length !== 1 ? 's' : ''}
                  </p>
                  <div className='space-y-2 max-h-40 overflow-y-auto'>
                    {parsedContacts.slice(0, 5).map((contact, idx) => (
                      <div
                        key={idx}
                        className='text-xs text-slate-600 dark:text-slate-400 p-2 bg-white dark:bg-slate-800 rounded border border-slate-200 dark:border-slate-700'
                      >
                        <p className='font-medium'>{contact.email}</p>
                        {contact.name && (
                          <p className='text-slate-500 dark:text-slate-500'>
                            Name: {contact.name}
                          </p>
                        )}
                      </div>
                    ))}
                    {parsedContacts.length > 5 && (
                      <p className='text-xs text-slate-500 dark:text-slate-400 text-center py-2'>
                        ... and {parsedContacts.length - 5} more
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className='flex gap-2 justify-end'>
                <Button
                  variant='outline'
                  onClick={handleReset}
                  disabled={isLoading}
                >
                  Clear
                </Button>
                <Button
                  onClick={handleUpload}
                  disabled={parsedContacts.length === 0 || isLoading}
                  className='gap-2'
                >
                  {isLoading ? (
                    <>
                      <div className='h-4 w-4 animate-spin rounded-full border-2 border-solid border-current border-r-transparent' />
                      Uploading...
                    </>
                  ) : (
                    <>
                      <Upload className='h-4 w-4' />
                      Upload
                    </>
                  )}
                </Button>
              </div>
            </div>
          ) : null}

          {/* Result Section */}
          {uploadResult && (
            <div className='space-y-4'>
              <div className='flex items-start gap-4'>
                <CheckCircle className='h-6 w-6 text-green-600 mt-1 flex-shrink-0' />
                <div className='flex-1'>
                  <p className='font-medium text-green-900 dark:text-green-200'>
                    Upload Complete
                  </p>
                  <p className='text-sm text-green-800 dark:text-green-300 mt-1'>
                    {uploadResult.created} new contact
                    {uploadResult.created !== 1 ? 's' : ''} created,{' '}
                    {uploadResult.updated} updated
                  </p>
                </div>
              </div>

              {uploadResult.errors.length > 0 && (
                <div className='bg-red-50 dark:bg-red-900/20 rounded-lg p-4 border border-red-200 dark:border-red-800'>
                  <div className='flex items-start gap-2'>
                    <AlertCircle className='h-5 w-5 text-red-600 dark:text-red-400 mt-0.5 flex-shrink-0' />
                    <div className='flex-1'>
                      <p className='text-sm font-medium text-red-900 dark:text-red-200 mb-2'>
                        {uploadResult.errors.length} error
                        {uploadResult.errors.length !== 1 ? 's' : ''}
                      </p>
                      <div className='space-y-1 max-h-24 overflow-y-auto'>
                        {uploadResult.errors.map((error, idx) => (
                          <p
                            key={idx}
                            className='text-xs text-red-800 dark:text-red-300'
                          >
                            {error}
                          </p>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <Button onClick={() => setOpen(false)} className='w-full'>
                Done
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
