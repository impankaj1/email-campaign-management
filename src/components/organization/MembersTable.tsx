import React from 'react';
import { MoreVertical, Shield, User, Eye, Trash2 } from 'lucide-react';

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../ui/table';
import { Badge } from '../ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu';
import { Button } from '../ui/button';
import type { OrganizationMember } from '../../types/organization.types';

interface MembersTableProps {
  members: OrganizationMember[];
  onRemoveMember?: (memberId: string) => void;
  currentUserId?: string;
}

const getRoleIcon = (role: string) => {
  switch (role) {
    case 'owner':
    case 'admin':
      return <Shield className='h-4 w-4' />;
    case 'manager':
      return <User className='h-4 w-4' />;
    default:
      return <Eye className='h-4 w-4' />;
  }
};

const getRoleBadgeVariant = (role: string) => {
  switch (role) {
    case 'owner':
      return 'default';
    case 'admin':
      return 'default';
    case 'manager':
      return 'secondary';
    default:
      return 'outline';
  }
};

const getStatusBadgeVariant = (status: string) => {
  switch (status) {
    case 'active':
      return 'default';
    case 'invited':
      return 'secondary';
    case 'suspended':
      return 'destructive';
    default:
      return 'outline';
  }
};

export const MembersTable: React.FC<MembersTableProps> = ({
  members,
  onRemoveMember,
  currentUserId,
}) => {
  if (members.length === 0) {
    return (
      <div className='text-center py-12 text-slate-500'>
        <User className='h-12 w-12 mx-auto mb-2 text-slate-400' />
        <p>No team members yet</p>
      </div>
    );
  }

  return (
    <div className='border rounded-lg'>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Member</TableHead>
            <TableHead>Role</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Joined</TableHead>
            <TableHead className='w-[50px]'></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {members.map((member) => (
            <TableRow key={member.id}>
              <TableCell>
                <div>
                  <p className='font-medium'>
                    {member.user_full_name || 'No name'}
                  </p>
                  <p className='text-sm text-slate-500'>{member.user_email}</p>
                </div>
              </TableCell>
              <TableCell>
                <Badge
                  variant={getRoleBadgeVariant(member.role) as any}
                  className='gap-1'
                >
                  {getRoleIcon(member.role)}
                  {member.role.charAt(0).toUpperCase() + member.role.slice(1)}
                </Badge>
              </TableCell>
              <TableCell>
                <Badge variant={getStatusBadgeVariant(member.status) as any}>
                  {member.status.charAt(0).toUpperCase() +
                    member.status.slice(1)}
                </Badge>
              </TableCell>
              <TableCell>
                {member.joined_at
                  ? new Date(member.joined_at).toLocaleDateString()
                  : 'Pending'}
              </TableCell>
              <TableCell>
                {member.user_id !== currentUserId &&
                  member.role !== 'owner' && (
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant='ghost' size='sm'>
                          <MoreVertical className='h-4 w-4' />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align='end'>
                        <DropdownMenuItem
                          className='text-red-600'
                          onClick={() => onRemoveMember?.(member.id)}
                        >
                          <Trash2 className='h-4 w-4 mr-2' />
                          Remove Member
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
};
