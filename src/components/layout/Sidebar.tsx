import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Home, Users, List, Mail, Settings } from 'lucide-react';

interface SidebarProps {
  onNavigate?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ onNavigate }) => {
  const location = useLocation();

  // Check if we're on a contact detail page or contacts list page
  const isContactsActive = () => {
    const path = location.pathname;
    return (
      path === '/contacts' ||
      (path.startsWith('/contacts/') && !path.startsWith('/contacts/lists'))
    );
  };

  return (
    <nav className='flex flex-col gap-1 p-4'>
      <NavLink
        to='/dashboard'
        onClick={onNavigate}
        className={({ isActive }) =>
          `flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
            isActive
              ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
              : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
          }`
        }
      >
        <Home className='h-5 w-5' />
        <span>Dashboard</span>
      </NavLink>

      <NavLink
        to='/organization'
        onClick={onNavigate}
        className={({ isActive }) =>
          `flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
            isActive
              ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
              : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
          }`
        }
      >
        <Settings className='h-5 w-5' />
        <span>Organization</span>
      </NavLink>

      <NavLink
        to='/contacts'
        onClick={onNavigate}
        className={() =>
          `flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
            isContactsActive()
              ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
              : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
          }`
        }
      >
        <Users className='h-5 w-5' />
        <span>Contacts</span>
      </NavLink>

      <NavLink
        to='/contacts/lists'
        onClick={onNavigate}
        className={({ isActive }) =>
          `flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
            isActive
              ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
              : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
          }`
        }
      >
        <List className='h-5 w-5' />
        <span>Lists</span>
      </NavLink>

      <NavLink
        to='/campaigns'
        onClick={onNavigate}
        className={({ isActive }) =>
          `flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
            isActive
              ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
              : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
          }`
        }
      >
        <Mail className='h-5 w-5' />
        <span>Campaigns</span>
      </NavLink>
    </nav>
  );
};
