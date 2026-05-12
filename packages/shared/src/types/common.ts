/**
 * Common type definitions shared across InfoLead extensions
 */

export interface CommandResult {
  exitCode: number;
  stdout: string;
  stderr: string;
}

export interface CommandDefinition {
  name: string;
  description: string;
  commandTemplate: string;
}

export interface FileInfo {
  path: string;
  name: string;
  relativePath: string;
  extension: string;
}
