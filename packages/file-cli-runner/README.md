# Infolead: File CLI Runner

Run custom CLI commands on files selected in the file explorer and view the output.

## Features

- Define multiple custom CLI commands in VSCode settings
- Run commands on single or multiple files
- View command output (stdout/stderr) in a new document
- Easy command configuration via QuickPick interface

## Getting Started

### 1. Configure Commands

Open Settings (`Ctrl+,`) and search for `fileCliRunner.commands`. Add your custom commands:

```json
{
  "fileCliRunner.commands": [
    {
      "name": "Get File Info",
      "command": "file ${file}",
      "description": "Display file information"
    },
    {
      "name": "Count Lines",
      "command": "wc -l ${file}",
      "description": "Count lines in file"
    },
    {
      "name": "Checksum",
      "command": "md5sum ${file}",
      "description": "Calculate MD5 checksum"
    }
  ]
}
```

**Important:** Use `${file}` as a placeholder for the selected file path.

### 2. Run Commands

- **From file explorer:** Right-click on file(s) → "Run CLI Command on Selected File(s)"
- **From command palette:** `Ctrl+Shift+P` → "Run CLI Command on Selected File(s)"

### 3. Select Command and View Results

- Choose a command from the QuickPick list
- Results will appear in a new document showing:
  - Exit code
  - Standard output (stdout)
  - Standard error (stderr)

## Command Examples

### File Operations
```json
{
  "name": "View File",
  "command": "cat ${file}"
}
```

### Text Processing
```json
{
  "name": "Search Pattern",
  "command": "grep -n 'TODO' ${file}"
}
```

### Code Analysis
```json
{
  "name": "Lint File",
  "command": "eslint ${file}"
}
```

### System Tools
```json
{
  "name": "File Permissions",
  "command": "ls -l ${file}"
}
```

## Notes

- Commands run asynchronously with progress indicators
- Output buffer limited to 10MB per command execution
- File paths are automatically escaped for shell safety
- Works on Linux, macOS, and Windows (with appropriate commands)

## Requirements

- VSCode 1.96.0 or higher
- Node.js (for extension functionality)

## License

MIT

## Publisher

InfoLead
