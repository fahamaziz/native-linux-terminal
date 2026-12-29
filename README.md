# Native Linux Terminal

A modern, native Linux terminal emulator built with **Tauri 2, Rust, React, TypeScript, and xterm.js**.

Native Linux Terminal provides a clean desktop interface for working with real Linux shells, managing multiple terminal sessions, and customizing the terminal workspace.

The project focuses on combining the functionality of a traditional Linux terminal with the convenience of a modern graphical application.

## Screenshots

### Main Terminal

![Native Linux Terminal - Main Interface](screenshots/main-terminal.png)

### Split Terminal

![Native Linux Terminal - Split Panes](screenshots/split-terminal.png)

### Appearance Settings

![Native Linux Terminal - Appearance Settings](screenshots/appearance-settings.png)

## Features

### Terminal Functionality
- **Real Linux shell execution:** Runs actual interactive shell processes through pseudo-terminals (PTY), not simulated commands.
- **Multiple terminal sessions:** Create and manage independent shell sessions.
- **Split terminal panes:** Work with multiple sessions using horizontal and vertical layouts.
- **Shell detection:** Detects available system shells and supports shell selection.
- **Working directory tracking:** Tracks the active shell's working directory.
- **Terminal interaction:** Supports interactive commands, input, output, and terminal resizing.

### Session Management
- Create and close terminal sessions.
- Switch between independent sessions.
- Rename sessions.
- Manage sessions through a dedicated sidebar.
- Maintain independent shell processes.

### Customization
- Customizable terminal appearance.
- Eight sidebar themes: Purple, Violet, Indigo, Emerald, Cyan, Amber, Rose, and Slate.
- Independent terminal and sidebar appearance settings.
- Persistent application preferences.
- Clean sidebar-driven interface.

### Terminal Enhancements
- Terminal search.
- Clickable web links.
- Unicode support.
- Automatic terminal resizing.
- ANSI color support.

## Technology Stack

| Technology | Purpose |
|---|---|
| Tauri 2 | Native desktop application framework |
| Rust | Backend and process management |
| React | User interface |
| TypeScript | Frontend development |
| xterm.js | Terminal rendering and interaction |
| portable-pty | Pseudo-terminal and shell management |
| Vite | Frontend development and build tooling |

## Architecture

Native Linux Terminal separates the graphical interface from the actual shell execution.

- **Frontend:** React and TypeScript manage the application interface, settings, session navigation, and terminal panes.
- **Terminal rendering:** xterm.js displays terminal output and handles terminal interaction.
- **Backend:** Rust manages terminal sessions, shell processes, and application preferences.
- **PTY management:** portable-pty provides communication between the application and real Linux shell processes.
- **Session handling:** Each terminal session maintains its own shell process and working directory.

Commands are executed by the operating system's shell rather than an application-specific command simulator.

## Requirements

The application currently targets Linux.

For development, you need:

- A supported Linux distribution.
- Node.js and npm.
- Rust toolchain.
- Tauri 2 Linux development dependencies.

Windows and macOS are not currently supported targets.

## Installation

Download the Debian package from the project's GitHub Releases page when a release is published.

Install the downloaded package:

```bash
sudo apt install ./Terminal_0.1.0_amd64.deb
```

Replace the filename if the downloaded package has a different version.

Launch the application from your desktop application menu or run:

```bash
native-linux-terminal
```

## Building From Source

Clone the repository:

```bash
git clone https://github.com/YOUR_GITHUB_USERNAME/native-linux-terminal.git
```

Enter the project directory:

```bash
cd native-linux-terminal
```

Install dependencies:

```bash
npm install
```

Run the application in development mode:

```bash
npm run tauri dev
```

### Production Build

Build the frontend:

```bash
npm run build
```

Build the native Linux application:

```bash
npm run tauri build
```

The Debian package is generated in:

```text
src-tauri/target/release/bundle/deb/
```

## Testing

The following automated tests have been reported as passing during development:

### Rust Tests

- `test_linux_system_detection`
- `test_preferences_roundtrip`
- `test_real_bash_pty_commands_and_cleanup`

The real Bash PTY test covers shell interaction and process lifecycle behavior.

### Frontend Build

The production frontend build has also been reported as successful using:

```bash
npm run build
```

Interactive GUI verification and broader compatibility testing are still required before considering the application stable.

## Project Structure

The project is organized around a Tauri backend and React frontend.

```text
native-linux-terminal/
├── src/
│   ├── components/
│   ├── ...
├── src-tauri/
│   ├── src/
│   ├── Cargo.toml
│   └── ...
├── screenshots/
│   ├── main-terminal.png
│   ├── split-terminal.png
│   └── appearance-settings.png
├── package.json
├── package-lock.json
├── README.md
├── LICENSE
├── CONTRIBUTING.md
├── SECURITY.md
└── CHANGELOG.md
```

Some filenames and directories may differ depending on the implementation.

## Known Limitations

- Linux is the current supported platform.
- Compatibility across different Linux distributions and desktop environments requires further testing.
- Shell compatibility and behavior may vary depending on the installed shell and system configuration.
- The project is still in early development and may contain bugs or incomplete functionality.

## Contributing

Contributions, bug reports, feature suggestions, and documentation improvements are welcome.

Please read [CONTRIBUTING.md](CONTRIBUTING.md) before submitting a pull request.

## Security

Native Linux Terminal executes commands through real shell processes using the permissions of the application user.

It is not a security sandbox. Commands entered into the terminal can access resources available to that user.

For vulnerability reporting, please see [SECURITY.md](SECURITY.md).

## License

Native Linux Terminal is licensed under the **MIT License**.

See the [LICENSE](LICENSE) file for the complete license text.

## Project Status

Native Linux Terminal is an independent open-source development project focused on providing a modern native terminal experience for Linux.

The project is under active development. Feedback, testing, and contributions are appreciated.
