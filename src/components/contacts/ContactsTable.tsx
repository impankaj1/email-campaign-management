import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MoreVertical, Trash2, UserX, UserCheck, Mail } from 'lucide-react';

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { useConfirmDialog } from '../ui/confirm-dialog';
import type { Contact } from '../../types/contacts.types';
import { contactsService } from '../../services/contacts.service';
import { toast } from 'sonner';

interface ContactsTableProps {
  contacts: Contact[];
  organizationId: string;
  onUpdate: () => void;
}

export const ContactsTable: React.FC<ContactsTableProps> = ({
  contacts,
  organizationId,
  onUpdate,
}) => {
  const navigate = useNavigate();
  const [loadingContactId, setLoadingContactId] = useState<string | null>(null);
  const { confirm, ConfirmDialog } = useConfirmDialog();

  const handleDelete = async (contact: Contact) => {
    try {
      setLoadingContactId(contact.id);
      await contactsService.deleteContact(organizationId, contact.id);
      toast.success('Contact deleted successfully');
      onUpdate();
    } catch (error: any) {
      const message =
        error.response?.data?.detail || 'Failed to delete contact';
      toast.error(message);
    } finally {
      setLoadingContactId(null);
    }
  };

  const handleDeleteClick = (contact: Contact) => {
    confirm({
      title: 'Delete Contact',
      description: `Are you sure you want to delete ${contact.email}? This action cannot be undone.`,
      confirmText: 'Delete',
      variant: 'destructive',
      onConfirm: () => handleDelete(contact),
    });
  };

  const handleUnsubscribe = async (contact: Contact) => {
    try {
      setLoadingContactId(contact.id);
      await contactsService.unsubscribeContact(organizationId, contact.id);
      toast.success('Contact unsubscribed');
      onUpdate();
    } catch (error: any) {
      const message =
        error.response?.data?.detail || 'Failed to unsubscribe contact';
      toast.error(message);
    } finally {
      setLoadingContactId(null);
    }
  };

  const handleResubscribe = async (contact: Contact) => {
    try {
      setLoadingContactId(contact.id);
      await contactsService.resubscribeContact(organizationId, contact.id);
      toast.success('Contact resubscribed');
      onUpdate();
    } catch (error: any) {
      const message =
        error.response?.data?.detail || 'Failed to resubscribe contact';
      toast.error(message);
    } finally {
      setLoadingContactId(null);
    }
  };

  if (contacts.length === 0) {
    return (
      <div className='text-center py-12 border rounded-lg'>
        <Mail className='h-12 w-12 text-slate-400 mx-auto mb-4' />
        <h3 className='text-lg font-semibold text-slate-900 dark:text-white mb-2'>
          No contacts found
        </h3>
        <p className='text-slate-600 dark:text-slate-400'>
          Add your first contact to get started
        </p>
      </div>
    );
  }

  return (
    <>
      <ConfirmDialog />
      <div className='border rounded-lg overflow-hidden'>
        <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Email</TableHead>
            <TableHead>Name</TableHead>
            <TableHead>Company</TableHead>
            <TableHead>Phone</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Added</TableHead>
            <TableHead className='w-[50px]'></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {contacts.map((contact) => (
            <TableRow
              key={contact.id}
              className='cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800'
              onClick={() => navigate(`/contacts/${contact.id}`)}
            >
              <TableCell className='font-medium'>{contact.email}</TableCell>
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
              <TableCell className='text-sm text-slate-600'>
                {new Date(contact.created_at).toLocaleDateString()}
              </TableCell>
              <TableCell onClick={(e) => e.stopPropagation()}>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant='ghost'
                      size='sm'
                      className='h-8 w-8 p-0'
                      disabled={loadingContactId === contact.id}
                    >
                      <MoreVertical className='h-4 w-4' />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align='end'>
                    {contact.unsubscribed ? (
                      <DropdownMenuItem
                        onClick={() => handleResubscribe(contact)}
                      >
                        <UserCheck className='mr-2 h-4 w-4' />
                        Resubscribe
                      </DropdownMenuItem>
                    ) : (
                      <DropdownMenuItem
                        onClick={() => handleUnsubscribe(contact)}
                      >
                        <UserX className='mr-2 h-4 w-4' />
                        Unsubscribe
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuItem
                      onClick={() => handleDeleteClick(contact)}
                      className='text-red-600'
                    >
                      <Trash2 className='mr-2 h-4 w-4' />
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
    </>
  );
};
