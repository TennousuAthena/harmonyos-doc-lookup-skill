import { fetchAndSaveCatalogTree, collectAllObjectIds, loadCatalogTree } from './fetch-catalog.js';
import { updateMultipleDocuments, loadManifest, saveManifest } from './update-kb.js';

const CATALOG_NAME = 'harmonyos-guides';

async function main() {
  console.log('=== HarmonyOS Documentation Knowledge Base Update ===\n');
  
  try {
    console.log('Step 1: Fetching catalog tree...');
    const catalogTree = await fetchAndSaveCatalogTree(CATALOG_NAME);
    const allObjectIds = collectAllObjectIds(catalogTree);
    console.log(`Found ${allObjectIds.length} documents in catalog\n`);
    
    console.log('Step 2: Updating documents...');
    const result = await updateMultipleDocuments(allObjectIds, CATALOG_NAME);
    
    console.log('\n=== Update Summary ===');
    console.log(`Updated: ${result.updated}`);
    console.log(`Skipped (unchanged): ${result.skipped}`);
    console.log(`Failed: ${result.failed}`);
    console.log(`Total: ${allObjectIds.length}`);
    
    console.log('\nUpdate complete!');
  } catch (error) {
    console.error('\nUpdate failed:', error);
    process.exit(1);
  }
}

function loadCatalogTree() {
  const fs = require('fs');
  const path = require('path');
  const catalogPath = path.join(process.env.HOME || '', '.agents/skills/harmonyos-doc-lookup/docs/catalog-tree.json');
  
  if (fs.existsSync(catalogPath)) {
    return JSON.parse(fs.readFileSync(catalogPath, 'utf-8'));
  }
  return [];
}

main();
