import { createOpenRouter } from '@openrouter/ai-sdk-provider';
import { convertToModelMessages, stepCountIs, streamText, tool, type UIMessage } from 'ai';
import { z } from 'zod';
import { source } from '@/lib/source';
import { Document, type DocumentData } from 'flexsearch';
import {
  searchCourtListener,
  searchDockets,
  searchCitations,
  searchOralArguments,
  getOpinionsCitedBy,
  formatClusterCitation,
  getCourtIdsByJurisdiction,
} from '@/lib/court-listener';

interface CustomDocument extends DocumentData {
  url: string;
  title: string;
  description: string;
  content: string;
}

export type ChatUIMessage = UIMessage<
  never,
  {
    client: {
      location: string;
    };
  }
>;

const searchServer = createSearchServer();

async function createSearchServer() {
  const search = new Document<CustomDocument>({
    document: {
      id: 'url',
      index: ['title', 'description', 'content'],
      store: true,
    },
  });

  const docs = await chunkedAll(
    source.getPages().map(async (page) => {
      if (!('getText' in page.data)) return null;

      return {
        title: page.data.title,
        description: page.data.description,
        url: page.url,
        content: await page.data.getText('processed'),
      } as CustomDocument;
    }),
  );

  for (const doc of docs) {
    if (doc) search.add(doc);
  }

  return search;
}

async function chunkedAll<O>(promises: Promise<O>[]): Promise<O[]> {
  const SIZE = 50;
  const out: O[] = [];
  for (let i = 0; i < promises.length; i += SIZE) {
    out.push(...(await Promise.all(promises.slice(i, i + SIZE))));
  }
  return out;
}

const openrouter = createOpenRouter({
  apiKey: process.env.OPENROUTER_API_KEY,
});

/** System prompt, you can update it to provide more specific information */
const systemPrompt = [
  'You are an AI legal assistant for a documentation site.',
  'Use the `search` tool to retrieve relevant docs context before answering when needed.',
  'The `search` tool returns raw JSON results from documentation. Use those results to ground your answer and cite sources as markdown links using the document `url` field when available.',
  'If you cannot find the answer in search results, say you do not know and suggest a better search query.',
  '',
  'LEGAL RESEARCH CAPABILITIES:',
  '',
  '1. **Case Law Search** (`searchCourtListener`): Search US case law, court opinions, and legal documents.',
  '   - Use for: finding precedents, court decisions, case summaries',
  '   - Supports: court filtering (e.g., "scotus", "ca9"), date ranges, opinion types',
  '   - Always cite using the absolute_url field from results',
  '',
  '2. **Docket Search** (`searchDockets`): Search for court dockets and case proceedings.',
  '   - Use for: tracking case status, finding docket numbers, PACER references',
  '   - Supports: court ID, case name, docket number, date filters',
  '',
  '3. **Citation Lookup** (`searchCitations`): Find cases by Bluebook citation.',
  '   - Use for: resolving citations like "347 U.S. 400" or "505 U.S. 833"',
  '   - Returns: case details with formatted citations',
  '',
  '4. **Oral Arguments** (`searchOralArguments`): Search Supreme Court and appellate oral arguments.',
  '   - Use for: finding oral argument transcripts and audio',
  '   - Supports: court filter, date ranges, keyword search',
  '',
  '5. **Citation Network** (`getOpinionsCitedBy`): Find cases that cite a given opinion.',
  '   - Use for: tracing legal precedents, finding related cases',
  '   - Input: opinion ID from CourtListener',
  '',
  '6. **Jurisdiction Filtering** (`getCourtIdsByJurisdiction`): Get court IDs by jurisdiction type.',
  '   - Jurisdictions: federal, district, bankruptcy, state',
  '',
  'WHEN TO USE LEGAL TOOLS:',
  '- When users ask about legal cases, precedents, or court decisions → use searchCourtListener',
  '- When users provide a citation → use searchCitations',
  '- When users ask about case status or docket → use searchDockets',
  '- When users ask about oral arguments → use searchOralArguments',
  '- When users ask what cases cite a precedent → use getOpinionsCitedBy',
  '',
  'CITATION FORMAT:',
  'Always cite legal sources using this format:',
  '[Case Name], Volume Reporter Page (Court Year)',
  'Example: Brown v. Board of Education, 347 U.S. 483 (1954)',
  'Include the CourtListener URL as a link: https://www.courtlistener.com{absolute_url}',
].join('\n');

export async function POST(req: Request, ctx: RouteContext<"/api/chat">) {
  if (!process.env.OPENROUTER_API_KEY) {
    return Response.json(
      {
        error:
          'Missing OPENROUTER_API_KEY. Add it to your environment before using /api/chat.',
      },
      { status: 500 },
    );
  }

  const reqJson = await req.json();

  const result = streamText({
    model: openrouter.chat(process.env.OPENROUTER_MODEL ?? 'anthropic/claude-3.5-sonnet'),
    stopWhen: stepCountIs(5),
    tools: {
      search: searchTool,
      searchCourtListener: courtListenerTool,
      searchDockets: docketsTool,
      searchCitations: citationsTool,
      searchOralArguments: oralArgumentsTool,
      getOpinionsCitedBy: citedByTool,
    },
    messages: [
      { role: 'system', content: systemPrompt },
      ...(await convertToModelMessages<ChatUIMessage>(reqJson.messages ?? [], {
        convertDataPart(part) {
          if (part.type === 'data-client')
            return {
              type: 'text',
              text: `[Client Context: ${JSON.stringify(part.data)}]`,
            };
        },
      })),
    ],
    toolChoice: 'auto',
  });

  return result.toUIMessageStreamResponse();
}

