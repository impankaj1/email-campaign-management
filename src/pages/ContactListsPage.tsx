import React, { useEffect, useState } from 'react';
import { Plus, Search, ListFilter } from 'lucide-react';

import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Card, CardContent } from '../components/ui/card';
import { AddListDialog } from '../components/contacts/AddListDialog';
import { ListCard } from '../components/contacts/ListCard';
import { contactsService } from '../services/contacts.service';
import type { ContactList } from '../types/contacts.types';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'sonner';

export const ContactListsPage: React.FC = () => {
  const { organizationId } = useAuth();
  const [lists, setLists] = useState<ContactList[]>([]);
  const [filteredLists, setFilteredLists] = useState<ContactList[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  const fetchLists = async () => {
    if (!organizationId) return;

    try {
      setIsLoading(true);
      const data = await contactsService.getLists(organizationId);
      setLists(data);
      setFilteredLists(data);
    } catch (error: any) {
      const message =
        error.response?.data?.detail || 'Failed to load contact lists';
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (organizationId) {
      fetchLists();
    }
  }, [organizationId]);

  useEffect(() => {
    if (searchQuery) {
      const filtered = lists.filter(
        (list) =>
          list.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          list.description?.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredLists(filtered);
    } else {
      setFilteredLists(lists);
    }
  }, [searchQuery, lists]);

  return (
    <div>
      <div className='flex items-center justify-between mb-8'>
        <div>
          <h1 className='text-3xl font-bold text-slate-900 dark:text-white mb-2'>
            Contact Lists
          </h1>
          <p className='text-slate-600 dark:text-slate-400'>
            Organize your contacts into targeted lists
          </p>
        </div>
        <AddListDialog
          organizationId={organizationId || ''}
          onSuccess={fetchLists}
          trigger={
            <Button disabled={!organizationId}>
              <Plus className='mr-2 h-4 w-4' />
              Create List
            </Button>
          }
        />
      </div>

      {/* Search Bar */}
      <div className='mb-6'>
        <div className='relative max-w-md'>
          <Search className='absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400' />
          <Input
            placeholder='Search lists...'
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className='pl-10'
          />
        </div>
      </div>

      {/* Lists Grid */}
      {isLoading ? (
        <div className='flex items-center justify-center py-12'>
          <div className='text-center'>
            <div className='inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-current border-r-transparent'></div>
            <p className='mt-4 text-slate-600 dark:text-slate-400'>
              Loading lists...
            </p>
          </div>
        </div>
      ) : filteredLists.length === 0 ? (
        <Card>
          <CardContent className='flex flex-col items-center justify-center py-12'>
            <ListFilter className='h-12 w-12 text-slate-400 mb-4' />
            <h3 className='text-lg font-semibold text-slate-900 dark:text-white mb-2'>
              {searchQuery ? 'No lists found' : 'No lists yet'}
            </h3>
            <p className='text-slate-600 dark:text-slate-400 mb-4'>
              {searchQuery
                ? 'Try a different search term'
                : 'Create your first contact list to get started'}
            </p>
            {!searchQuery && (
              <AddListDialog
                organizationId={organizationId || ''}
                onSuccess={fetchLists}
                trigger={
                  <Button disabled={!organizationId}>
                    <Plus className='mr-2 h-4 w-4' />
                    Create List
                  </Button>
                }
              />
            )}
          </CardContent>
        </Card>
      ) : (
        <div className='grid gap-6 md:grid-cols-2 lg:grid-cols-3'>
          {filteredLists.map((list) => (
            <ListCard
              key={list.id}
              list={list}
              organizationId={organizationId || ''}
              onDelete={fetchLists}
            />
          ))}
        </div>
      )}
    </div>
  );
};
