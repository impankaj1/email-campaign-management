import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, Users, Globe, Plus, Loader2 } from 'lucide-react';

import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Badge } from '../components/ui/badge';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { useAuth } from '../contexts/AuthContext';
import { organizationService } from '../services/organization.service';
import { domainService } from '../services/domain.service';
import { MembersTable } from '../components/organization/MembersTable';
import { InviteMemberDialog } from '../components/organization/InviteMemberDialog';
import { DomainCard } from '../components/organization/DomainCard';
import { AddDomainDialog } from '../components/organization/AddDomainDialog';
import { useConfirmDialog } from '../components/ui/confirm-dialog';
import type { Organization, OrganizationMember } from '../types/organization.types';
import type { Domain } from '../types/domain.types';
import { toast } from 'sonner';

export const OrganizationSettingsPage: React.FC = () => {
  const { organizationId, user } = useAuth();
  const navigate = useNavigate();
  const { confirm, ConfirmDialog } = useConfirmDialog();

  const [organization, setOrganization] = useState<Organization | null>(null);
  const [members, setMembers] = useState<OrganizationMember[]>([]);
  const [domains, setDomains] = useState<Domain[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showInviteDialog, setShowInviteDialog] = useState(false);
  const [showAddDomainDialog, setShowAddDomainDialog] = useState(false);

  const [orgName, setOrgName] = useState('');
  const [isSavingName, setIsSavingName] = useState(false);

  useEffect(() => {
    if (organizationId) {
      fetchData();
    } else {
      navigate('/');
    }
  }, [organizationId, navigate]);

  const fetchData = async () => {
    if (!organizationId) return;

    try {
      setIsLoading(true);
      const [orgData, membersData, domainsData] = await Promise.all([
        organizationService.getOrganization(organizationId),
        organizationService.getOrganizationMembers(organizationId),
        domainService.getDomains(organizationId),
      ]);

      setOrganization(orgData);
      setOrgName(orgData.name);
      setMembers(membersData);
      setDomains(domainsData);
    } catch (error: any) {
      toast.error('Failed to load organization data');
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateName = async () => {
    if (!organizationId || !orgName.trim()) return;

    try {
      setIsSavingName(true);
      await organizationService.updateOrganization(organizationId, {
        name: orgName,
      });
      toast.success('Organization name updated');
      fetchData();
    } catch (error: any) {
      toast.error('Failed to update organization name');
    } finally {
      setIsSavingName(false);
    }
  };


  const handleSetPrimaryDomain = async (domainId: string) => {
    if (!organizationId) return;

    confirm({
      title: 'Set Primary Domain',
      description: 'Are you sure you want to set this as the primary domain?',
      confirmText: 'Set as Primary',
      onConfirm: async () => {
        try {
          await domainService.setPrimaryDomain(organizationId, domainId);
          toast.success('Primary domain updated');
          fetchData();
        } catch (error: any) {
          toast.error('Failed to set primary domain');
        }
      },
    });
  };

  const handleRegenerateDKIM = async (domainId: string) => {
    if (!organizationId) return;

    confirm({
      title: 'Regenerate DKIM Keys',
      description:
        'This will generate new DKIM keys. You will need to update your DNS records. Continue?',
      confirmText: 'Regenerate',
      variant: 'destructive',
      onConfirm: async () => {
        try {
          await domainService.regenerateDKIM(organizationId, domainId);
          toast.success('DKIM keys regenerated');
          fetchData();
        } catch (error: any) {
          toast.error('Failed to regenerate DKIM keys');
        }
      },
    });
  };

  const handleDeleteDomain = async (domainId: string) => {
    if (!organizationId) return;

    confirm({
      title: 'Delete Domain',
      description: 'Are you sure you want to delete this domain? This action cannot be undone.',
      confirmText: 'Delete',
      variant: 'destructive',
      onConfirm: async () => {
        try {
          await domainService.deleteDomain(organizationId, domainId);
          toast.success('Domain deleted');
          fetchData();
        } catch (error: any) {
          toast.error('Failed to delete domain');
        }
      },
    });
  };

  const handleRemoveMember = async () => {
    confirm({
      title: 'Remove Member',
      description: 'Are you sure you want to remove this member from the organization?',
      confirmText: 'Remove',
      variant: 'destructive',
      onConfirm: () => {
        // TODO: Implement remove member API call when available
        toast.info('Remove member functionality coming soon');
      },
    });
  };

  if (isLoading) {
    return (
      <div className='flex items-center justify-center h-96'>
        <Loader2 className='h-8 w-8 animate-spin text-slate-400' />
      </div>
    );
  }

  if (!organization) {
    return (
      <div className='text-center py-12'>
        <p className='text-slate-500'>Organization not found</p>
      </div>
    );
  }

  return (
    <div className='space-y-6'>
      <div>
        <h1 className='text-3xl font-bold'>Organization Settings</h1>
        <p className='text-slate-500 mt-1'>
          Manage your organization, team members, and domains
        </p>
      </div>

      <Tabs defaultValue='general' className='space-y-6'>
        <TabsList>
          <TabsTrigger value='general'>
            <Building2 className='h-4 w-4 mr-2' />
            General
          </TabsTrigger>
          <TabsTrigger value='members'>
            <Users className='h-4 w-4 mr-2' />
            Team Members
          </TabsTrigger>
          <TabsTrigger value='domains'>
            <Globe className='h-4 w-4 mr-2' />
            Domains
          </TabsTrigger>
        </TabsList>

        {/* General Tab */}
        <TabsContent value='general' className='space-y-6'>
          <Card>
            <CardHeader>
              <CardTitle>Organization Details</CardTitle>
              <CardDescription>
                Basic information about your organization
              </CardDescription>
            </CardHeader>
            <CardContent className='space-y-4'>
              <div className='space-y-2'>
                <Label htmlFor='name'>Organization Name</Label>
                <div className='flex gap-2'>
                  <Input
                    id='name'
                    value={orgName}
                    onChange={(e) => setOrgName(e.target.value)}
                  />
                  <Button
                    onClick={handleUpdateName}
                    disabled={isSavingName || orgName === organization.name}
                  >
                    {isSavingName ? 'Saving...' : 'Save'}
                  </Button>
                </div>
              </div>

              <div className='space-y-2'>
                <Label>Organization Slug</Label>
                <Input value={organization.slug} disabled />
              </div>

              <div className='grid grid-cols-2 gap-4'>
                <div className='space-y-2'>
                  <Label>Plan</Label>
                  <Badge variant='default' className='text-sm'>
                    {organization.plan.toUpperCase()}
                  </Badge>
                </div>

                <div className='space-y-2'>
                  <Label>Status</Label>
                  <Badge
                    variant={
                      organization.status === 'active' ? 'default' : 'secondary'
                    }
                    className='text-sm'
                  >
                    {organization.status.toUpperCase()}
                  </Badge>
                </div>
              </div>

              <div className='space-y-2'>
                <Label>Created</Label>
                <p className='text-sm text-slate-500'>
                  {new Date(organization.created_at).toLocaleDateString()}
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Members Tab */}
        <TabsContent value='members' className='space-y-6'>
          <div className='flex items-center justify-between'>
            <div>
              <h2 className='text-xl font-semibold'>Team Members</h2>
              <p className='text-sm text-slate-500'>
                Manage who has access to your organization
              </p>
            </div>
            <Button onClick={() => setShowInviteDialog(true)}>
              <Plus className='h-4 w-4 mr-2' />
              Invite Member
            </Button>
          </div>

          <MembersTable
            members={members}
            onRemoveMember={handleRemoveMember}
            currentUserId={user?.id}
          />
        </TabsContent>

        {/* Domains Tab */}
        <TabsContent value='domains' className='space-y-6'>
          <div className='flex items-center justify-between'>
            <div>
              <h2 className='text-xl font-semibold'>Custom Domains</h2>
              <p className='text-sm text-slate-500'>
                Add and verify domains for sending emails
              </p>
            </div>
            <Button onClick={() => setShowAddDomainDialog(true)}>
              <Plus className='h-4 w-4 mr-2' />
              Add Domain
            </Button>
          </div>

          {domains.length === 0 ? (
            <Card>
              <CardContent className='py-12 text-center'>
                <Globe className='h-12 w-12 mx-auto mb-2 text-slate-400' />
                <p className='text-slate-500'>No domains added yet</p>
                <Button
                  variant='outline'
                  className='mt-4'
                  onClick={() => setShowAddDomainDialog(true)}
                >
                  Add Your First Domain
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className='grid gap-4'>
              {domains.map((domain) => (
                <DomainCard
                  key={domain.id}
                  domain={domain}
                  organizationId={organizationId || ''}
                  onSetPrimary={handleSetPrimaryDomain}
                  onRegenerateDKIM={handleRegenerateDKIM}
                  onDelete={handleDeleteDomain}
                  onRefresh={fetchData}
                />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      <InviteMemberDialog
        open={showInviteDialog}
        onOpenChange={setShowInviteDialog}
        organizationId={organizationId || ''}
        onSuccess={fetchData}
      />

      <AddDomainDialog
        open={showAddDomainDialog}
        onOpenChange={setShowAddDomainDialog}
        organizationId={organizationId || ''}
        onSuccess={fetchData}
      />

      <ConfirmDialog />
    </div>
  );
};
