import { getCourts } from '@/lib/court-listener';

export async function GET() {
  try {
    const courts = await getCourts();
    
    // Group by jurisdiction type
    const byJurisdiction = courts.reduce<Record<string, typeof courts>>((acc, court) => {
      const jurisdiction = court.jurisdiction;
      if (!acc[jurisdiction]) {
        acc[jurisdiction] = [];
      }
      acc[jurisdiction].push(court);
      return acc;
    }, {});

    return Response.json({
      courts,
      by_jurisdiction: byJurisdiction,
      jurisdiction_labels: {
        F: 'Federal Appellate',
        S: 'Federal District (Trial)',
        O: 'Supreme Court',
        P: 'Territorial',
        L: 'State Lower',
        A: 'State Appellate',
      },
    });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
