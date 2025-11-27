import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Mail,
  Phone,
  Building2,
  Edit,
  Trash2,
  CheckCircle,
  XCircle,
  List as ListIcon,
} from 'lucide-react';

import { Button } from '../components/ui/button';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { EditContactDialog } from '../components/contacts/EditContactDialog';
import { useConfirmDialog } from '../components/ui/confirm-dialog';
import { contactsService } from '../services/contacts.service';
import type { Contact, ContactList } from '../types/contacts.types';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'sonner';

export const ContactDetailPage: React.FC = () => {
  const { contactId } = useParams<{ contactId: string }>();
  const { organizationId } = useAuth();
  const navigate = useNavigate();
  const [contact, setContact] = useState<Contact | null>(null);
  const [lists, setLists] = useState<ContactList[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);
  const { confirm, ConfirmDialog } = useConfirmDialog();

  const fetchContact = async () => {
    if (!organizationId || !contactId) return;

    try {
      setIsLoading(true);
      const [contactData, allLists] = await Promise.all([
        contactsService.getContact(organizationId, contactId),
        contactsService.getLists(organizationId),
      ]);
      setContact(contactData);
      setLists(allLists);
    } catch (error: any) {
      const message = error.response?.data?.detail || 'Failed to load contact';
      toast.error(message);
      navigate('/contacts');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchContact();
  }, [organizationId, contactId]);

  const handleDelete = async () => {
    if (!organizationId || !contactId) return;

    try {
      setIsDeleting(true);
      await contactsService.deleteContact(organizationId, contactId);
      toast.success('Contact deleted successfully');
      navigate('/contacts');
    } catch (error: any) {
      const message =
        error.response?.data?.detail || 'Failed to delete contact';
      toast.error(message);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleDeleteClick = () => {
    confirm({
      title: 'Delete Contact',
      description: 'Are you sure you want to delete this contact? This action cannot be undone.',
      confirmText: 'Delete',
      variant: 'destructive',
      onConfirm: handleDelete,
    });
  };

  const handleToggleSubscription = async () => {
    if (!organizationId || !contactId || !contact) return;

    try {
      if (contact.unsubscribed) {
        await contactsService.resubscribeContact(organizationId, contactId);
        toast.success('Contact resubscribed successfully');
      } else {
        await contactsService.unsubscribeContact(organizationId, contactId);
        toast.success('Contact unsubscribed successfully');
      }
      fetchContact();
    } catch (error: any) {
      const message =
        error.response?.data?.detail || 'Failed to update subscription status';
      toast.error(message);
    }
  };

  if (isLoading) {
    return (
      <div className='flex items-center justify-center py-12'>
        <div className='text-center'>
          <div className='inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-current border-r-transparent'></div>
          <p className='mt-4 text-slate-600 dark:text-slate-400'>
            Loading contact...
          </p>
        </div>
      </div>
    );
  }

  if (!contact) {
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
            onClick={() => navigate('/contacts')}
          >
            <ArrowLeft className='h-4 w-4 mr-2' />
            Back to Contacts
          </Button>
          <div>
            <h1 className='text-3xl font-bold text-slate-900 dark:text-white'>
              {contact.name || 'Unnamed Contact'}
            </h1>
            <p className='text-sm text-slate-600 dark:text-slate-400'>
              Contact Details
            </p>
          </div>
        </div>
        <div className='flex gap-2'>
          <EditContactDialog
            contact={contact}
            organizationId={organizationId || ''}
            onSuccess={fetchContact}
            trigger={
              <Button variant='outline' disabled={!organizationId}>
                <Edit className='h-4 w-4 mr-2' />
                Edit
              </Button>
            }
          />
          <Button
            variant='destructive'
            onClick={handleDeleteClick}
            disabled={isDeleting || !organizationId}
          >
            <Trash2 className='h-4 w-4 mr-2' />
            Delete
          </Button>
        </div>
      </div>

      <div className='grid gap-6 md:grid-cols-2'>
          {/* Contact Information */}
          <Card>
            <CardHeader>
              <CardTitle>Contact Information</CardTitle>
            </CardHeader>
            <CardContent className='space-y-4'>
              <div className='flex items-start gap-3'>
                <Mail className='h-5 w-5 text-slate-400 mt-0.5' />
                <div>
                  <p className='text-sm font-medium text-slate-500'>Email</p>
                  <p className='text-base text-slate-900 dark:text-white'>
                    {contact.email}
                  </p>
                </div>
              </div>

              {contact.phone && (
                <div className='flex items-start gap-3'>
                  <Phone className='h-5 w-5 text-slate-400 mt-0.5' />
                  <div>
                    <p className='text-sm font-medium text-slate-500'>Phone</p>
                    <p className='text-base text-slate-900 dark:text-white'>
                      {contact.phone}
                    </p>
                  </div>
                </div>
              )}

              {contact.company && (
                <div className='flex items-start gap-3'>
                  <Building2 className='h-5 w-5 text-slate-400 mt-0.5' />
                  <div>
                    <p className='text-sm font-medium text-slate-500'>
                      Company
                    </p>
                    <p className='text-base text-slate-900 dark:text-white'>
                      {contact.company}
                    </p>
                  </div>
                </div>
              )}

              <div className='pt-4 border-t'>
                <div className='flex items-center justify-between'>
                  <div className='flex items-center gap-2'>
                    {contact.unsubscribed ? (
                      <XCircle className='h-5 w-5 text-red-500' />
                    ) : (
                      <CheckCircle className='h-5 w-5 text-green-500' />
                    )}
                    <span className='text-sm font-medium'>
                      {contact.unsubscribed ? 'Unsubscribed' : 'Active'}
                    </span>
                  </div>
                  <Button
                    variant='outline'
                    size='sm'
                    onClick={handleToggleSubscription}
                  >
                    {contact.unsubscribed ? 'Resubscribe' : 'Unsubscribe'}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Lists */}
          <Card>
            <CardHeader>
              <div className='flex items-center justify-between'>
                <CardTitle>Lists</CardTitle>
                <Badge variant='secondary'>
                  {lists.length} {lists.length === 1 ? 'list' : 'lists'}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              {lists.length === 0 ? (
                <div className='text-center py-8'>
                  <ListIcon className='h-12 w-12 text-slate-400 mx-auto mb-3' />
                  <p className='text-slate-600 dark:text-slate-400'>
                    Not in any lists yet
                  </p>
                </div>
              ) : (
                <div className='space-y-2'>
                  {lists.map((list) => (
                    <Link
                      key={list.id}
                      to={`/contacts/lists/${list.id}`}
                      className='block p-3 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors'
                    >
                      <div className='flex items-center justify-between'>
                        <div>
                          <p className='font-medium text-slate-900 dark:text-white'>
                            {list.name}
                          </p>
                          {list.description && (
                            <p className='text-sm text-slate-600 dark:text-slate-400'>
                              {list.description}
                            </p>
                          )}
                        </div>
                        <Badge variant='outline'>
                          {list.contact_count || 0} contacts
                        </Badge>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
};

