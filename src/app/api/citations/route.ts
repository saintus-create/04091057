import { searchCitations, getCluster, getOpinionsCitedBy, formatClusterCitation } from '@/lib/court-listener';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const action = searchParams.get('action');

  try {
    if (action === 'search') {
      const reporter = searchParams.get('reporter') || undefined;
      const volume = searchParams.get('volume') ? parseInt(searchParams.get('volume')!) : undefined;
      const page = searchParams.get('page') || undefined;
      const cite = searchParams.get('cite') || undefined;
      const page_size = parseInt(searchParams.get('page_size') || '10');

      const results = await searchCitations({
        reporter,
        volume,
        page,
        cite,
        page_size,
      });

      return Response.json({
        ...results,
        formatted_citations: results.results.map(formatClusterCitation),
      });
    }

    if (action === 'get') {
      const id = parseInt(searchParams.get('id') || '0');
      if (!id) {
        return Response.json({ error: 'Missing cluster ID' }, { status: 400 });
      }

      const cluster = await getCluster(id);
      return Response.json({
        ...cluster,
        formatted_citation: formatClusterCitation(cluster),
      });
    }

    if (action === 'cited-by') {
      const opinionId = parseInt(searchParams.get('opinion_id') || '0');
      if (!opinionId) {
        return Response.json({ error: 'Missing opinion ID' }, { status: 400 });
      }

      const citedBy = await getOpinionsCitedBy(opinionId);
      return Response.json(citedBy);
    }

    return Response.json({ error: 'Invalid action. Use: search, get, cited-by' }, { status: 400 });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
