'use client';

import { useState } from 'react';
import { Button, Input, Card, CardHeader, CardBody, CardTitle, CardDescription, Badge } from '@heroui/react';
import { ExternalLink, BookOpen, Copy, Check, Loader2 } from 'lucide-react';

interface CitationResult {
  id: number;
  absolute_url: string;
  case_name: string;
  case_name_full: string;
  docket_number: string;
  date_filed: string;
  citations: Array<{
    volume: number;
    reporter: string;
    page: string;
    type: string;
  }>;
  precedential_status: string;
}

export function CitationViewer() {
  const [citationInput, setcitationInput] = useState('');
  const [results, setResults] = useState<CitationResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<number | null>(null);

  const parseCitation = (input: string) => {
    const parts = input.trim().split(' ');
    if (parts.length >= 3) {
      return {
        volume: parts[0],
        reporter: parts[1],
        page: parts[2],
      };
    }
    return null;
  };

  const handleSearch = async () => {
    if (!citationInput.trim()) return;

    setLoading(true);
    setError(null);

    try {
      const parsed = parseCitation(citationInput);
      
      let url = '/api/citations?action=search';
      
      if (parsed) {
        url += `&volume=${parsed.volume}&reporter=${encodeURIComponent(parsed.reporter)}&page=${parsed.page}`;
      } else {
        url += `&cite=${encodeURIComponent(citationInput)}`;
      }

      const response = await fetch(url);
      const data = await response.json();

      if (data.error) {
        setError(data.error);
      } else {
        setResults(data.results || []);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Citation search failed');
    } finally {
      setLoading(false);
    }
  };

  const copyCitation = (citation: string) => {
    navigator.clipboard.writeText(citation);
    setCopiedId(Date.now());
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BookOpen className="h-5 w-5" />
          Citation Lookup
        </CardTitle>
        <CardDescription>
          Find case law by Bluebook citation (e.g., "347 U.S. 400", "505 U.S. 833")
        </CardDescription>
      </CardHeader>
      <CardBody>
        <div className="space-y-4">
          <div className="flex gap-2">
            <Input
              placeholder="Enter citation (e.g., 347 U.S. 400, Brown v. Board of Education)"
              value={citationInput}
              onChange={(e) => setcitationInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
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
              Enter a citation to look up case law
            </div>
          ) : (
            <div className="space-y-4 max-h-96 overflow-auto">
              {results.map((result) => (
                <Card key={result.id} className="hover:bg-default-100 transition-colors">
                  <CardBody className="pt-4">
                    <div className="space-y-3">
                      <div>
                        <h3 className="font-semibold text-lg">{result.case_name}</h3>
                        {result.case_name !== result.case_name_full && (
                          <p className="text-sm text-default-500">
                            {result.case_name_full}
                          </p>
                        )}
                      </div>

                      <div className="flex gap-2 flex-wrap items-center">
                        <Badge variant="flat">
                          {result.docket_number}
                        </Badge>
                        <Badge variant="bordered">
                          {result.precedential_status}
                        </Badge>
                        {result.date_filed && (
                          <Badge>
                            Filed: {new Date(result.date_filed).toLocaleDateString()}
                          </Badge>
                        )}
                      </div>

                      <Separator />

                      <div>
                        <p className="text-sm font-medium mb-2">Citations:</p>
                        <div className="space-y-2">
                          {result.citations.map((cite, idx) => (
                            <div key={idx} className="flex items-center gap-2 bg-default-100 px-3 py-2 rounded">
                              <code className="text-sm flex-1">
                                {cite.volume} {cite.reporter} {cite.page}
                              </code>
                              <Button
                                isIconOnly
                                size="sm"
                                variant="light"
                                onClick={() => copyCitation(`${cite.volume} ${cite.reporter} ${cite.page}`)}
                              >
                                {copiedId ? (
                                  <Check className="h-4 w-4" />
                                ) : (
                                  <Copy className="h-4 w-4" />
                                )}
                              </Button>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="flex justify-end">
                        <Button 
                          variant="bordered" 
                          size="sm" 
                          as="a"
                          href={`https://www.courtlistener.com${result.absolute_url}`}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <ExternalLink className="h-4 w-4 mr-2" />
                          View on CourtListener
                        </Button>
                      </div>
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
