import { fetchCatalogTree, type CatalogTreeItem } from './fetch-docs.js';
import * as fs from 'fs';
import * as path from 'path';

const DOCS_DIR = path.join(process.env.HOME || '', '.agents/skills/harmonyos-doc-lookup/docs');

export interface CatalogNode {
  objectId: string;
  title: string;
  path: string;
  children: CatalogNode[];
}

export function flattenCatalog(items: CatalogTreeItem[], parentPath: string = ''): CatalogNode[] {
  const result: CatalogNode[] = [];
  
  for (const item of items) {
    const objectId = item.relateDocument || item.nodeId;
    const title = item.nodeName;
    const currentPath = parentPath ? `${parentPath}/${objectId}` : objectId;
    const node: CatalogNode = {
      objectId,
      title: title || objectId,
      path: currentPath,
      children: [],
    };
    
    if (item.children && item.children.length > 0) {
      node.children = flattenCatalog(item.children, currentPath);
    }
    
    result.push(node);
  }
  
  return result;
}

export function collectAllObjectIds(nodes: CatalogNode[]): string[] {
  const ids: string[] = [];
  
  for (const node of nodes) {
    ids.push(node.objectId);
    if (node.children.length > 0) {
      ids.push(...collectAllObjectIds(node.children));
    }
  }
  
  return ids;
}

export async function fetchAndSaveCatalogTree(
  catalogName: string = 'harmonyos-guides',
  objectId: string = 'start-overview'
): Promise<CatalogNode[]> {
  console.log(`Fetching catalog tree for ${catalogName}...`);
  
  const response = await fetchCatalogTree(catalogName, objectId);
  
  if (response.code !== 0 || !response.value?.catalogTreeList) {
    throw new Error(`Failed to fetch catalog tree: ${response.message || 'Unknown error'}`);
  }
  
  const catalogTree = flattenCatalog(response.value.catalogTreeList);
  
  fs.mkdirSync(DOCS_DIR, { recursive: true });
  
  const catalogPath = path.join(DOCS_DIR, 'catalog-tree.json');
  fs.writeFileSync(catalogPath, JSON.stringify(catalogTree, null, 2));
  
  console.log(`Catalog tree saved to ${catalogPath}`);
  console.log(`Total documents: ${collectAllObjectIds(catalogTree).length}`);
  
  return catalogTree;
}

if (process.argv[1] && process.argv[1].includes('fetch-catalog')) {
  fetchAndSaveCatalogTree()
    .then(() => console.log('Done'))
    .catch(err => {
      console.error('Failed:', err);
      process.exit(1);
    });
}
