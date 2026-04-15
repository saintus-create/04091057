'use client';

import { useState, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Button } from '@heroui/react';
import { Search, Menu, Sun, Moon } from 'lucide-react';
import { useTheme } from 'next-themes';

export function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { theme, setTheme } = useTheme();
  const pathname = usePathname();
  
  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  };

  return (
    <>
      <header className="sticky top-0 z-50 backdrop-blur-lg border-b bg-background/80">
        <div className="flex items-center justify-between h-14 px-4 max-w-7xl mx-auto">
          <div className="flex items-center gap-3">
            <span className="font-semibold text-lg">Antigravity</span>
            <Button
              isIconOnly
              variant="ghost"
              size="sm"
              className="lg:hidden"
              onPress={() => setIsMenuOpen(true)}
            >
              <Menu size={20} />
            </Button>
          </div>
          
          <div className="hidden lg:flex items-center gap-1">
            <Button
              variant="ghost"
              size="sm"
              className={pathname === '/' ? 'bg-default' : ''}
              onPress={() => window.location.href = '/'}
            >
              Home
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className={pathname === '/docs' ? 'bg-default' : ''}
              onPress={() => window.location.href = '/docs'}
            >
              Docs
            </Button>
          </div>
          
          <div className="flex items-center gap-2">
            <Button
              isIconOnly
              variant="ghost"
              size="sm"
              onPress={toggleTheme}
            >
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </Button>
            <Button
              isIconOnly
              variant="ghost"
              size="sm"
              onPress={() => window.open('https://github.com/2024-jan/04091057', '_blank')}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 0c-6.626 0-12 5.374-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.998.108-.781.417-1.305.76-1.605-2.665-.305-5.467-1.335-5.467-5.931 0-1.311.468-2.381 1.236-3.221-.124-.303-.539-1.527.12-3.176 0 0 1.008-.322 3.301 1.23.959-.267 1.983-.399 3.003-.404 1.02.005 2.044.137 3.004.404 2.291-1.552 3.297-1.23 3.297-1.23.656 1.649.241 2.873.117 3.176.765.84 1.232 1.91 1.232 3.221 0 4.609-2.807 5.624-5.475 5.925.42.362.81 1.096.81 2.206 0 1.606-.015 2.899-.015 3.286 0 .315.21.691.823.567 4.767-1.592 8.201-6.084 8.201-11.386 0-6.627-5.373-12-12-12z"/>
              </svg>
            </Button>
          </div>
        </div>
      </header>
      
      {/* Mobile Drawer - CSS only */}
      {isMenuOpen && (
        <>
          <div 
            className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm lg:hidden"
            onClick={() => setIsMenuOpen(false)}
          />
          <div className="fixed top-0 left-0 bottom-0 w-64 bg-background border-r z-50 lg:hidden animate-slide-in">
            <div className="p-4 border-b">
              <span className="font-semibold text-lg">Antigravity</span>
              <p className="text-sm text-foreground-400">Navigation</p>
            </div>
            <div className="p-4 flex flex-col gap-2">
              <Button
                variant="ghost"
                className="w-full justify-start"
                onPress={() => {
                  window.location.href = '/';
                  setIsMenuOpen(false);
                }}
              >
                Home
              </Button>
              <Button
                variant="ghost"
                className="w-full justify-start"
                onPress={() => {
                  window.location.href = '/docs';
                  setIsMenuOpen(false);
                }}
              >
                Docs
              </Button>
              <Button
                variant="ghost"
                className="w-full justify-start mt-4"
                onPress={() => setIsMenuOpen(false)}
              >
                Close
              </Button>
            </div>
          </div>
        </>
      )}
    </>
  );
}

export function SearchTrigger({ onPress }: { onPress: () => void }) {
  return (
    <Button
      variant="ghost"
      className="w-full max-w-xs justify-start text-foreground-400"
      onPress={onPress}
    >
      <Search className="mr-2" size={18} />
      Search...
      <span className="ml-auto text-xs opacity-60">⌘K</span>
    </Button>
  );
}