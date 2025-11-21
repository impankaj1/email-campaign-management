import React, { useEffect, useState } from 'react';
import {
  Plus,
  Search,
  Users as UsersIcon,
  ListFilter,
  TrendingUp,
} from 'lucide-react';

import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../components/ui/card';

import { AddContactDialog } from '../components/contacts/AddContactDialog';
import { ContactsTable } from '../components/contacts/ContactsTable';
import { contactsService } from '../services/contacts.service';
import type { Contact, ContactStats } from '../types/contacts.types';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';

export const ContactsPage: React.FC = () => {
  const { organizationId } = useAuth();
  const navigate = useNavigate();
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [filteredContacts, setFilteredContacts] = useState<Contact[]>([]);
  const [stats, setStats] = useState<ContactStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  const fetchContacts = async () => {
    try {
      setIsLoading(true);
      const [contactsData, statsData] = await Promise.all([
        contactsService.getContacts(organizationId!),
        contactsService.getContactStats(organizationId!),
      ]);
      setContacts(contactsData);
      setFilteredContacts(contactsData);
      setStats(statsData);
    } catch (error: any) {
      const message = error.response?.data?.detail || 'Failed to load contacts';
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (organizationId) {
      fetchContacts();
    }
  }, [organizationId]);

  useEffect(() => {
    if (searchQuery) {
      const filtered = contacts.filter(
        (contact) =>
          contact.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
          contact.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          contact.company?.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredContacts(filtered);
    } else {
      setFilteredContacts(contacts);
    }
  }, [searchQuery, contacts]);

  return (
    <div className='min-h-screen bg-slate-50 dark:bg-slate-900'>
      <header className='bg-white dark:bg-slate-800 shadow'>
        <div className='mx-auto px-4 sm:px-6 lg:px-8 py-6'>
          <div className='flex items-center justify-between'>
            <div>
              <h1 className='text-3xl font-bold text-slate-900 dark:text-white'>
                Contacts
              </h1>
              <p className='mt-1 text-sm text-slate-600 dark:text-slate-400'>
                Manage your email contacts and lists
              </p>
            </div>
            <div className='flex gap-2'>
              <Button
                variant='outline'
                onClick={() => navigate('/contacts/lists')}
              >
                <ListFilter className='mr-2 h-4 w-4' />
                View Lists
              </Button>
              <AddContactDialog
                organizationId={organizationId || ''}
                onSuccess={fetchContacts}
                trigger={
                  <Button disabled={!organizationId}>
                    <Plus className='mr-2 h-4 w-4' />
                    Add Contact
                  </Button>
                }
              />
            </div>
          </div>
        </div>
      </header>

      <main className='mx-auto px-4 sm:px-6 lg:px-8 py-8'>
        {/* Stats Cards */}
        {stats && (
          <div className='grid gap-6 md:grid-cols-4 mb-8'>
            <Card>
              <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
                <CardTitle className='text-sm font-medium'>
                  Total Contacts
                </CardTitle>
                <UsersIcon className='h-4 w-4 text-slate-600 dark:text-slate-400' />
              </CardHeader>
              <CardContent>
                <div className='text-2xl font-bold'>{stats.total_contacts}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
                <CardTitle className='text-sm font-medium'>Active</CardTitle>
                <TrendingUp className='h-4 w-4 text-green-600' />
              </CardHeader>
              <CardContent>
                <div className='text-2xl font-bold text-green-600'>
                  {stats.active_contacts}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
                <CardTitle className='text-sm font-medium'>
                  Unsubscribed
                </CardTitle>
                <UsersIcon className='h-4 w-4 text-red-600' />
              </CardHeader>
              <CardContent>
                <div className='text-2xl font-bold text-red-600'>
                  {stats.unsubscribed_contacts}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
                <CardTitle className='text-sm font-medium'>
                  Total Lists
                </CardTitle>
                <ListFilter className='h-4 w-4 text-slate-600 dark:text-slate-400' />
              </CardHeader>
              <CardContent>
                <div className='text-2xl font-bold'>{stats.total_lists}</div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Search Bar */}
        <div className='mb-6'>
          <div className='relative max-w-md'>
            <Search className='absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400' />
            <Input
              placeholder='Search contacts...'
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className='pl-10'
            />
          </div>
        </div>

        {/* Contacts Table */}
        <Card>
          <CardHeader>
            <CardTitle>All Contacts</CardTitle>
            <CardDescription>
              {filteredContacts.length} contact
              {filteredContacts.length !== 1 ? 's' : ''} found
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className='flex items-center justify-center py-12'>
                <div className='text-center'>
                  <div className='inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-current border-r-transparent'></div>
                  <p className='mt-4 text-slate-600 dark:text-slate-400'>
                    Loading contacts...
                  </p>
                </div>
              </div>
            ) : (
              <ContactsTable
                contacts={filteredContacts}
                organizationId={organizationId || ''}
                onUpdate={fetchContacts}
              />
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
};
