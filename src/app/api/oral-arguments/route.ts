import { searchOralArguments, getOralArgument } from '@/lib/court-listener';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const action = searchParams.get('action');

  try {
    if (action === 'search') {
      const q = searchParams.get('q') || undefined;
      const court = searchParams.get('court') || undefined;
      const date_argued_start = searchParams.get('date_argued_start') || undefined;
      const date_argued_end = searchParams.get('date_argued_end') || undefined;
      const page_size = parseInt(searchParams.get('page_size') || '10');
      const page = parseInt(searchParams.get('page') || '1');

      const results = await searchOralArguments({
        q,
        court,
        date_argued_start,
        date_argued_end,
        page_size,
        page,
      });

      return Response.json(results);
    }

    if (action === 'get') {
      const id = parseInt(searchParams.get('id') || '0');
      if (!id) {
        return Response.json({ error: 'Missing oral argument ID' }, { status: 400 });
      }

      const oralArgument = await getOralArgument(id);
      return Response.json(oralArgument);
    }

    return Response.json({ error: 'Invalid action. Use: search, get' }, { status: 400 });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
