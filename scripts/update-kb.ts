import * as fs from 'fs';
import * as path from 'path';
import * as crypto from 'crypto';
import { fetchDocumentById } from './fetch-docs.js';
import { convertToMarkdown, extractTitle } from './html-to-markdown.js';

const DOCS_DIR = path.join(process.env.HOME || '', '.agents/skills/harmonyos-doc-lookup/docs');
const MANIFEST_PATH = path.join(DOCS_DIR, 'manifest.json');

export interface ManifestEntry {
  objectId: string;
  title: string;
  hash: string;
  lastUpdated: string;
  filePath: string;
}

export interface Manifest {
  version: string;
  lastUpdated: string | null;
  documents: ManifestEntry[];
  catalogs: string[];
}

export function loadManifest(): Manifest {
  if (fs.existsSync(MANIFEST_PATH)) {
    const content = fs.readFileSync(MANIFEST_PATH, 'utf-8');
    return JSON.parse(content);
  }
  
  return {
    version: '0.1.0',
    lastUpdated: null,
    documents: [],
    catalogs: [],
  };
}

export function saveManifest(manifest: Manifest): void {
  fs.mkdirSync(DOCS_DIR, { recursive: true });
  fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2));
}

export function computeHash(content: string): string {
  return crypto.createHash('md5').update(content).digest('hex');
}

export function findDocument(manifest: Manifest, objectId: string): ManifestEntry | undefined {
  return manifest.documents.find(doc => doc.objectId === objectId);
}

export async function updateDocument(
  objectId: string,
  manifest: Manifest,
  catalogName: string = 'harmonyos-guides'
): Promise<{ updated: boolean; entry: ManifestEntry }> {
  const existing = findDocument(manifest, objectId);
  
  try {
    const response = await fetchDocumentById(objectId, catalogName);
    
    if (response.code !== 0 || !response.value) {
      throw new Error(`API error: ${response.message || 'Unknown error'}`);
    }
    
    const htmlContent = response.value.content?.content || '';
    const markdown = convertToMarkdown(String(htmlContent));
    const newHash = computeHash(markdown);
    
    if (existing && existing.hash === newHash) {
      return { updated: false, entry: existing };
    }
    
    const title = response.value.title || extractTitle(String(htmlContent)) || objectId;
    const fileName = `${objectId}.md`;
    const filePath = path.join(DOCS_DIR, fileName);
    
    fs.mkdirSync(DOCS_DIR, { recursive: true });
    fs.writeFileSync(filePath, markdown);
    
    const entry: ManifestEntry = {
      objectId,
      title,
      hash: newHash,
      lastUpdated: new Date().toISOString(),
      filePath: fileName,
    };
    
    return { updated: true, entry };
  } catch (error) {
    console.error(`Failed to update ${objectId}:`, error);
    throw error;
  }
}

export async function updateMultipleDocuments(
  objectIds: string[],
  catalogName: string = 'harmonyos-guides'
): Promise<{ updated: number; skipped: number; failed: number }> {
  const manifest = loadManifest();
  let updated = 0;
  let skipped = 0;
  let failed = 0;
  
  for (const objectId of objectIds) {
    try {
      const result = await updateDocument(objectId, manifest, catalogName);
      
      if (result.updated) {
        const existingIndex = manifest.documents.findIndex(d => d.objectId === objectId);
        if (existingIndex >= 0) {
          manifest.documents[existingIndex] = result.entry;
        } else {
          manifest.documents.push(result.entry);
        }
        updated++;
        console.log(`Updated: ${objectId}`);
      } else {
        skipped++;
        console.log(`Skipped (unchanged): ${objectId}`);
      }
    } catch (error) {
      failed++;
      console.error(`Failed: ${objectId}`);
    }
  }
  
  manifest.lastUpdated = new Date().toISOString();
  console.log(`Saving manifest with ${manifest.documents.length} documents...`);
  saveManifest(manifest);
  console.log('Manifest saved successfully');
  
  return { updated, skipped, failed };
}
