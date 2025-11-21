import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, Users, List, Mail, Settings } from 'lucide-react';
import { cn } from '../../lib/utils';

interface NavItem {
  to: string;
  icon: React.ReactNode;
  label: string;
  disabled?: boolean;
}

const navItems: NavItem[] = [
  {
    to: '/dashboard',
    icon: <Home className='h-5 w-5' />,
    label: 'Dashboard',
  },
  {
    to: '/contacts',
    icon: <Users className='h-5 w-5' />,
    label: 'Contacts',
  },
  {
    to: '/contacts/lists',
    icon: <List className='h-5 w-5' />,
    label: 'Lists',
  },
  {
    to: '/campaigns',
    icon: <Mail className='h-5 w-5' />,
    label: 'Campaigns',
    disabled: true,
  },
  {
    to: '/settings',
    icon: <Settings className='h-5 w-5' />,
    label: 'Settings',
    disabled: true,
  },
];

interface SidebarProps {
  onNavigate?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ onNavigate }) => {
  return (
    <nav className='flex flex-col gap-1 p-4'>
      {navItems.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          onClick={item.disabled ? (e) => e.preventDefault() : onNavigate}
          className={({ isActive }) =>
            cn(
              'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
              isActive
                ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-white',
              item.disabled &&
                'opacity-50 cursor-not-allowed hover:bg-transparent dark:hover:bg-transparent'
            )
          }
        >
          {item.icon}
          <span>{item.label}</span>
          {item.disabled && (
            <span className='ml-auto text-xs text-slate-400'>(Soon)</span>
          )}
        </NavLink>
      ))}
    </nav>
  );
};
