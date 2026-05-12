import * as vscode from 'vscode';
import * as child_process from 'child_process';
import { exec } from 'child_process';
import { promisify } from 'util';
import { FileInfo, CommandResult, showInfo, showError } from '@infolead/shared';

const execAsync = promisify(exec);

export interface CustomCommand {
  name: string;
  command: string;
  description?: string;
}

export class CommandHandler {
  constructor(private context: vscode.ExtensionContext) {}

  /**
   * Get configured custom commands from VSCode settings
   */
  private getCustomCommands(): CustomCommand[] {
    const config = vscode.workspace.getConfiguration('fileCliRunner');
    return config.get<CustomCommand[]>('commands', []);
  }

  /**
   * Execute a CLI command on a file and return results
   */
  private async executeCommand(
    command: string,
    filePath: string
  ): Promise<CommandResult> {
    const fullCommand = command.replace('${file}', this.escapePath(filePath));

    try {
      const { stdout, stderr } = await execAsync(fullCommand, {
        maxBuffer: 1024 * 1024 * 10, // 10MB buffer
      });

      return {
        exitCode: 0,
        stdout: stdout.trim(),
        stderr: stderr.trim(),
      };
    } catch (error) {
      const err = error as { code: number | null; stdout: string; stderr: string };
      return {
        exitCode: err.code ?? -1,
        stdout: err.stdout?.trim() ?? '',
        stderr: err.stderr?.trim() ?? 'Unknown error',
      };
    }
  }

  /**
   * Escape file path for shell execution
   */
  private escapePath(filePath: string): string {
    if (process.platform === 'win32') {
      return `"${filePath}"`;
    }
    return filePath.replace(/ /g, '\\ ');
  }

  /**
   * Display command results in a new document or output channel
   */
  private async showResults(results: CommandResult, fileInfo: FileInfo): Promise<void> {
    const { exitCode, stdout, stderr } = results;

    // Create output content
    const output = [
      `Command execution for: ${fileInfo.relativePath}`,
      `Exit code: ${exitCode}`,
      '',
      'STDOUT:',
      stdout || '(empty)',
      '',
      'STDERR:',
      stderr || '(empty)',
    ].join('\n');

    // Show in new untitled document
    const document = await vscode.workspace.openTextDocument({
      language: 'plaintext',
      content: output,
    });

    await vscode.window.showTextDocument(document);
  }

  /**
   * Handle file CLI command execution
   */
  public async runOnSelection(): Promise<void> {
    const customCommands = this.getCustomCommands();

    if (customCommands.length === 0) {
      const openSettings = 'Open Settings';
      const result = await vscode.window.showWarningMessage(
        'No custom commands configured. Please add commands in settings.',
        openSettings
      );

      if (result === openSettings) {
        await vscode.commands.executeCommand('workbench.action.openSettings', 'fileCliRunner.commands');
      }
      return;
    }

    // Get selected files
    const uris = await vscode.window.showOpenDialog({
      canSelectFiles: true,
      canSelectMany: true,
      title: 'Select files to run command on',
    });

    if (!uris || uris.length === 0) {
      return;
    }

    // Show command picker
    const commandItems = customCommands.map((cmd) => ({
      label: cmd.name,
      description: cmd.description || cmd.command,
      command: cmd.command,
    }));

    const selectedCommand = await vscode.window.showQuickPick(commandItems, {
      placeHolder: 'Select a command to run',
    });

    if (!selectedCommand) {
      return;
    }

    // Execute command on each selected file
    for (const uri of uris) {
      const fileInfo: FileInfo = {
        path: uri.fsPath,
        name: uri.fsPath.split('/').pop() ?? '',
        relativePath: uri.fsPath,
        extension: uri.fsPath.split('.').pop() ?? '',
      };

      vscode.window.withProgress(
        {
          location: vscode.ProgressLocation.Notification,
          title: `Running ${selectedCommand.label} on ${fileInfo.name}...`,
          cancellable: false,
        },
        async () => {
          const results = await this.executeCommand(selectedCommand.command, fileInfo.path);
          await this.showResults(results, fileInfo);

          if (results.exitCode === 0) {
            showInfo(`Command completed successfully for ${fileInfo.name}`);
          } else {
            showError(`Command failed for ${fileInfo.name} (exit code: ${results.exitCode})`);
          }
        }
      );
    }
  }

  /**
   * Open settings to configure custom commands
   */
  public async configureCommands(): Promise<void> {
    await vscode.commands.executeCommand('workbench.action.openSettings', 'fileCliRunner.commands');
  }
}
