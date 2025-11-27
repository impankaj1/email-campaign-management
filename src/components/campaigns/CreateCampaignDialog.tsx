import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { ChevronLeft, ChevronRight, List as ListIcon } from 'lucide-react';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from '../ui/form';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import { Checkbox } from '../ui/checkbox';
import { contactsService } from '../../services/contacts.service';
import { campaignService } from '../../services/campaign.service';
import type { ContactList } from '../../types/contacts.types';
import type { CampaignCreate } from '../../types/campaign.types';
import { toast } from 'sonner';

// Form validation schema
const campaignSchema = z.object({
  name: z.string().min(1, 'Campaign name is required'),
  subject: z.string().min(1, 'Email subject is required'),
  content: z.string().min(1, 'Email content is required'),
  from_email: z
    .string()
    .email('Invalid email address')
    .optional()
    .or(z.literal('')),
  from_name: z.string().optional(),
  reply_to: z
    .string()
    .email('Invalid email address')
    .optional()
    .or(z.literal('')),
  list_ids: z.array(z.string()).min(1, 'Select at least one list'),
  scheduled_at: z.string().optional(),
});

type CampaignFormData = z.infer<typeof campaignSchema>;

interface CreateCampaignDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  organizationId: string;
  onSuccess: () => void;
}

