export async function fetchWithFallback(url: string): Promise<Response> {
  try {
    // Try direct fetch first
    const response = await fetch(url);
    if (response.ok) return response;
    throw new Error('Direct fetch failed');
  } catch (error) {
    console.warn(`Direct fetch failed for ${url}, trying proxy fallback.`, error);
    // Try proxy fallback
    const proxyUrl = `/api/proxy?url=${encodeURIComponent(url)}`;
    const response = await fetch(proxyUrl);
    if (response.ok) return response;
    throw new Error(`Proxy fallback also failed for ${url}`);
  }
}
