import * as vscode from 'vscode';
import { CommandHandler } from './commands/handler';

let commandHandler: CommandHandler;

export function activate(context: vscode.ExtensionContext) {
  console.log('InfoLead File CLI Runner is now active!');

  commandHandler = new CommandHandler(context);

  // Register commands
  const runCommand = vscode.commands.registerCommand(
    'infolead.fileCliRunner.runOnSelection',
    () => commandHandler.runOnSelection()
  );

  const configureCommand = vscode.commands.registerCommand(
    'infolead.fileCliRunner.configureCommands',
    () => commandHandler.configureCommands()
  );

  context.subscriptions.push(runCommand, configureCommand);
}

export function deactivate() {
  console.log('InfoLead File CLI Runner is now deactivated');
}
