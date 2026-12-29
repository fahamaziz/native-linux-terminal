# Contributing

Contributions, bug reports, feature suggestions, and documentation improvements are welcome.

## Requirements
- Linux
- Node.js and npm
- Rust toolchain
- Tauri 2 Linux development dependencies

## Setup
```bash
git clone https://github.com/fahamaziz/native-linux-terminal.git
cd native-linux-terminal
npm install
npm run tauri dev
```

## Testing
```bash
npm run build
cd src-tauri
cargo test
```

## Pull Requests
- Keep changes focused.
- Use descriptive commit messages.
- Explain your changes.
- Include reproduction steps for bug fixes.
- Include screenshots for relevant interface changes.
