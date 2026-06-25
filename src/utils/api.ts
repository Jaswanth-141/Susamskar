/**
 * Safely parses the response from a fetch request.
 * If the response is not valid JSON, or if it is an HTML error page (common during startup/404s),
 * it returns a clean, human-readable error instead of throwing a parsing exception.
 */
export async function safeJson(res: Response): Promise<any> {
  const contentType = res.headers.get('content-type');
  
  if (contentType && contentType.includes('application/json')) {
    try {
      const clonedRes = res.clone();
      return await res.json();
    } catch (err) {
      console.warn('JSON header present but parsing failed. Reading as text.', err);
    }
  }

  // Fallback to text reading to inspect the error payload
  try {
    const text = await res.text();
    const trimmed = text.trim();
    
    // Check if it's an HTML page
    if (trimmed.startsWith('<!DOCTYPE html>') || trimmed.startsWith('<html') || trimmed.includes('<head>')) {
      throw new Error(`Server returned an HTML page (Status: ${res.status} ${res.statusText}). The request to ${res.url} might be incorrectly routed or the backend is still initializing.`);
    }

    // Try parsing the text manually in case of content-type mismatch
    try {
      return JSON.parse(trimmed);
    } catch {
      // Return the raw text if it's not JSON but exists
      if (trimmed) {
        throw new Error(trimmed);
      }
    }
  } catch (textErr: any) {
    if (textErr.message && textErr.message.includes('Server returned an HTML page')) {
      throw textErr;
    }
  }

  // Default error if nothing else worked
  throw new Error(`Request failed with status ${res.status} (${res.statusText || 'Unknown Error'})`);
}