export type SearchTool = typeof searchTool;

const searchTool = tool({
  description: 'Search the docs content and return raw JSON results.',
  inputSchema: z.object({
    query: z.string(),
    limit: z.number().int().min(1).max(100).default(10),
  }),
  async execute({ query, limit }) {
    const search = await searchServer;
    return await search.searchAsync(query, { limit, merge: true, enrich: true });
  },
});

const courtListenerTool = tool({
  description: 'Search Court Listener for US case law, opinions, and legal documents. Use this to find legal precedents, court decisions, and case summaries.',
  inputSchema: z.object({
    query: z.string().describe('Search query for case law (e.g., " Miranda rights ", " search and seizure ")'),
    type: z.enum(['o', 'd', 'p', 'r']).optional().default('o').describe('Type: o=opinions, d=dockets, p=people, r=RECAP'),
    court: z.string().optional().describe('Court ID (e.g., " scotus ", " ca9 ")'),
    date_filed_start: z.string().optional().describe('Start date (YYYY-MM-DD)'),
    date_filed_end: z.string().optional().describe('End date (YYYY-MM-DD)'),
    limit: z.number().int().min(1).max(100).default(10),
  }),
  async execute({ query, type, court, date_filed_start, date_filed_end, limit }) {
    try {
      const results = await searchCourtListener({
        q: query,
        type,
        court,
        date_filed_start,
        date_filed_end,
        page_size: limit,
      });
      return results;
    } catch (error) {
      return { error: error instanceof Error ? error.message : 'Court Listener search failed' };
    }
  },
});

const docketsTool = tool({
  description: 'Search Court Listener for court dockets and case proceedings. Use this to find docket numbers, track case status, and find PACER references.',
  inputSchema: z.object({
    query: z.string().describe('Search query for dockets (e.g., " Miranda rights ", " search and seizure ")'),
    court: z.string().optional().describe('Court ID (e.g., "scotus", "ca9")'),
    docket_number: z.string().optional().describe('Specific docket number if known'),
    case_name: z.string().optional().describe('Case name to search for'),
    date_created_start: z.string().optional().describe('Start date for docket creation (YYYY-MM-DD)'),
    date_created_end: z.string().optional().describe('End date for docket creation (YYYY-MM-DD)'),
    limit: z.number().int().min(1).max(100).default(10),
  }),
  async execute({ query, court, docket_number, case_name, date_created_start, date_created_end, limit }) {
    try {
      const results = await searchDockets({
        case_name: case_name || query,
        court,
        docket_number,
        date_created_gte: date_created_start,
        date_created_lte: date_created_end,
        page_size: limit,
      });
      return results;
    } catch (error) {
      return { error: error instanceof Error ? error.message : 'Docket search failed' };
    }
  },
});

const citationsTool = tool({
  description: 'Find cases by Bluebook citation. Use this to resolve citations like "347 U.S. 400" or "505 U.S. 833". Returns case details with formatted citations.',
  inputSchema: z.object({
    citation: z.string().describe('Bluebook citation to search for (e.g., "347 U.S. 400", "505 U.S. 833")'),
    reporter: z.string().optional().describe('Reporter name (e.g., "U.S.", "F.2d", "F.3d")'),
    volume: z.number().optional().describe('Volume number'),
    page: z.string().optional().describe('Page number'),
    limit: z.number().int().min(1).max(100).default(10),
  }),
  async execute({ citation, reporter, volume, page, limit }) {
    try {
      const results = await searchCitations({
        cite: citation,
        reporter,
        volume,
        page,
        page_size: limit,
      });
      
      return {
        ...results,
        formatted_citations: results.results.map(formatClusterCitation),
      };
    } catch (error) {
      return { error: error instanceof Error ? error.message : 'Citation search failed' };
    }
  },
});

const oralArgumentsTool = tool({
  description: 'Search Supreme Court and appellate oral arguments. Use this to find oral argument transcripts and audio recordings.',
  inputSchema: z.object({
    query: z.string().describe('Search query for oral arguments (e.g., " Miranda rights ", " search and seizure ")'),
    court: z.string().optional().describe('Court ID (e.g., "scotus" for Supreme Court)'),
    date_argued_start: z.string().optional().describe('Start date for oral argument (YYYY-MM-DD)'),
    date_argued_end: z.string().optional().describe('End date for oral argument (YYYY-MM-DD)'),
    limit: z.number().int().min(1).max(100).default(10),
  }),
  async execute({ query, court, date_argued_start, date_argued_end, limit }) {
    try {
      const results = await searchOralArguments({
        q: query,
        court,
        date_argued_start,
        date_argued_end,
        page_size: limit,
      });
      return results;
    } catch (error) {
      return { error: error instanceof Error ? error.message : 'Oral argument search failed' };
    }
  },
});

const citedByTool = tool({
  description: 'Find cases that cite a given opinion. Use this to trace legal precedents and find related cases. Input is the CourtListener opinion ID.',
  inputSchema: z.object({
    opinionId: z.number().describe('CourtListener opinion ID to find citations for'),
  }),
  async execute({ opinionId }) {
    try {
      const results = await getOpinionsCitedBy(opinionId);
      return results;
    } catch (error) {
      return { error: error instanceof Error ? error.message : 'Failed to get opinions cited by this case' };
    }
  },
});
