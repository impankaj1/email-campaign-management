import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Button } from '../components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../components/ui/card';
import {
  LogOut,
  Mail,
  Building2,
  Calendar,
  Users,
  ListFilter,
} from 'lucide-react';

export const DashboardPage: React.FC = () => {
  const { user, logout } = useAuth();

  return (
    <div className='min-h-screen bg-slate-50 dark:bg-slate-900'>
      <header className='bg-white dark:bg-slate-800 shadow'>
        <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center'>
          <h1 className='text-2xl font-bold text-slate-900 dark:text-white'>
            Dashboard
          </h1>
          <Button onClick={logout} variant='outline'>
            <LogOut className='mr-2 h-4 w-4' />
            Logout
          </Button>
        </div>
      </header>

      <main className='mx-auto px-4 sm:px-6 lg:px-8 py-8'>
        <div className='mb-8'>
          <h2 className='text-3xl font-bold text-slate-900 dark:text-white mb-2'>
            Welcome back{user?.full_name ? `, ${user.full_name}` : ''}!
          </h2>
          <p className='text-slate-600 dark:text-slate-400'>
            Here's what's happening with your email campaigns today.
          </p>
        </div>

        {/* Quick Actions */}
        <div className='grid gap-4 md:grid-cols-3 mb-8'>
          <Button
            variant='outline'
            className='h-24 flex flex-col items-center justify-center gap-2'
            onClick={() => (window.location.href = '/contacts')}
          >
            <Users className='h-6 w-6' />
            <span>Manage Contacts</span>
          </Button>
          <Button
            variant='outline'
            className='h-24 flex flex-col items-center justify-center gap-2'
            onClick={() => (window.location.href = '/contacts/lists')}
          >
            <ListFilter className='h-6 w-6' />
            <span>Contact Lists</span>
          </Button>
          <Button
            variant='outline'
            className='h-24 flex flex-col items-center justify-center gap-2'
            disabled
          >
            <Mail className='h-6 w-6' />
            <span>Create Campaign</span>
          </Button>
        </div>

        <div className='grid gap-6 md:grid-cols-2 lg:grid-cols-3 mb-8'>
          <Card>
            <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
              <CardTitle className='text-sm font-medium'>
                Total Campaigns
              </CardTitle>
              <Mail className='h-4 w-4 text-slate-600 dark:text-slate-400' />
            </CardHeader>
            <CardContent>
              <div className='text-2xl font-bold'>0</div>
              <p className='text-xs text-slate-600 dark:text-slate-400'>
                No campaigns yet
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
              <CardTitle className='text-sm font-medium'>
                Active Contacts
              </CardTitle>
              <Building2 className='h-4 w-4 text-slate-600 dark:text-slate-400' />
            </CardHeader>
            <CardContent>
              <div className='text-2xl font-bold'>0</div>
              <p className='text-xs text-slate-600 dark:text-slate-400'>
                No contacts yet
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
              <CardTitle className='text-sm font-medium'>
                Member Since
              </CardTitle>
              <Calendar className='h-4 w-4 text-slate-600 dark:text-slate-400' />
            </CardHeader>
            <CardContent>
              <div className='text-2xl font-bold'>
                {user?.created_at
                  ? new Date(user.created_at).toLocaleDateString()
                  : 'N/A'}
              </div>
              <p className='text-xs text-slate-600 dark:text-slate-400'>
                Account creation date
              </p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Account Information</CardTitle>
            <CardDescription>Your profile details</CardDescription>
          </CardHeader>
          <CardContent className='space-y-4'>
            <div>
              <p className='text-sm font-medium text-slate-600 dark:text-slate-400'>
                Email
              </p>
              <p className='text-base text-slate-900 dark:text-white'>
                {user?.email}
              </p>
            </div>
            {user?.full_name && (
              <div>
                <p className='text-sm font-medium text-slate-600 dark:text-slate-400'>
                  Full Name
                </p>
                <p className='text-base text-slate-900 dark:text-white'>
                  {user.full_name}
                </p>
              </div>
            )}
            <div>
              <p className='text-sm font-medium text-slate-600 dark:text-slate-400'>
                Account Status
              </p>
              <p className='text-base text-slate-900 dark:text-white'>
                {user?.is_active ? (
                  <span className='text-green-600 dark:text-green-400'>
                    Active
                  </span>
                ) : (
                  <span className='text-red-600 dark:text-red-400'>
                    Inactive
                  </span>
                )}
              </p>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
};
