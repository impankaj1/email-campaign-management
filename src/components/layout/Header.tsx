import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import { Button } from '../ui/button';
import { useAuth } from '../../contexts/AuthContext';

export const Header: React.FC = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className='sticky top-0 z-50 w-full border-b bg-white dark:bg-slate-900'>
      <div className='flex h-16 items-center px-4 sm:px-6 lg:px-8'>
        <Link
          to='/dashboard'
          className='flex items-center gap-2 font-semibold text-xl text-slate-900 dark:text-white hover:text-slate-700 dark:hover:text-slate-300 transition-colors'
        >
          <span className='text-2xl'>📧</span>
          <span>Inwren</span>
        </Link>

        <div className='ml-auto flex items-center gap-4'>
          <Button onClick={handleLogout} variant='outline' size='sm'>
            <LogOut className='mr-2 h-4 w-4' />
            Logout
          </Button>
        </div>
      </div>
    </header>
  );
};
