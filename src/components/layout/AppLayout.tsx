import React, { useState } from 'react';
import { Menu } from 'lucide-react';
import { Button } from '../ui/button';
import { Sheet, SheetContent, SheetTrigger } from '../ui/sheet';
import { Header } from './Header';
import { Sidebar } from './Sidebar';

interface AppLayoutProps {
  children: React.ReactNode;
}

export const AppLayout: React.FC<AppLayoutProps> = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className='min-h-screen bg-slate-50 dark:bg-slate-900'>
      <Header />
      
      <div className='flex'>
        {/* Desktop Sidebar */}
        <aside className='hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 md:pt-16 border-r bg-white dark:bg-slate-900'>
          <Sidebar />
        </aside>

        {/* Mobile Sidebar */}
        <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
          <SheetTrigger asChild>
            <Button
              variant='ghost'
              size='icon'
              className='md:hidden fixed bottom-4 right-4 z-40 h-12 w-12 rounded-full shadow-lg bg-white dark:bg-slate-800'
            >
              <Menu className='h-6 w-6' />
            </Button>
          </SheetTrigger>
          <SheetContent side='left' className='w-64 p-0'>
            <div className='pt-6'>
              <Sidebar onNavigate={() => setSidebarOpen(false)} />
            </div>
          </SheetContent>
        </Sheet>

        {/* Main Content */}
        <main className='flex-1 md:pl-64'>
          <div className='container mx-auto px-4 sm:px-6 lg:px-8 py-8'>
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};
