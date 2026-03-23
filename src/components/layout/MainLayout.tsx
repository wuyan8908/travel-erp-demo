'use client';

import { useState, useEffect } from 'react';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import MockModeBadge from './MockModeBadge';
import { User } from '@/types';

interface MainLayoutProps {
  children: React.ReactNode;
}

export default function MainLayout({ children }: MainLayoutProps) {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    // Get user info from localStorage or API
    const token = localStorage.getItem('token');
    if (token) {
      // In a real app, you would decode the JWT or fetch user info
      // For now, we'll use a placeholder
      setUser({
        id: '1',
        name: 'Admin User',
        email: 'admin@example.com',
        role: 'ADMIN',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
    }
  }, []);

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <Sidebar />

      {/* Main content */}
      <div className="flex flex-1 flex-col overflow-hidden">
        <TopBar user={user || undefined} />

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-6">
          <MockModeBadge />
          {children}
        </main>
      </div>
    </div>
  );
}
