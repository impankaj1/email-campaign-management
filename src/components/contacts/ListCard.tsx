import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MoreVertical, Trash2, Users } from 'lucide-react';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../ui/card';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { useConfirmDialog } from '../ui/confirm-dialog';
import type { ContactList } from '../../types/contacts.types';
import { contactsService } from '../../services/contacts.service';
import { toast } from 'sonner';

interface ListCardProps {
  list: ContactList;
  organizationId: string;
  onDelete: () => void;
}

export const ListCard: React.FC<ListCardProps> = ({
  list,
  organizationId,
  onDelete,
}) => {
  const navigate = useNavigate();
  const [isDeleting, setIsDeleting] = useState(false);
  const { confirm, ConfirmDialog } = useConfirmDialog();

  const handleDelete = async () => {
    try {
      setIsDeleting(true);
      await contactsService.deleteList(organizationId, list.id);
      toast.success('List deleted successfully');
      onDelete();
    } catch (error: any) {
      const message = error.response?.data?.detail || 'Failed to delete list';
      toast.error(message);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleDeleteClick = () => {
    confirm({
      title: 'Delete List',
      description: `Are you sure you want to delete "${list.name}"? This will not delete the contacts in this list.`,
      confirmText: 'Delete',
      variant: 'destructive',
      onConfirm: handleDelete,
    });
  };

  const handleViewContacts = () => {
    navigate(`/contacts/lists/${list.id}`);
  };

  return (
    <>
      <ConfirmDialog />
      <Card
        className='hover:shadow-lg transition-shadow cursor-pointer'
        onClick={handleViewContacts}
      >
        <CardHeader className='flex flex-row items-start justify-between space-y-0'>
          <div className='flex-1'>
            <CardTitle className='text-lg'>{list.name}</CardTitle>
            {list.description && (
              <CardDescription className='mt-1.5'>
                {list.description}
              </CardDescription>
            )}
          </div>
          <div onClick={(e) => e.stopPropagation()}>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant='ghost' size='sm' className='h-8 w-8 p-0'>
                  <MoreVertical className='h-4 w-4' />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align='end'>
                <DropdownMenuItem onClick={handleViewContacts}>
                  <Users className='mr-2 h-4 w-4' />
                  View Details
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={handleDeleteClick}
                  disabled={isDeleting}
                >
                  <Trash2 className='mr-2 h-4 w-4' />
                  {isDeleting ? 'Deleting...' : 'Delete'}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </CardHeader>
        <CardContent>
          <div className='flex items-center justify-between'>
            <div className='flex items-center gap-2'>
              <Users className='h-4 w-4 text-slate-500' />
              <span className='text-sm text-slate-600 dark:text-slate-400'>
                {list.contact_count || 0} contacts
              </span>
            </div>
            <Badge variant='secondary' className='text-xs'>
              {new Date(list.created_at).toLocaleDateString()}
            </Badge>
          </div>
        </CardContent>
      </Card>
    </>
  );
};
