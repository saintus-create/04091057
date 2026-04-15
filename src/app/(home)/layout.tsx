'use client';

import { Navbar, SearchTrigger } from '@/components/layout/navbar';
import { SearchDialog } from '@/components/layout/search-dialog';
import { ThemeProvider } from 'next-themes';
import { useState } from 'react';

export default function HomeLayout({ children }: { children: React.ReactNode }) {
  const [searchOpen, setSearchOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
        <Navbar />
        
        <main className="max-w-7xl mx-auto px-4 py-8">
          <SearchTrigger onPress={() => setSearchOpen(true)} />
          
          <div className="mt-8">
            {children}
          </div>
        </main>
        
        <SearchDialog 
          isOpen={searchOpen} 
          onClose={() => setSearchOpen(false)} 
        />
      </ThemeProvider>
    </div>
  );
}