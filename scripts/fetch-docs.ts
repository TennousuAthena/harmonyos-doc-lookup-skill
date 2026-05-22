/**
 * HarmonyOS Document Fetcher
 * 
 * Fetches documents from Huawei Developer Portal API
 */

const BASE_URL = 'https://svc-drcn.developer.huawei.com/community/servlet/consumer/cn/documentPortal';

const DEFAULT_HEADERS = {
  'Content-Type': 'application/json',
  'Accept': 'application/json, text/plain, */*',
  'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
};

export interface CatalogTreeItem {
  nodeId: string;
  nodeName: string;
  relateDocument?: string;
  children?: CatalogTreeItem[];
  [key: string]: any;
}

export interface CatalogTreeResponse {
  code: number;
  value: {
    catalogTreeList: CatalogTreeItem[];
    [key: string]: any;
  };
  message?: string;
}

export interface DocumentResponse {
  code: number;
  value: {
    docId: string;
    title: string;
    content: {
      content: string;
      type: string;
    };
    [key: string]: any;
  };
  message?: string;
}

export class FetchError extends Error {
  constructor(
    message: string,
    public statusCode?: number,
    public response?: any
  ) {
    super(message);
    this.name = 'FetchError';
  }
}

/**
 * Fetch catalog tree from HarmonyOS documentation
 * 
 * @param catalogName - Catalog name (default: "harmonyos-guides")
 * @param objectId - Root object ID (default: "start-overview")
 * @returns Catalog tree structure
 */
export async function fetchCatalogTree(
  catalogName: string = 'harmonyos-guides',
  objectId: string = 'start-overview'
): Promise<CatalogTreeResponse> {
  const url = `${BASE_URL}/getCatalogTree`;
  
  const body = JSON.stringify({
    language: 'cn',
    catalogName,
    objectId,
  });

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: DEFAULT_HEADERS,
      body,
    });

    if (!response.ok) {
      throw new FetchError(
        `HTTP error: ${response.status} ${response.statusText}`,
        response.status
      );
    }

    const data = await response.json();
    return data as CatalogTreeResponse;
  } catch (error) {
    if (error instanceof FetchError) {
      throw error;
    }
    throw new FetchError(
      `Failed to fetch catalog tree: ${error instanceof Error ? error.message : String(error)}`
    );
  }
}

/**
 * Fetch document by ID from HarmonyOS documentation
 * 
 * @param objectId - Document object ID
 * @param catalogName - Catalog name (default: "harmonyos-guides")
 * @param language - Language code (default: "cn")
 * @returns Document content
 */
export async function fetchDocumentById(
  objectId: string,
  catalogName: string = 'harmonyos-guides',
  language: string = 'cn'
): Promise<DocumentResponse> {
  const url = `${BASE_URL}/getDocumentById`;
  
  const body = JSON.stringify({
    objectId,
    version: '',
    catalogName,
    language,
  });

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: DEFAULT_HEADERS,
      body,
    });

    if (!response.ok) {
      throw new FetchError(
        `HTTP error: ${response.status} ${response.statusText}`,
        response.status
      );
    }

    const data = await response.json();
    return data as DocumentResponse;
  } catch (error) {
    if (error instanceof FetchError) {
      throw error;
    }
    throw new FetchError(
      `Failed to fetch document ${objectId}: ${error instanceof Error ? error.message : String(error)}`
    );
  }
}

/**
 * Fetch multiple documents by their IDs
 * 
 * @param objectIds - Array of document IDs
 * @param catalogName - Catalog name
 * @param language - Language code
 * @returns Map of objectId to document content
 */
export async function fetchMultipleDocuments(
  objectIds: string[],
  catalogName: string = 'harmonyos-guides',
  language: string = 'cn'
): Promise<Map<string, DocumentResponse>> {
  const results = new Map<string, DocumentResponse>();
  
  for (const objectId of objectIds) {
    try {
      const doc = await fetchDocumentById(objectId, catalogName, language);
      results.set(objectId, doc);
    } catch (error) {
      console.error(`Failed to fetch ${objectId}:`, error);
      // Continue with other documents
    }
  }
  
  return results;
}
