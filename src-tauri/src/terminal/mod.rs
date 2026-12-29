use portable_pty::{native_pty_system, Child, CommandBuilder, MasterPty, PtySize};
use serde::Serialize;
use std::io::{Read, Write};
use std::path::Path;
use std::sync::{
    atomic::{AtomicBool, Ordering},
    Arc, Mutex,
};
use std::thread;
use tauri::{AppHandle, Emitter};

use crate::process::{detect_default_shell, detect_home_dir, terminate_process_tree};

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct PtyOutputEvent {
    pub session_id: String,
    pub data: String,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct PtyExitEvent {
    pub session_id: String,
    pub exit_code: Option<u32>,
}

pub struct PtyInstance {
    pub master: Box<dyn MasterPty + Send>,
    pub writer: Box<dyn Write + Send>,
    pub child: Arc<Mutex<Box<dyn Child + Send + Sync>>>,
    pub child_pid: Option<u32>,
    pub closed: Arc<AtomicBool>,
}

impl PtyInstance {
    pub fn spawn(
        app: AppHandle,
        session_id: String,
        shell_opt: Option<String>,
        cwd_opt: Option<String>,
        cols: u16,
        rows: u16,
    ) -> Result<(Self, String, String), String> {
        let pty_system = native_pty_system();
        let safe_cols = cols.clamp(2, 500);
        let safe_rows = rows.clamp(1, 200);

        let pair = pty_system
            .openpty(PtySize {
                rows: safe_rows,
                cols: safe_cols,
                pixel_width: 0,
                pixel_height: 0,
            })
            .map_err(|e| format!("Failed to open PTY: {e}"))?;

        let shell = match shell_opt {
            Some(s) if !s.trim().is_empty() && Path::new(s.trim()).exists() => s.trim().to_string(),
            _ => detect_default_shell(),
        };

        let home = detect_home_dir();
        let cwd = match cwd_opt {
            Some(dir) if !dir.trim().is_empty() && Path::new(dir.trim()).is_dir() => {
                dir.trim().to_string()
            }
            _ => {
                if Path::new(&home).is_dir() {
                    home.clone()
                } else {
                    "/".to_string()
                }
            }
        };

        let mut cmd = CommandBuilder::new(&shell);
        // Launch as an interactive login shell when supported by standard Linux shells.
        let shell_name = Path::new(&shell)
            .file_name()
            .and_then(|n| n.to_str())
            .unwrap_or("");
        if matches!(shell_name, "bash" | "zsh" | "fish" | "ksh" | "mksh" | "sh") {
            cmd.arg("-l");
        }
        cmd.cwd(&cwd);

        // Ensure standard terminal environment variables are present.
        cmd.env("TERM", "xterm-256color");
        cmd.env("COLORTERM", "truecolor");
        cmd.env("SHELL", &shell);
        if std::env::var("LANG").is_err() {
            cmd.env("LANG", "en_US.UTF-8");
        }

        let child = pair
            .slave
            .spawn_command(cmd)
            .map_err(|e| format!("Failed to spawn shell '{shell}': {e}"))?;

        // Drop slave immediately in parent so EOF is detected when child exits.
        drop(pair.slave);

        let child_pid = child.process_id();
        let child_arc = Arc::new(Mutex::new(child));
        let writer = pair
            .master
            .take_writer()
            .map_err(|e| format!("Failed to acquire PTY writer: {e}"))?;
        let mut reader = pair
            .master
            .try_clone_reader()
            .map_err(|e| format!("Failed to clone PTY reader: {e}"))?;

        let closed = Arc::new(AtomicBool::new(false));
        let closed_reader = Arc::clone(&closed);
        let child_for_wait = Arc::clone(&child_arc);
        let sid = session_id.clone();

        thread::Builder::new()
            .name(format!("pty-reader-{}", &sid[..sid.len().min(8)]))
            .spawn(move || {
                let mut buf = [0u8; 8192];
                let mut utf8_pending: Vec<u8> = Vec::with_capacity(4);

                loop {
                    if closed_reader.load(Ordering::Relaxed) {
                        break;
                    }
                    match reader.read(&mut buf) {
                        Ok(0) => break,
                        Ok(n) => {
                            let combined = if utf8_pending.is_empty() {
                                buf[..n].to_vec()
                            } else {
                                let mut v = Vec::with_capacity(utf8_pending.len() + n);
                                v.extend_from_slice(&utf8_pending);
                                v.extend_from_slice(&buf[..n]);
                                utf8_pending.clear();
                                v
                            };

                            // Decode valid UTF-8 prefix; preserve incomplete trailing multi-byte sequence.
                            let text = match std::str::from_utf8(&combined) {
                                Ok(s) => s.to_string(),
                                Err(err) => {
                                    let valid_up_to = err.valid_up_to();
                                    let valid_str = String::from_utf8_lossy(&combined[..valid_up_to])
                                        .to_string();
                                    if err.error_len().is_none() {
                                        // Incomplete multi-byte sequence at end of buffer
                                        utf8_pending.extend_from_slice(&combined[valid_up_to..]);
                                        valid_str
                                    } else {
                                        // Invalid byte sequence: lossy decode the whole buffer
                                        let _ = combined.len();
                                        String::from_utf8_lossy(&combined).to_string()
                                    }
                                }
                            };

                            if !text.is_empty() {
                                let _ = app.emit(
                                    "pty-output",
                                    PtyOutputEvent {
                                        session_id: sid.clone(),
                                        data: text,
                                    },
                                );
                            }
                        }
                        Err(_) => break,
                    }
                }

                if !utf8_pending.is_empty() {
                    let text = String::from_utf8_lossy(&utf8_pending).to_string();
                    let _ = app.emit(
                        "pty-output",
                        PtyOutputEvent {
                            session_id: sid.clone(),
                            data: text,
                        },
                    );
                }

                let exit_code = child_for_wait
                    .lock()
                    .ok()
                    .and_then(|mut c| c.wait().ok())
                    .map(|status| status.exit_code());

                let _ = app.emit(
                    "pty-exit",
                    PtyExitEvent {
                        session_id: sid,
                        exit_code,
                    },
                );
            })
            .map_err(|e| format!("Failed to start PTY reader thread: {e}"))?;

        Ok((
            Self {
                master: pair.master,
                writer,
                child: child_arc,
                child_pid,
                closed,
            },
            shell,
            cwd,
        ))
    }

    pub fn write(&mut self, data: &str) -> Result<(), String> {
        self.writer
            .write_all(data.as_bytes())
            .map_err(|e| format!("Failed to write to PTY: {e}"))?;
        self.writer
            .flush()
            .map_err(|e| format!("Failed to flush PTY: {e}"))
    }

    pub fn resize(&self, cols: u16, rows: u16) -> Result<(), String> {
        let safe_cols = cols.clamp(2, 500);
        let safe_rows = rows.clamp(1, 200);
        self.master
            .resize(PtySize {
                rows: safe_rows,
                cols: safe_cols,
                pixel_width: 0,
                pixel_height: 0,
            })
            .map_err(|e| format!("Failed to resize PTY: {e}"))
    }

    pub fn terminate(&mut self) {
        self.closed.store(true, Ordering::Relaxed);
        if let Some(pid) = self.child_pid {
            terminate_process_tree(pid);
        }
        if let Ok(mut child) = self.child.lock() {
            let _ = child.kill();
            let _ = child.wait();
        }
    }
}
