import resources from '@/data/legal-resources.json';

export type LegalResource = {
  name: string;
  category: 'dataset' | 'research-platform' | 'legislation' | 'case-law' | 'benchmark';
  jurisdiction: string;
  access: 'open' | 'mixed' | 'commercial';
  apiAvailable: boolean;
  url: string;
  notes: string;
};

export function getLegalResources(): LegalResource[] {
  return resources as LegalResource[];
}

export function getLegalResourcesByCategory() {
  return getLegalResources().reduce<Record<LegalResource['category'], LegalResource[]>>(
    (acc, resource) => {
      acc[resource.category].push(resource);
      return acc;
    },
    {
      dataset: [],
      'research-platform': [],
      legislation: [],
      'case-law': [],
      benchmark: [],
    },
  );
}
