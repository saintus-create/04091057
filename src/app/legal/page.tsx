'use client';

import { useState, useEffect } from 'react';
import { Button, Input, Card, CardHeader, CardTitle, CardDescription } from '@heroui/react';
import { ExternalLink, Scale, BookOpen, Gavel, Loader2 } from 'lucide-react';

export default function LegalHubPage() {
  const [activeTab, setActiveTab] = useState<'search' | 'citations' | 'browse'>('search');
  
  return (
    <div className="container mx-auto py-8 space-y-8 max-w-6xl">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <Scale className="h-8 w-8" />
          Legal Research Hub
        </h1>
        <p className="text-gray-500">
          Comprehensive legal research tools powered by CourtListener API
        </p>
      </div>

      {/* Tab Navigation */}
      <div className="flex gap-2 border-b pb-2">
        <Button 
          variant={activeTab === 'search' ? 'ghost' : 'solid'}
          onClick={() => setActiveTab('search')}
        >
          <Scale className="h-4 w-4 mr-2" />
          Legal Search
        </Button>
        <Button 
          variant={activeTab === 'citations' ? 'ghost' : 'solid'}
          onClick={() => setActiveTab('citations')}
        >
          <BookOpen className="h-4 w-4 mr-2" />
          Citation Lookup
        </Button>
        <Button 
          variant={activeTab === 'browse' ? 'ghost' : 'solid'}
          onClick={() => setActiveTab('browse')}
        >
          <Gavel className="h-4 w-4 mr-2" />
          Case Browser
        </Button>
      </div>

      {/* Tab Content */}
      {activeTab === 'search' && <LegalSearchPanel />}
      {activeTab === 'citations' && <CitationViewer />}
      {activeTab === 'browse' && <CaseBrowser />}
    </div>
  );
}

function LegalSearchPanel() {
  const [searchQuery, setSearchQuery] = useState('');
  const [courtFilter, setCourtFilter] = useState('');
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    setLoading(true);
    setError(null);
    try {
      let url = '/api/dockets?action=search&q=' + encodeURIComponent(searchQuery);
      if (courtFilter) url += `&court=${encodeURIComponent(courtFilter)}`;
      const response = await fetch(url);
      const data = await response.json();
      if (data.error) setError(data.error);
      else setResults(data.results || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Search failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Legal Search</CardTitle>
        <CardDescription>Search CourtListener for cases and dockets</CardDescription>
      </CardHeader>
      <div className="p-4">
        <div className="flex gap-2 mb-4">
          <Input
            placeholder="Search..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            className="flex-1"
          />
          <Input
            placeholder="Court (e.g., scotus)"
            value={courtFilter}
            onChange={(e) => setCourtFilter(e.target.value)}
            className="w-48"
          />
          <Button onClick={handleSearch} isLoading={loading}>
            Search
          </Button>
        </div>
        {error && <div className="text-red-500 mb-4">{error}</div>}
        <ResultsList results={results} loading={loading} emptyMessage="Enter a search query" />
      </div>
    </Card>
  );
}

function CitationViewer() {
  const [citationInput, setcitationInput] = useState('');
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async () => {
    if (!citationInput.trim()) return;
    setLoading(true);
    setError(null);
    try {
      let url = '/api/citations?action=search&cite=' + encodeURIComponent(citationInput);
      const response = await fetch(url);
      const data = await response.json();
      if (data.error) setError(data.error);
      else setResults(data.results || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Search failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Citation Lookup</CardTitle>
        <CardDescription>Find cases by Bluebook citation</CardDescription>
      </CardHeader>
      <div className="p-4">
        <div className="flex gap-2 mb-4">
          <Input
            placeholder="e.g., 347 U.S. 400"
            value={citationInput}
            onChange={(e) => setcitationInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            className="flex-1"
          />
          <Button onClick={handleSearch} isLoading={loading}>
            Search
          </Button>
        </div>
        {error && <div className="text-red-500 mb-4">{error}</div>}
        <ResultsList results={results} loading={loading} emptyMessage="Enter a citation" />
      </div>
    </Card>
  );
}

function CaseBrowser() {
  const [courts, setCourts] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/courts').then(r => r.json()).then(d => setCourts(d.courts || [])).catch(() => {});
  }, []);

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    setLoading(true);
    setError(null);
    try {
      let url = '/api/dockets?action=search&case_name=' + encodeURIComponent(searchQuery);
      const response = await fetch(url);
      const data = await response.json();
      if (data.error) setError(data.error);
      else setResults(data.results || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Search failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Case Browser</CardTitle>
        <CardDescription>Browse cases by court</CardDescription>
      </CardHeader>
      <div className="p-4">
        <div className="flex gap-2 mb-4">
          <Input
            placeholder="Search by case name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            className="flex-1"
          />
          <Button onClick={handleSearch} isLoading={loading}>
            Search
          </Button>
        </div>
        {error && <div className="text-red-500 mb-4">{error}</div>}
        <div className="mb-4">
          <p className="text-sm font-medium mb-2">Available Courts:</p>
          <div className="flex flex-wrap gap-2 max-h-32 overflow-auto">
            {courts.slice(0, 50).map(court => (
              <Button key={court.id} size="sm" variant="ghost" className="text-xs">
                {court.short_name}
              </Button>
            ))}
          </div>
        </div>
        <ResultsList results={results} loading={loading} emptyMessage="Select a court or search" />
      </div>
    </Card>
  );
}

function ResultsList({ results, loading, emptyMessage }: { results: any[]; loading: boolean; emptyMessage: string }) {
  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="h-6 w-6 animate-spin" />
        <span className="ml-2">Searching...</span>
      </div>
    );
  }

  if (results.length === 0) {
    return <div className="text-gray-500 text-center py-8">{emptyMessage}</div>;
  }

  return (
    <div className="space-y-3 max-h-96 overflow-auto">
      {results.map((result, idx) => (
        <Card key={result.id || idx}>
          <div className="p-4">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="font-semibold">{result.case_name}</h3>
                <p className="text-sm text-gray-500">{result.docket_number || result.docket} • {result.court}</p>
              </div>
              <Button isIconOnly size="sm" variant="ghost" as="a" href={`https://www.courtlistener.com${result.absolute_url}`} target="_blank">
                <ExternalLink className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}
