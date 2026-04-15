import { searchDockets, getDocket, getDocketEntries } from '@/lib/court-listener';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const action = searchParams.get('action');

  try {
    if (action === 'search') {
      const court = searchParams.get('court') || undefined;
      const docket_number = searchParams.get('docket_number') || undefined;
      const case_name = searchParams.get('case_name') || undefined;
      const pacer_case_id = searchParams.get('pacer_case_id') || undefined;
      const date_created_gte = searchParams.get('date_created_gte') || undefined;
      const date_created_lte = searchParams.get('date_created_lte') || undefined;
      const date_terminated_gte = searchParams.get('date_terminated_gte') || undefined;
      const date_terminated_lte = searchParams.get('date_terminated_lte') || undefined;
      const page_size = parseInt(searchParams.get('page_size') || '10');
      const page = parseInt(searchParams.get('page') || '1');

      const results = await searchDockets({
        court,
        docket_number,
        case_name,
        pacer_case_id,
        date_created_gte,
        date_created_lte,
        date_terminated_gte,
        date_terminated_lte,
        page_size,
        page,
      });

      return Response.json(results);
    }

    if (action === 'get') {
      const id = parseInt(searchParams.get('id') || '0');
      if (!id) {
        return Response.json({ error: 'Missing docket ID' }, { status: 400 });
      }

      const docket = await getDocket(id);
      return Response.json(docket);
    }

    if (action === 'entries') {
      const docketId = parseInt(searchParams.get('docket_id') || '0');
      if (!docketId) {
        return Response.json({ error: 'Missing docket ID' }, { status: 400 });
      }

      const entry_number = searchParams.get('entry_number') 
        ? parseInt(searchParams.get('entry_number')!) 
        : undefined;
      const page_size = parseInt(searchParams.get('page_size') || '25');
      const page = parseInt(searchParams.get('page') || '1');

      const entries = await getDocketEntries(docketId, {
        entry_number,
        page_size,
        page,
      });

      return Response.json(entries);
    }

    return Response.json({ error: 'Invalid action. Use: search, get, entries' }, { status: 400 });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
