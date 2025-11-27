import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Loader2 } from 'lucide-react';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '../ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '../ui/form';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import { Button } from '../ui/button';
import { contactsService } from '../../services/contacts.service';
import type {
  ContactList,
  ContactListUpdate,
} from '../../types/contacts.types';
import { toast } from 'sonner';

const editListSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  description: z.string().optional(),
});

type EditListFormData = z.infer<typeof editListSchema>;

interface EditListDialogProps {
  list: ContactList;
  organizationId: string;
  onSuccess: () => void;
  trigger: React.ReactNode;
}

export const EditListDialog: React.FC<EditListDialogProps> = ({
  list,
  organizationId,
  onSuccess,
  trigger,
}) => {
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<EditListFormData>({
    resolver: zodResolver(editListSchema),
    defaultValues: {
      name: list.name,
      description: list.description || '',
    },
  });

  const onSubmit = async (data: EditListFormData) => {
    try {
      setIsLoading(true);
      await contactsService.updateList(
        organizationId,
        list.id,
        data as ContactListUpdate
      );
      toast.success('List updated successfully!');
      setOpen(false);
      form.reset();
      onSuccess();
    } catch (error: any) {
      const message = error.response?.data?.detail || 'Failed to update list';
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className='sm:max-w-[500px]'>
        <DialogHeader>
          <DialogTitle>Edit List</DialogTitle>
          <DialogDescription>
            Update list information. Click save when you're done.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className='space-y-4'>
            <FormField
              control={form.control}
              name='name'
              render={({ field }) => (
                <FormItem>
                  <FormLabel required>List Name</FormLabel>
                  <FormControl>
                    <Input placeholder='Newsletter Subscribers' {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name='description'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder='Describe this list...'
                      rows={3}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className='flex justify-end gap-3 pt-4'>
              <Button
                type='button'
                variant='outline'
                onClick={() => setOpen(false)}
                disabled={isLoading}
              >
                Cancel
              </Button>
              <Button type='submit' disabled={isLoading}>
                {isLoading && <Loader2 className='mr-2 h-4 w-4 animate-spin' />}
                Save Changes
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};
