#!/usr/bin/env node

import { readFileSync, writeFileSync, readdirSync, statSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { gzipSync } from 'zlib';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const DIST_JSON_DIR = join(__dirname, '../dist/json');
const COMPRESSION_THRESHOLD = 1024; // Only compress files larger than 1KB

function compressJsonFiles(dir) {
  let totalOriginalSize = 0;
  let totalCompressedSize = 0;
  let filesProcessed = 0;

  function processDirectory(currentDir) {
    const items = readdirSync(currentDir);
    
    for (const item of items) {
      const fullPath = join(currentDir, item);
      const stat = statSync(fullPath);
      
      if (stat.isDirectory()) {
        processDirectory(fullPath);
      } else if (item.endsWith('.json')) {
        const content = readFileSync(fullPath);
        const originalSize = content.length;
        
        if (originalSize > COMPRESSION_THRESHOLD) {
          // Minify JSON (remove unnecessary whitespace)
          const jsonData = JSON.parse(content.toString());
          const minifiedContent = JSON.stringify(jsonData);
          const minifiedSize = Buffer.from(minifiedContent).length;
          
          // Create gzip compressed version
          const compressedContent = gzipSync(minifiedContent);
          const compressedSize = compressedContent.length;
          
          // Write minified version (overwrite original)
          writeFileSync(fullPath, minifiedContent);
          
          // Write gzipped version for servers that support it
          writeFileSync(fullPath + '.gz', compressedContent);
          
          totalOriginalSize += originalSize;
          totalCompressedSize += minifiedSize;
          filesProcessed++;
          
          console.log(`✓ ${item}: ${originalSize}B → ${minifiedSize}B (${Math.round((1 - minifiedSize/originalSize) * 100)}% reduction)`);
        }
      }
    }
  }
  
  try {
    processDirectory(dir);
    
    console.log('\\n📊 Compression Summary:');
    console.log(`Files processed: ${filesProcessed}`);
    console.log(`Original size: ${Math.round(totalOriginalSize / 1024 / 1024 * 100) / 100}MB`);
    console.log(`Compressed size: ${Math.round(totalCompressedSize / 1024 / 1024 * 100) / 100}MB`);
    console.log(`Total reduction: ${Math.round((1 - totalCompressedSize/totalOriginalSize) * 100)}%`);
    
  } catch (error) {
    if (error.code === 'ENOENT') {
      console.log('⚠️ JSON directory not found. Run this after building the project.');
    } else {
      console.error('❌ Error compressing JSON files:', error);
    }
  }
}

compressJsonFiles(DIST_JSON_DIR);