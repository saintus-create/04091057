'use client';

import { useState } from 'react';
import { Button, Input, Card, CardHeader, CardBody, CardTitle, CardDescription, Badge } from '@heroui/react';
import { ExternalLink, Scale, BookOpen, FileText, Loader2 } from 'lucide-react';

interface DocketResult {
  id: number;
  absolute_url: string;
  case_name: string;
  case_name_full: string;
  docket_number: string;
  court: string;
  court_id: string;
  date_created: string;
  date_terminated: string | null;
  pacer_case_id: string | null;
  entries_count: number;
}

export function LegalSearchPanel() {
  const [searchQuery, setSearchQuery] = useState('');
  const [courtFilter, setCourtFilter] = useState('');
  const [results, setResults] = useState<DocketResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;

    setLoading(true);
    setError(null);

    try {
      let url = '/api/dockets?action=search&q=' + encodeURIComponent(searchQuery);
      
      if (courtFilter) {
        url += `&court=${encodeURIComponent(courtFilter)}`;
      }

      const response = await fetch(url);
      const data = await response.json();

      if (data.error) {
        setError(data.error);
      } else {
        setResults(data.results || []);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Search failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Scale className="h-5 w-5" />
          Legal Research
        </CardTitle>
        <CardDescription>
          Search CourtListener for case law, dockets, and legal topics
        </CardDescription>
      </CardHeader>
      <CardBody>
        <div className="space-y-4">
          <div className="flex gap-2">
            <div className="flex-1">
              <Input
                placeholder="Search cases, dockets, or legal topics..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              />
            </div>
            <Input
              placeholder="Court (e.g., scotus, ca9)"
              value={courtFilter}
              onChange={(e) => setCourtFilter(e.target.value)}
              className="w-48"
            />
            <Button onClick={handleSearch} isLoading={loading}>
              {loading ? 'Searching...' : 'Search'}
            </Button>
          </div>

          {error && (
            <div className="text-red-500 text-sm">{error}</div>
          )}

          {results.length === 0 && !loading ? (
            <div className="text-default-500 text-center py-8">
              Enter a search query to find legal cases
            </div>
          ) : (
            <div className="space-y-3 max-h-96 overflow-auto">
              {results.map((result) => (
                <Card key={result.id} className="hover:bg-default-100 transition-colors">
                  <CardBody className="pt-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="font-semibold mb-1">{result.case_name}</h3>
                        <p className="text-sm text-default-500 mb-2">
                          {result.docket_number} • {result.court}
                        </p>
                        <div className="flex gap-2 flex-wrap">
                          <Badge variant="flat">
                            {result.entries_count} entries
                          </Badge>
                          {result.pacer_case_id && (
                            <Badge variant="bordered">
                              PACER: {result.pacer_case_id}
                            </Badge>
                          )}
                        </div>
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
          )}
        </div>
      </CardBody>
    </Card>
  );
}
