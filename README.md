# Native Linux Terminal Emulator

A native Linux terminal emulator built with **Tauri 2**, **Rust (`portable-pty`)**, **React**, **TypeScript**, and **xterm.js**, following the `terminal.fig` design language (purple sidebar, black terminal workspace, green terminal text, compact user profile, rounded controls, and bottom settings).

## Architecture

```
xterm.js (Frontend) ──▶ Tauri IPC ──▶ Rust SessionManager ──▶ portable-pty ──▶ Real Linux Shell (/bin/bash, zsh, fish, etc.)
```

Every command executes directly inside a genuine Linux pseudoterminal (PTY) running your installed Linux shell as an interactive login shell.

## Features

- **Real Linux PTY**: Full support for `bash`, `zsh`, `fish`, `sh`, pipes, redirection, job control, `Ctrl+C`, `Ctrl+D`, `Ctrl+Z`, `sudo`, `nano`, `vim`, `top`, `htop`, ANSI colors, and Unicode.
- **Session Management**: Multiple independent tabs and horizontal/vertical split panes, each with its own shell process, PTY, working directory, and environment.
- **Live Working Directory**: Status bar tracks the active shell's live working directory via `/proc/<pid>/cwd`.
- **Keyboard Shortcuts**:
  - `Ctrl+Shift+T` / `Ctrl+Shift+N`: New terminal tab
  - `Ctrl+Shift+W`: Close active tab
  - `Ctrl+PageUp` / `Ctrl+PageDown`: Previous / Next tab
  - `Ctrl+Shift+C` / `Ctrl+Shift+V`: Copy / Paste
  - `Ctrl+Shift+F`: Find in terminal
  - `Ctrl+Shift++` / `Ctrl+-` / `Ctrl+0`: Zoom in / out / reset font size
- **Persistent Preferences**: Appearance, color schemes (Green on Black, Classic, Dark, Light, Custom), default shell (`/etc/shells`), scrollback, cursor style, and interface toggles saved to `~/.config/native-linux-terminal/preferences.json`.

## Development

### Prerequisites (Ubuntu / Debian)
```bash
sudo apt update
sudo apt install -y libwebkit2gtk-4.1-dev build-essential curl wget file libxdo-dev libssl-dev libayatana-appindicator3-dev librsvg2-dev
```

### Run in Development Mode
```bash
npm install
npm run tauri dev
```

### Run Backend Tests
```bash
cd src-tauri
cargo test
```

## Production Build & `.deb` Package

```bash
npm run tauri build
```

The `.deb` package is generated at:
`src-tauri/target/release/bundle/deb/Terminal_0.1.0_amd64.deb`

### Install `.deb` Package
```bash
sudo dpkg -i src-tauri/target/release/bundle/deb/Terminal_0.1.0_amd64.deb
```

### Uninstall
```bash
sudo apt remove native-linux-terminal
```
# native-linux-terminal
