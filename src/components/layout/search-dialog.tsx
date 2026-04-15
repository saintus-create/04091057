'use client';

import { Input, Button } from '@heroui/react';
import { Search, FileText, ArrowRight, X } from 'lucide-react';
import Link from 'next/link';
import { useState, useEffect, useRef } from 'react';

interface SearchResult {
  title: string;
  url: string;
}

const mockResults: SearchResult[] = [
  { title: 'Getting Started', url: '/docs' },
  { title: 'Design System', url: '/docs/design-system' },
  { title: 'Integrations', url: '/docs/integrations' },
];

interface SearchDialogProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SearchDialog({ isOpen, onClose }: SearchDialogProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>(mockResults);
  const inputRef = useRef<HTMLInputElement>(null);
  
  useEffect(() => {
    if (query.length > 0) {
      const filtered = mockResults.filter(r => 
        r.title.toLowerCase().includes(query.toLowerCase())
      );
      setResults(filtered);
    } else {
      setResults(mockResults);
    }
  }, [query]);
  
  // Keyboard shortcut
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        if (!isOpen) onClose();
      }
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-24">
      <div 
        className="absolute inset-0 bg-background/80 backdrop-blur-sm" 
        onClick={onClose}
      />
      <div className="relative w-full max-w-xl mx-4 bg-default border rounded-xl shadow-2xl overflow-hidden">
        <div className="p-4 border-b">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-foreground-400" size={18} />
            <Input
              ref={inputRef}
              autoFocus
              placeholder="Search docs..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full pl-10"
            />
          </div>
        </div>
        <div className="max-h-80 overflow-y-auto p-2">
          {results.length === 0 ? (
            <p className="text-center py-8 text-foreground-400">
              No results found
            </p>
          ) : (
            <div className="flex flex-col gap-1">
              {results.map((result) => (
                <Button
                  key={result.url}
                  variant="ghost"
                  className="w-full justify-start h-auto py-3 px-4"
                  onPress={() => {
                    window.location.href = result.url;
                    onClose();
                  }}
                >
                  <FileText className="mr-3 text-foreground-400" />
                  <span className="flex-1 text-left">{result.title}</span>
                  <ArrowRight className="opacity-40" size={16} />
                </Button>
              ))}
            </div>
          )}
        </div>
        <div className="p-3 border-t flex justify-between text-xs text-foreground-400">
          <span>↑↓ Navigate</span>
          <span>↵ Select</span>
          <span>Esc Close</span>
        </div>
      </div>
    </div>
  );
}