export const CreateCampaignDialog: React.FC<CreateCampaignDialogProps> = ({
  open,
  onOpenChange,
  organizationId,
  onSuccess,
}) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [lists, setLists] = useState<ContactList[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const form = useForm<CampaignFormData>({
    resolver: zodResolver(campaignSchema),
    defaultValues: {
      name: '',
      subject: '',
      content: '',
      from_email: '',
      from_name: '',
      reply_to: '',
      list_ids: [],
      scheduled_at: '',
    },
  });

  const { watch, reset, handleSubmit, control } = form;

  const totalSteps = 4;

  // Fetch lists when dialog opens
  useEffect(() => {
    if (open && organizationId) {
      fetchLists();
    }
  }, [open, organizationId]);

  const fetchLists = async () => {
    try {
      const data = await contactsService.getLists(organizationId);
      setLists(data);
    } catch (error: any) {
      toast.error('Failed to load contact lists');
    }
  };

  const filteredLists = lists.filter((list) =>
    list.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const selectedListIds = watch('list_ids');
  const totalRecipients = lists
    .filter((list) => selectedListIds.includes(list.id))
    .reduce((sum, list) => sum + (list.contact_count || 0), 0);

  const onSubmit = async (data: CampaignFormData) => {
    try {
      setIsSubmitting(true);

      const campaignData: CampaignCreate = {
        name: data.name,
        subject: data.subject,
        content: data.content,
        from_email: data.from_email || undefined,
        from_name: data.from_name || undefined,
        reply_to: data.reply_to || undefined,
        list_ids: data.list_ids,
        scheduled_at: data.scheduled_at || undefined,
      };

      await campaignService.createCampaign(organizationId, campaignData);
      toast.success('Campaign created successfully');
      handleClose();
      onSuccess();
    } catch (error: any) {
      const message =
        error.response?.data?.detail || 'Failed to create campaign';
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    reset();
    setCurrentStep(1);
    setSearchQuery('');
    onOpenChange(false);
  };

  const handleNext = async () => {
    let isValid = false;

    // Validate fields for current step
    switch (currentStep) {
      case 1:
        isValid = await form.trigger([
          'name',
          'subject',
          'from_email',
          'reply_to',
        ]);
        break;
      case 2:
        isValid = await form.trigger('list_ids');
        break;
      case 3:
        isValid = await form.trigger('content');
        break;
      case 4:
        isValid = true;
        break;
    }

    if (isValid && currentStep < totalSteps) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className='sm:max-w-[600px]'>
        <DialogHeader>
          <DialogTitle>Create Campaign</DialogTitle>
          <DialogDescription>
            Step {currentStep} of {totalSteps}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={(e) => e.preventDefault()} className='space-y-4'>
            {/* Step 1: Campaign Details */}
            {currentStep === 1 && (
              <div className='space-y-4 py-4'>
                <FormField
                  control={control}
                  name='name'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Campaign Name *</FormLabel>
                      <FormControl>
                        <Input placeholder='Summer Sale 2024' {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={control}
                  name='subject'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email Subject *</FormLabel>
                      <FormControl>
                        <Input
                          placeholder='50% Off Everything!'
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={control}
                  name='from_name'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>From Name</FormLabel>
                      <FormControl>
                        <Input placeholder='Your Company' {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={control}
                  name='from_email'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>From Email</FormLabel>
                      <FormControl>
                        <Input
                          type='email'
                          placeholder='noreply@yourcompany.com'
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={control}
                  name='reply_to'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Reply-To Email</FormLabel>
                      <FormControl>
                        <Input
                          type='email'
                          placeholder='support@yourcompany.com'
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            )}

            {/* Step 2: Select Lists */}
            {currentStep === 2 && (
              <div className='space-y-4 py-4'>
                <div className='space-y-2'>
                  <FormLabel>Select Contact Lists *</FormLabel>
                  <Input
                    placeholder='Search lists...'
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>

                <FormField
                  control={control}
                  name='list_ids'
                  render={({ field }) => (
                    <FormItem>
                      <div className='border rounded-lg max-h-[300px] overflow-y-auto'>
                        {filteredLists.length === 0 ? (
                          <div className='p-8 text-center text-slate-500'>
                            <ListIcon className='h-12 w-12 mx-auto mb-2 text-slate-400' />
                            <p>No lists found</p>
                          </div>
                        ) : (
                          <div className='divide-y'>
                            {filteredLists.map((list) => (
                              <div
                                key={list.id}
                                className='flex items-center gap-3 p-3 hover:bg-slate-50 dark:hover:bg-slate-800'
                              >
                                <Checkbox
                                  checked={field.value?.includes(list.id)}
                                  onCheckedChange={(checked) => {
                                    const newValue = checked
                                      ? [...(field.value || []), list.id]
                                      : (field.value || []).filter(
                                          (id) => id !== list.id
                                        );
                                    field.onChange(newValue);
                                  }}
                                />
                                <div
                                  className='flex-1 cursor-pointer'
                                  onClick={() => {
                                    const newValue = field.value?.includes(
                                      list.id
                                    )
                                      ? (field.value || []).filter(
                                          (id) => id !== list.id
                                        )
                                      : [...(field.value || []), list.id];
                                    field.onChange(newValue);
                                  }}
                                >
                                  <p className='font-medium'>{list.name}</p>
                                  {list.description && (
                                    <p className='text-sm text-slate-500'>
                                      {list.description}
                                    </p>
                                  )}
                                </div>
                                <span className='text-sm text-slate-500'>
                                  {list.contact_count || 0} contacts
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {selectedListIds.length > 0 && (
                  <div className='bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg'>
                    <p className='text-sm font-medium text-blue-900 dark:text-blue-100'>
                      Total Recipients: {totalRecipients}
                    </p>
                    <p className='text-xs text-blue-700 dark:text-blue-300'>
                      {selectedListIds.length} list
                      {selectedListIds.length !== 1 ? 's' : ''} selected
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Step 3: Email Content */}
            {currentStep === 3 && (
              <div className='space-y-4 py-4'>
                <FormField
                  control={control}
                  name='content'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email Content *</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder='Write your email content here...'
                          rows={12}
                          {...field}
                        />
                      </FormControl>
                      <FormDescription>
                        You can use plain text or HTML
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            )}

            {/* Step 4: Schedule */}
            {currentStep === 4 && (
              <div className='space-y-4 py-4'>
                <FormField
                  control={control}
                  name='scheduled_at'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Schedule Send (Optional)</FormLabel>
                      <FormControl>
                        <Input type='datetime-local' {...field} />
                      </FormControl>
                      <FormDescription>
                        Leave empty to save as draft. You can schedule or send
                        it later.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className='bg-slate-50 dark:bg-slate-800 p-4 rounded-lg space-y-2'>
                  <h4 className='font-medium'>Campaign Summary</h4>
                  <div className='text-sm space-y-1'>
                    <p>
                      <span className='text-slate-500'>Name:</span>{' '}
                      {watch('name')}
                    </p>
                    <p>
                      <span className='text-slate-500'>Subject:</span>{' '}
                      {watch('subject')}
                    </p>
                    <p>
                      <span className='text-slate-500'>Recipients:</span>{' '}
                      {totalRecipients}
                    </p>
                    <p>
                      <span className='text-slate-500'>Lists:</span>{' '}
                      {selectedListIds.length}
                    </p>
                  </div>
                </div>
              </div>
            )}

            <DialogFooter className='gap-2'>
              {currentStep > 1 && (
                <Button type='button' variant='outline' onClick={handleBack}>
                  <ChevronLeft className='h-4 w-4 mr-2' />
                  Back
                </Button>
              )}

              {currentStep < totalSteps ? (
                <Button type='button' onClick={handleNext}>
                  Next
                  <ChevronRight className='h-4 w-4 ml-2' />
                </Button>
              ) : (
                <Button
                  type='button'
                  onClick={handleSubmit(onSubmit)}
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'Creating...' : 'Create Campaign'}
                </Button>
              )}
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};
