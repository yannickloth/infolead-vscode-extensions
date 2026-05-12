/**
 * VSCode API wrappers and helpers
 */

import * as vscode from 'vscode';
import { FileInfo } from '../types/common';

/**
 * Get file info from a VSCode URI
 */
export function getFileInfo(uri: vscode.Uri, workspaceRoot?: vscode.Uri): FileInfo {
  const workspacePath = workspaceRoot?.fsPath ?? '';
  const filePath = uri.fsPath;
  const relativePath = workspacePath
    ? filePath.replace(workspacePath + '/', '')
    : filePath;

  return {
    path: filePath,
    name: uri.fsPath.split('/').pop() ?? '',
    relativePath,
    extension: uri.fsPath.split('.').pop() ?? ''
  };
}

/**
 * Show error message with optional details
 */
export function showError(message: string, details?: string): void {
  const fullMessage = details ? `${message}\n\n${details}` : message;
  vscode.window.showErrorMessage(fullMessage);
}

/**
 * Show info message
 */
export function showInfo(message: string): void {
  vscode.window.showInformationMessage(message);
}

/**
 * Get selected files from file explorer
 */
export function getSelectedFiles(): vscode.Uri[] {
  return vscode.window.activeTextEditor?.document.uri
    ? [vscode.window.activeTextEditor.document.uri]
    : [];
}
