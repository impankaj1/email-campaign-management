import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Edit, Trash2, Plus, Mail, UserMinus } from 'lucide-react';

import { Button } from '../components/ui/button';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../components/ui/table';
import { EditListDialog } from '../components/contacts/EditListDialog';
import { AddContactsToListDialog } from '../components/contacts/AddContactsToListDialog';
import { useConfirmDialog } from '../components/ui/confirm-dialog';
import { contactsService } from '../services/contacts.service';
import type { Contact, ContactList } from '../types/contacts.types';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'sonner';

export const ListDetailPage: React.FC = () => {
  const { listId } = useParams<{ listId: string }>();
  const { organizationId } = useAuth();
  const navigate = useNavigate();
  const [list, setList] = useState<ContactList | null>(null);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);
  const [removingContactId, setRemovingContactId] = useState<string | null>(
    null
  );
  const { confirm, ConfirmDialog } = useConfirmDialog();

  const fetchListData = async () => {
    if (!organizationId || !listId) return;

    try {
      setIsLoading(true);
      const [listData, contactsData] = await Promise.all([
        contactsService.getList(organizationId, listId),
        contactsService.getListContacts(organizationId, listId),
      ]);
      setList(listData);
      setContacts(contactsData);
    } catch (error: any) {
      const message = error.response?.data?.detail || 'Failed to load list';
      toast.error(message);
      navigate('/contacts/lists');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchListData();
  }, [organizationId, listId]);

  const handleDeleteList = async () => {
    if (!organizationId || !listId) return;

    try {
      setIsDeleting(true);
      await contactsService.deleteList(organizationId, listId);
      toast.success('List deleted successfully');
      navigate('/contacts/lists');
    } catch (error: any) {
      const message = error.response?.data?.detail || 'Failed to delete list';
      toast.error(message);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleDeleteListClick = () => {
    confirm({
      title: 'Delete List',
      description: 'Are you sure you want to delete this list? This will not delete the contacts in this list.',
      confirmText: 'Delete',
      variant: 'destructive',
      onConfirm: handleDeleteList,
    });
  };

  const handleRemoveContact = async (contactId: string) => {
    if (!organizationId || !listId) return;

    try {
      setRemovingContactId(contactId);
      await contactsService.removeContactFromList(
        organizationId,
        listId,
        contactId
      );
      toast.success('Contact removed from list');
      fetchListData();
    } catch (error: any) {
      const message =
        error.response?.data?.detail || 'Failed to remove contact from list';
      toast.error(message);
    } finally {
      setRemovingContactId(null);
    }
  };

  const handleRemoveContactClick = (contactId: string) => {
    confirm({
      title: 'Remove Contact',
      description: 'Are you sure you want to remove this contact from the list?',
      confirmText: 'Remove',
      variant: 'destructive',
      onConfirm: () => handleRemoveContact(contactId),
    });
  };

  if (isLoading) {
    return (
      <div className='flex items-center justify-center py-12'>
        <div className='text-center'>
          <div className='inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-current border-r-transparent'></div>
          <p className='mt-4 text-slate-600 dark:text-slate-400'>
            Loading list...
          </p>
        </div>
      </div>
    );
  }

  if (!list) {
    return null;
  }

  return (
    <>
      <ConfirmDialog />
      <div>
      <div className='flex items-center justify-between mb-8'>
        <div className='flex items-center gap-4'>
          <Button
            variant='ghost'
            size='sm'
            onClick={() => navigate('/contacts/lists')}
          >
            <ArrowLeft className='h-4 w-4 mr-2' />
            Back to Lists
          </Button>
          <div>
            <h1 className='text-3xl font-bold text-slate-900 dark:text-white'>
              {list.name}
            </h1>
            {list.description && (
              <p className='text-sm text-slate-600 dark:text-slate-400'>
                {list.description}
              </p>
            )}
          </div>
        </div>
        <div className='flex gap-2'>
          <AddContactsToListDialog
            listId={listId!}
            organizationId={organizationId || ''}
            existingContactIds={contacts.map((c) => c.id)}
            onSuccess={fetchListData}
            trigger={
              <Button variant='outline' disabled={!organizationId}>
                <Plus className='h-4 w-4 mr-2' />
                Add Contacts
              </Button>
            }
          />
          <EditListDialog
            list={list}
            organizationId={organizationId || ''}
            onSuccess={fetchListData}
            trigger={
              <Button variant='outline' disabled={!organizationId}>
                <Edit className='h-4 w-4 mr-2' />
                Edit
              </Button>
            }
          />
          <Button
            variant='destructive'
            onClick={handleDeleteListClick}
            disabled={isDeleting || !organizationId}
          >
            <Trash2 className='h-4 w-4 mr-2' />
            Delete List
          </Button>
        </div>
      </div>

      <Card>
          <CardHeader>
            <div className='flex items-center justify-between'>
              <CardTitle>Contacts in this List</CardTitle>
              <Badge variant='secondary'>
                {contacts.length}{' '}
                {contacts.length === 1 ? 'contact' : 'contacts'}
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            {contacts.length === 0 ? (
              <div className='text-center py-12'>
                <Mail className='h-12 w-12 text-slate-400 mx-auto mb-4' />
                <h3 className='text-lg font-semibold text-slate-900 dark:text-white mb-2'>
                  No contacts in this list yet
                </h3>
                <p className='text-slate-600 dark:text-slate-400 mb-4'>
                  Add contacts to start building your list
                </p>
                <AddContactsToListDialog
                  listId={listId!}
                  organizationId={organizationId || ''}
                  existingContactIds={[]}
                  onSuccess={fetchListData}
                  trigger={
                    <Button disabled={!organizationId}>
                      <Plus className='h-4 w-4 mr-2' />
                      Add Contacts
                    </Button>
                  }
                />
              </div>
            ) : (
              <div className='border rounded-lg overflow-hidden'>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Email</TableHead>
                      <TableHead>Name</TableHead>
                      <TableHead>Company</TableHead>
                      <TableHead>Phone</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className='w-[100px]'>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {contacts.map((contact) => (
                      <TableRow
                        key={contact.id}
                        className='cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800'
                        onClick={() => navigate(`/contacts/${contact.id}`)}
                      >
                        <TableCell className='font-medium'>
                          {contact.email}
                        </TableCell>
                        <TableCell>{contact.name || '-'}</TableCell>
                        <TableCell>{contact.company || '-'}</TableCell>
                        <TableCell>{contact.phone || '-'}</TableCell>
                        <TableCell>
                          {contact.unsubscribed ? (
                            <Badge variant='destructive'>Unsubscribed</Badge>
                          ) : (
                            <Badge variant='default' className='bg-green-600'>
                              Active
                            </Badge>
                          )}
                        </TableCell>
                        <TableCell onClick={(e) => e.stopPropagation()}>
                          <Button
                            variant='ghost'
                            size='sm'
                            onClick={() => handleRemoveContactClick(contact.id)}
                            disabled={removingContactId === contact.id}
                          >
                            <UserMinus className='h-4 w-4 mr-2' />
                            Remove
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
};


