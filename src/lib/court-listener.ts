const COURTLISTENER_API_BASE = 'https://www.courtlistener.com/api/rest/v4';

export interface CourtListenerOpinion {
  id: number;
  absolute_url: string;
  case_name: string;
  case_name_full: string;
  court: string;
  date_filed: string;
  docket: string;
  plain_text: string;
  html: string;
  html_lawbox: string;
  opinions_cited: string[];
  cluster_id?: number;
  panel_names?: string[];
  precedential_status?: string;
  citing_count?: number;
}

export interface CourtListenerSearchResult {
  count: number;
  next: string | null;
  previous: string | null;
  results: CourtListenerOpinion[];
}

export interface CourtListenerDocket {
  id: number;
  absolute_url: string;
  date_created: string;
  date_modified: string;
  date_terminated: string | null;
  date_argued: string | null;
  date_reargued: string | null;
  court: string;
  court_id: string;
  case_name: string;
  case_name_full: string;
  case_name_short: string;
  docket_number: string;
  pacer_case_id: string | null;
  source: string;
  cause: string | null;
  nature_of_suit: string | null;
  jurisdiction_type: string | null;
  appellate_fee_status: string | null;
  appellate_orig_court: string | null;
  entries_count: number;
}

export interface CourtListenerDocketEntry {
  id: number;
  absolute_url: string;
  date_created: string;
  date_modified: string;
  date_filed: string;
  description: string;
  entry_number: number;
  docket: number;
  recap_document: number | null;
  pacer_doc_id: string | null;
  pacer_seq_no: string | null;
}

export interface CourtListenerDocketEntriesResult {
  count: number;
  next: string | null;
  previous: string | null;
  results: CourtListenerDocketEntry[];
}

export interface CourtListenerCluster {
  id: number;
  absolute_url: string;
  date_created: string;
  date_modified: string;
  docket_id: number;
  docket_number: string;
  case_name: string;
  case_name_full: string;
  case_name_short: string;
  source: string;
  precedential_status: string;
  date_filed: string;
  date_filed_is_approximate: boolean;
  slug: string;
  citations: Array<{
    volume: number;
    reporter: string;
    page: string;
    type: string;
  }>;
  panel_ids: number[];
  non_participating_judge_ids: number[];
  sub_opinions: number[];
}

export interface CourtListenerCitationResult {
  count: number;
  results: CourtListenerCluster[];
}

export interface CourtListenerOralArgument {
  id: number;
  absolute_url: string;
  date_created: string;
  date_modified: string;
  case_name: string;
  case_name_full: string;
  date_argued: string;
  docket: string;
  docket_id: number;
  court: string;
  court_id: string;
  judges: string;
  audio_url: string | null;
  sha1: string | null;
  download_url: string | null;
  local_path: string | null;
  duration: number | null;
}

export interface CourtListenerOralArgumentResult {
  count: number;
  next: string | null;
  previous: string | null;
  results: CourtListenerOralArgument[];
}

export interface CourtListenerSearchParams {
  q?: string;
  query?: string;
  type?: 'o' | 'd' | 'p' | 'r';
  court?: string;
  case_name?: string;
  docket_number?: string;
  date_filed_start?: string;
  date_filed_end?: string;
  order_by?: string;
  page_size?: number;
  page?: number;
}

export interface CourtListenerDocketParams {
  court?: string;
  docket_number?: string;
  case_name?: string;
  pacer_case_id?: string;
  date_created_gte?: string;
  date_created_lte?: string;
  date_terminated_gte?: string;
  date_terminated_lte?: string;
  page_size?: number;
  page?: number;
}

export interface CourtListenerCitationParams {
  reporter?: string;
  volume?: number;
  page?: string;
  cite?: string;
  page_size?: number;
}

function getHeaders(): HeadersInit {
  const apiKey = process.env.COURTLISTENER_API_KEY;
  if (apiKey) {
    return { Authorization: `Token ${apiKey}` };
  }
  return {};
}

// ==================== OPINIONS SEARCH ====================

export async function searchCourtListener(
  params: CourtListenerSearchParams,
  options?: { signal?: AbortSignal }
): Promise<CourtListenerSearchResult> {
  const searchParams = new URLSearchParams();

  if (params.q) searchParams.set('q', params.q);
  if (params.query) searchParams.set('q', params.query);
  if (params.type) searchParams.set('type', params.type);
  if (params.court) searchParams.set('court', params.court);
  if (params.case_name) searchParams.set('case_name', params.case_name);
  if (params.docket_number) searchParams.set('docket_number', params.docket_number);
  if (params.date_filed_start) searchParams.set('date_filed_start', params.date_filed_start);
  if (params.date_filed_end) searchParams.set('date_filed_end', params.date_filed_end);
  if (params.order_by) searchParams.set('order_by', params.order_by);
  if (params.page_size) searchParams.set('page_size', params.page_size.toString());
  if (params.page) searchParams.set('page', params.page.toString());

  const response = await fetch(
    `${COURTLISTENER_API_BASE}/search/?${searchParams.toString()}`,
    {
      headers: getHeaders(),
      ...(options?.signal ? { signal: options.signal } : {}),
    }
  );

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`CourtListener API error: ${response.status} ${error}`);
  }

  return response.json();
}

