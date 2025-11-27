import React, { useState } from 'react';
import { Loader2, Search } from 'lucide-react';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '../ui/dialog';
import { Input } from '../ui/input';
import { Button } from '../ui/button';
import { Checkbox } from '../ui/checkbox';
import { contactsService } from '../../services/contacts.service';
import type { Contact } from '../../types/contacts.types';
import { toast } from 'sonner';

interface AddContactsToListDialogProps {
  listId: string;
  organizationId: string;
  existingContactIds: string[];
  onSuccess: () => void;
  trigger: React.ReactNode;
}

export const AddContactsToListDialog: React.FC<
  AddContactsToListDialogProps
> = ({ listId, organizationId, existingContactIds, onSuccess, trigger }) => {
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [filteredContacts, setFilteredContacts] = useState<Contact[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedContactIds, setSelectedContactIds] = useState<string[]>([]);
  const [isFetchingContacts, setIsFetchingContacts] = useState(false);

  const fetchContacts = async () => {
    try {
      setIsFetchingContacts(true);
      const allContacts = await contactsService.getContacts(organizationId);
      // Filter out contacts already in the list
      const availableContacts = allContacts.filter(
        (c) => !existingContactIds.includes(c.id)
      );
      setContacts(availableContacts);
      setFilteredContacts(availableContacts);
    } catch (error: any) {
      const message = error.response?.data?.detail || 'Failed to load contacts';
      toast.error(message);
    } finally {
      setIsFetchingContacts(false);
    }
  };

  const handleOpenChange = (newOpen: boolean) => {
    setOpen(newOpen);
    if (newOpen) {
      fetchContacts();
      setSelectedContactIds([]);
      setSearchQuery('');
    }
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    if (query) {
      const filtered = contacts.filter(
        (contact) =>
          contact.email.toLowerCase().includes(query.toLowerCase()) ||
          contact.name?.toLowerCase().includes(query.toLowerCase()) ||
          contact.company?.toLowerCase().includes(query.toLowerCase())
      );
      setFilteredContacts(filtered);
    } else {
      setFilteredContacts(contacts);
    }
  };

  const toggleContact = (contactId: string) => {
    setSelectedContactIds((prev) =>
      prev.includes(contactId)
        ? prev.filter((id) => id !== contactId)
        : [...prev, contactId]
    );
  };

  const handleSubmit = async () => {
    if (selectedContactIds.length === 0) {
      toast.error('Please select at least one contact');
      return;
    }

    try {
      setIsLoading(true);
      await contactsService.addContactsToList(
        organizationId,
        listId,
        selectedContactIds
      );
      toast.success(`Added ${selectedContactIds.length} contact(s) to list`);
      setOpen(false);
      onSuccess();
    } catch (error: any) {
      const message =
        error.response?.data?.detail || 'Failed to add contacts to list';
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className='sm:max-w-[600px]'>
        <DialogHeader>
          <DialogTitle>Add Contacts to List</DialogTitle>
          <DialogDescription>
            Select contacts to add to this list. Contacts already in the list
            are not shown.
          </DialogDescription>
        </DialogHeader>

        <div className='space-y-4'>
          {/* Search */}
          <div className='relative'>
            <Search className='absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400' />
            <Input
              placeholder='Search contacts...'
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
              className='pl-10'
            />
          </div>

          {/* Contact List */}
          <div className='border rounded-lg max-h-[400px] overflow-y-auto'>
            {isFetchingContacts ? (
              <div className='flex items-center justify-center py-12'>
                <Loader2 className='h-6 w-6 animate-spin text-slate-400' />
              </div>
            ) : filteredContacts.length === 0 ? (
              <div className='text-center py-12'>
                <p className='text-slate-600 dark:text-slate-400'>
                  {searchQuery
                    ? 'No contacts found'
                    : 'All contacts are already in this list'}
                </p>
              </div>
            ) : (
              <div className='divide-y'>
                {filteredContacts.map((contact) => (
                  <div
                    key={contact.id}
                    className='flex items-center gap-3 p-3 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer'
                    onClick={() => toggleContact(contact.id)}
                  >
                    <Checkbox
                      checked={selectedContactIds.includes(contact.id)}
                      onCheckedChange={() => toggleContact(contact.id)}
                    />
                    <div className='flex-1 min-w-0'>
                      <p className='font-medium text-slate-900 dark:text-white truncate'>
                        {contact.name || 'Unnamed'}
                      </p>
                      <p className='text-sm text-slate-600 dark:text-slate-400 truncate'>
                        {contact.email}
                      </p>
                      {contact.company && (
                        <p className='text-xs text-slate-500 truncate'>
                          {contact.company}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Selected Count */}
          {selectedContactIds.length > 0 && (
            <p className='text-sm text-slate-600'>
              {selectedContactIds.length} contact(s) selected
            </p>
          )}

          {/* Actions */}
          <div className='flex justify-end gap-3 pt-4'>
            <Button
              type='button'
              variant='outline'
              onClick={() => setOpen(false)}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={isLoading || selectedContactIds.length === 0}
            >
              {isLoading && <Loader2 className='mr-2 h-4 w-4 animate-spin' />}
              Add{' '}
              {selectedContactIds.length > 0 &&
                `(${selectedContactIds.length})`}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
