'use client';

import { useState, useEffect } from 'react';
import { Button, Input, Select, SelectItem, SelectTrigger, SelectValue, Card, CardHeader, CardBody, CardTitle, CardDescription, Badge } from '@heroui/react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { ExternalLink, Search, Filter, Loader2, Gavel } from 'lucide-react';

interface Court {
  id: string;
  full_name: string;
  short_name: string;
  url: string;
  citation_string: string;
  jurisdiction: string;
}

interface CaseResult {
  id: number;
  absolute_url: string;
  case_name: string;
  case_name_full: string;
  court: string;
  date_filed: string;
  docket: string;
  plain_text: string;
}

const JURISDICTION_LABELS: Record<string, string> = {
  F: 'Federal Appellate',
  S: 'Federal District (Trial)',
  O: 'Supreme Court',
  P: 'Territorial',
  L: 'State Lower',
  A: 'State Appellate',
};

export function CaseBrowser() {
  const [courts, setCourts] = useState<Court[]>([]);
  const [courtsLoading, setCourtsLoading] = useState(false);
  const [selectedCourt, setSelectedCourt] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');
  const [jurisdictionFilter, setJurisdictionFilter] = useState<string>('all');
  const [results, setResults] = useState<CaseResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchCourts();
  }, []);

  const fetchCourts = async () => {
    setCourtsLoading(true);
    try {
      const response = await fetch('/api/courts');
      const data = await response.json();
      setCourts(data.courts || []);
    } catch (err) {
      console.error('Failed to fetch courts:', err);
    } finally {
      setCourtsLoading(false);
    }
  };

  const handleSearch = async () => {
    if (!searchQuery.trim() && !selectedCourt) return;

    setLoading(true);
    setError(null);

    try {
      let url = '/api/dockets?action=search';
      
      if (searchQuery) {
        url += `&case_name=${encodeURIComponent(searchQuery)}`;
      }
      
      if (selectedCourt) {
        url += `&court=${encodeURIComponent(selectedCourt)}`;
      }

      const response = await fetch(url);
      const data = await response.json();

      if (data.error) {
        setError(data.error);
      } else {
        setResults(data.results || []);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Case search failed');
    } finally {
      setLoading(false);
    }
  };

  const filteredCourts = jurisdictionFilter === 'all' 
    ? courts 
    : courts.filter(c => c.jurisdiction === jurisdictionFilter);

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Gavel className="h-5 w-5" />
          Case Browser
        </CardTitle>
        <CardDescription>
          Browse and search cases by court and jurisdiction
        </CardDescription>
      </CardHeader>
      <CardBody>
        <div className="space-y-4">
          {/* Filters */}
          <div className="flex gap-2 flex-wrap">
            <div className="flex-1 min-w-48">
              <Input
                placeholder="Search by case name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              />
            </div>
            
            <Select 
              value={jurisdictionFilter} 
              onChange={(e) => setJurisdictionFilter(e.target.value)}
            >
              <SelectTrigger>
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Jurisdiction" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Jurisdictions</SelectItem>
                {Object.entries(JURISDICTION_LABELS).map(([key, label]) => (
                  <SelectItem key={key} value={key}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Button onClick={handleSearch} isLoading={loading}>
              {loading ? 'Searching...' : 'Search'}
            </Button>
          </div>

          {/* Court Selector */}
          <div>
            <p className="text-sm font-medium mb-2">Select Court:</p>
            {courtsLoading ? (
              <div className="flex items-center justify-center py-4">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span className="ml-2 text-sm text-default-500">Loading courts...</span>
              </div>
            ) : (
              <ScrollArea className="h-48 border rounded-md p-2">
                <div className="space-y-1">
                  {filteredCourts.map((court) => (
                    <Button
                      key={court.id}
                      variant={selectedCourt === court.id ? 'solid' : 'light'}
                      size="sm"
                      className="w-full justify-start"
                      onClick={() => setSelectedCourt(court.id)}
                    >
                      <div className="flex flex-col items-start">
                        <span className="font-medium">{court.short_name}</span>
                        <span className="text-xs text-default-500 truncate max-w-64">
                          {court.full_name}
                        </span>
                      </div>
                    </Button>
                  ))}
                </div>
              </ScrollArea>
            )}
          </div>

          {error && (
            <div className="text-red-500 text-sm">{error}</div>
          )}

          <Separator />

          {/* Results */}
          {results.length === 0 && !loading ? (
            <div className="text-default-500 text-center py-8">
              Select a court or enter search terms to browse cases
            </div>
          ) : (
            <ScrollArea className="h-96">
              <div className="space-y-3">
                {results.map((result) => (
                  <Card key={result.id} className="hover:bg-default-100 transition-colors">
                    <CardBody className="pt-4">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h3 className="font-semibold mb-1">{result.case_name}</h3>
                          <p className="text-sm text-default-500 mb-2">
                            {result.docket} • {result.court}
                          </p>
                          {result.date_filed && (
                            <Badge>
                              Filed: {new Date(result.date_filed).toLocaleDateString()}
                            </Badge>
                          )}
                        </div>
                        <Button 
                          isIconOnly 
                          size="sm" 
                          variant="light"
                          as="a"
                          href={`https://www.courtlistener.com${result.absolute_url}`}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <ExternalLink className="h-4 w-4" />
                        </Button>
                      </div>
                    </CardBody>
                  </Card>
                ))}
              </div>
            </ScrollArea>
          )}
        </div>
      </CardBody>
    </Card>
  );
}