export async function getOpinion(
  id: number,
  options?: { signal?: AbortSignal }
): Promise<CourtListenerOpinion> {
  const response = await fetch(`${COURTLISTENER_API_BASE}/opinions/${id}/`, {
    headers: getHeaders(),
    ...(options?.signal ? { signal: options.signal } : {}),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`CourtListener API error: ${response.status} ${error}`);
  }

  return response.json();
}

// ==================== DOCKETS ====================

export async function searchDockets(
  params: CourtListenerDocketParams,
  options?: { signal?: AbortSignal }
): Promise<{ count: number; next: string | null; previous: string | null; results: CourtListenerDocket[] }> {
  const searchParams = new URLSearchParams();

  if (params.court) searchParams.set('court', params.court);
  if (params.docket_number) searchParams.set('docket_number', params.docket_number);
  if (params.case_name) searchParams.set('case_name', params.case_name);
  if (params.pacer_case_id) searchParams.set('pacer_case_id', params.pacer_case_id);
  if (params.date_created_gte) searchParams.set('date_created__gte', params.date_created_gte);
  if (params.date_created_lte) searchParams.set('date_created__lte', params.date_created_lte);
  if (params.date_terminated_gte) searchParams.set('date_terminated__gte', params.date_terminated_gte);
  if (params.date_terminated_lte) searchParams.set('date_terminated__lte', params.date_terminated_lte);
  if (params.page_size) searchParams.set('page_size', params.page_size.toString());
  if (params.page) searchParams.set('page', params.page.toString());

  const response = await fetch(
    `${COURTLISTENER_API_BASE}/dockets/?${searchParams.toString()}`,
    {
      headers: getHeaders(),
      ...(options?.signal ? { signal: options.signal } : {}),
    }
  );

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`CourtListener API error: ${response.status} ${error}`);
  }

  return response.json();
}

export async function getDocket(
  id: number,
  options?: { signal?: AbortSignal }
): Promise<CourtListenerDocket> {
  const response = await fetch(`${COURTLISTENER_API_BASE}/dockets/${id}/`, {
    headers: getHeaders(),
    ...(options?.signal ? { signal: options.signal } : {}),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`CourtListener API error: ${response.status} ${error}`);
  }

  return response.json();
}

export async function getDocketEntries(
  docketId: number,
  params?: { entry_number?: number; page_size?: number; page?: number },
  options?: { signal?: AbortSignal }
): Promise<CourtListenerDocketEntriesResult> {
  const searchParams = new URLSearchParams();
  searchParams.set('docket', docketId.toString());
  if (params?.entry_number) searchParams.set('entry_number', params.entry_number.toString());
  if (params?.page_size) searchParams.set('page_size', params.page_size.toString());
  if (params?.page) searchParams.set('page', params.page.toString());

  const response = await fetch(
    `${COURTLISTENER_API_BASE}/docket-entries/?${searchParams.toString()}`,
    {
      headers: getHeaders(),
      ...(options?.signal ? { signal: options.signal } : {}),
    }
  );

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`CourtListener API error: ${response.status} ${error}`);
  }

  return response.json();
}

// ==================== CLUSTERS & CITATIONS ====================

export async function getCluster(
  id: number,
  options?: { signal?: AbortSignal }
): Promise<CourtListenerCluster> {
  const response = await fetch(`${COURTLISTENER_API_BASE}/clusters/${id}/`, {
    headers: getHeaders(),
    ...(options?.signal ? { signal: options.signal } : {}),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`CourtListener API error: ${response.status} ${error}`);
  }

  return response.json();
}

export async function searchCitations(
  params: CourtListenerCitationParams,
  options?: { signal?: AbortSignal }
): Promise<CourtListenerCitationResult> {
  const searchParams = new URLSearchParams();

  if (params.reporter) searchParams.set('reporter', params.reporter);
  if (params.volume) searchParams.set('volume', params.volume.toString());
  if (params.page) searchParams.set('page', params.page);
  if (params.cite) searchParams.set('cite', params.cite);
  if (params.page_size) searchParams.set('page_size', params.page_size.toString());

  const response = await fetch(
    `${COURTLISTENER_API_BASE}/citations/?${searchParams.toString()}`,
    {
      headers: getHeaders(),
      ...(options?.signal ? { signal: options.signal } : {}),
    }
  );

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`CourtListener API error: ${response.status} ${error}`);
  }

  return response.json();
}

