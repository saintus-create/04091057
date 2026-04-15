import { getLegalResources } from '@/lib/legal-resources';

export async function GET() {
  return Response.json({
    resources: getLegalResources(),
    count: getLegalResources().length,
  });
}
