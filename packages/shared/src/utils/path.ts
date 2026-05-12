/**
 * Path manipulation utilities
 */

import * as path from 'path';

/**
 * Escape file path for shell usage
 */
export function escapePath(filePath: string): string {
  if (process.platform === 'win32') {
    return `"${filePath}"`;
  }
  return filePath.replace(/ /g, '\\ ');
}

/**
 * Join path segments safely
 */
export function joinPath(...segments: string[]): string {
  return path.join(...segments);
}

/**
 * Get file extension without dot
 */
export function getExtension(filePath: string): string {
  const ext = path.extname(filePath);
  return ext.startsWith('.') ? ext.slice(1) : ext;
}
