import { Suggestion, SearchResponse, Work } from '@/types/anime';

export async function fetchSuggestions(query: string): Promise<Suggestion[]> {
  if (!query.trim()) {
    return [];
  }

  try {
    const response = await fetch(`/api/proxy-suggest?q=${encodeURIComponent(query)}`);
    if (!response.ok) {
      throw new Error(`Suggest API error: ${response.status}`);
    }
    const data = await response.json();
    return data.suggestions || [];
  } catch (error) {
    console.error('Failed to fetch suggestions:', error);
    return [];
  }
}

export async function fetchSearchResults(query: string): Promise<Work[]> {
  if (!query.trim()) {
    return [];
  }

  try {
    const response = await fetch(`/api/proxy-search?q=${encodeURIComponent(query)}`);
    if (!response.ok) {
      throw new Error(`Search API error: ${response.status}`);
    }
    const data: SearchResponse = await response.json();
    return data.data?.workList || [];
  } catch (error) {
    console.error('Failed to fetch search results:', error);
    return [];
  }
}

export function getProxyImageUrl(originalUrl: string): string {
  return `/api/proxy-image?url=${encodeURIComponent(originalUrl)}`;
}