export async function getOpinionsCitedBy(
  opinionId: number,
  options?: { signal?: AbortSignal }
): Promise<{ count: number; results: CourtListenerOpinion[] }> {
  const response = await fetch(
    `${COURTLISTENER_API_BASE}/opinions/${opinionId}/cited_by/`,
    {
      headers: getHeaders(),
      ...(options?.signal ? { signal: options.signal } : {}),
    }
  );

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`CourtListener API error: ${response.status} ${error}`);
  }

  return response.json();
}

// ==================== ORAL ARGUMENTS ====================

export async function searchOralArguments(
  params: {
    q?: string;
    court?: string;
    date_argued_start?: string;
    date_argued_end?: string;
    page_size?: number;
    page?: number;
  },
  options?: { signal?: AbortSignal }
): Promise<CourtListenerOralArgumentResult> {
  const searchParams = new URLSearchParams();

  if (params.q) searchParams.set('q', params.q);
  if (params.court) searchParams.set('court', params.court);
  if (params.date_argued_start) searchParams.set('date_argued__gte', params.date_argued_start);
  if (params.date_argued_end) searchParams.set('date_argued__lte', params.date_argued_end);
  if (params.page_size) searchParams.set('page_size', params.page_size.toString());
  if (params.page) searchParams.set('page', params.page.toString());

  const response = await fetch(
    `${COURTLISTENER_API_BASE}/oral-arguments/?${searchParams.toString()}`,
    {
      headers: getHeaders(),
      ...(options?.signal ? { signal: options.signal } : {}),
    }
  );

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`CourtListener API error: ${response.status} ${error}`);
  }

  return response.json();
}

export async function getOralArgument(
  id: number,
  options?: { signal?: AbortSignal }
): Promise<CourtListenerOralArgument> {
  const response = await fetch(`${COURTLISTENER_API_BASE}/oral-arguments/${id}/`, {
    headers: getHeaders(),
    ...(options?.signal ? { signal: options.signal } : {}),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`CourtListener API error: ${response.status} ${error}`);
  }

  return response.json();
}

// ==================== COURTS REFERENCE ====================

export interface CourtReference {
  id: string;
  full_name: string;
  short_name: string;
  url: string;
  citation_string: string;
  jurisdiction: 'F' | 'S' | 'O' | 'P' | 'L' | 'A';
}

export async function getCourts(
  options?: { signal?: AbortSignal }
): Promise<CourtReference[]> {
  const response = await fetch(`${COURTLISTENER_API_BASE}/courts/`, {
    headers: getHeaders(),
    ...(options?.signal ? { signal: options.signal } : {}),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`CourtListener API error: ${response.status} ${error}`);
  }

  const data = await response.json();
  return data.results;
}

// ==================== BLUEBOOK CITATION FORMATTER ====================

export function formatBluebookCitation(
  caseName: string,
  reporter: string,
  volume: string,
  page: string,
  court: string,
  year: string
): string {
  return `${volume} ${reporter} ${page} (${court} ${year})`;
}

export function formatClusterCitation(cluster: CourtListenerCluster): string {
  const year = cluster.date_filed ? new Date(cluster.date_filed).getFullYear().toString() : 'n.d.';
  const court = cluster.docket_number || 'Unknown Court';
  const firstCitation = cluster.citations[0];
  
  if (firstCitation) {
    return formatBluebookCitation(
      cluster.case_name,
      firstCitation.reporter,
      firstCitation.volume.toString(),
      firstCitation.page,
      court,
      year
    );
  }

  return `${cluster.case_name}, ${cluster.docket_number} (${year})`;
}

// ==================== JURISDICTION HELPERS ====================

export const JURISDICTION_MAP: Record<string, string[]> = {
  federal: ['scotus', 'ca1', 'ca2', 'ca3', 'ca4', 'ca5', 'ca6', 'ca7', 'ca8', 'ca9', 'ca10', 'ca11', 'cadc', 'cafc'],
  district: ['dmass', 'dconn', 'dme', 'dnh', 'dri', 'dvt', 'dnj', 'dnj', 'dnj', 'dmd', 'dva', 'dnc', 'dsc', 'dga', 'dfl', 'dala', 'dnm', 'dtex', 'dcol', 'dwyo', 'dut', 'dnev', 'did', 'dmont', 'dnd', 'dsd', 'dminn', 'diowa', 'dmo', 'dkan', 'dneb', 'dariz', 'dnv'],
  bankruptcy: ['bap1', 'bap6', 'bap8', 'bap9', 'bap10'],
  state: ['ny', 'ca', 'tx', 'fl', 'il', 'pa', 'oh', 'ga', 'nc', 'mi'],
};

export function getCourtIdsByJurisdiction(jurisdiction: string): string[] {
  return JURISDICTION_MAP[jurisdiction.toLowerCase()] || [];
}

export function isFederalCourt(courtId: string): boolean {
  return JURISDICTION_MAP.federal.includes(courtId.toLowerCase());
}