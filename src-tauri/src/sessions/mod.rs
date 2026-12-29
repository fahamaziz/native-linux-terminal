use serde::Serialize;
use std::collections::HashMap;
use std::sync::{Arc, Mutex};
use tauri::AppHandle;
use uuid::Uuid;

use crate::process::read_proc_cwd;
use crate::terminal::PtyInstance;

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct SessionCreated {
    pub session_id: String,
    pub shell: String,
    pub cwd: String,
    pub pid: Option<u32>,
}

pub struct TerminalSession {
    pub pty: PtyInstance,
    pub shell: String,
    pub initial_cwd: String,
}

#[derive(Clone, Default)]
pub struct SessionManager {
    sessions: Arc<Mutex<HashMap<String, TerminalSession>>>,
}

impl SessionManager {
    pub fn new() -> Self {
        Self {
            sessions: Arc::new(Mutex::new(HashMap::new())),
        }
    }

    pub fn create_session(
        &self,
        app: AppHandle,
        shell: Option<String>,
        cwd: Option<String>,
        cols: u16,
        rows: u16,
    ) -> Result<SessionCreated, String> {
        let session_id = Uuid::new_v4().to_string();
        let (pty, resolved_shell, resolved_cwd) =
            PtyInstance::spawn(app, session_id.clone(), shell, cwd, cols, rows)?;
        let pid = pty.child_pid;

        let mut map = self
            .sessions
            .lock()
            .map_err(|_| "Session manager lock poisoned".to_string())?;
        map.insert(
            session_id.clone(),
            TerminalSession {
                pty,
                shell: resolved_shell.clone(),
                initial_cwd: resolved_cwd.clone(),
            },
        );

        Ok(SessionCreated {
            session_id,
            shell: resolved_shell,
            cwd: resolved_cwd,
            pid,
        })
    }

    fn validate_session_id(session_id: &str) -> Result<(), String> {
        if session_id.is_empty() || Uuid::parse_str(session_id).is_err() {
            return Err("Invalid session identifier".to_string());
        }
        Ok(())
    }

    pub fn write_to_session(&self, session_id: &str, data: &str) -> Result<(), String> {
        Self::validate_session_id(session_id)?;
        let mut map = self
            .sessions
            .lock()
            .map_err(|_| "Session manager lock poisoned".to_string())?;
        let session = map
            .get_mut(session_id)
            .ok_or_else(|| "Terminal session not found".to_string())?;
        session.pty.write(data)
    }

    pub fn resize_session(&self, session_id: &str, cols: u16, rows: u16) -> Result<(), String> {
        Self::validate_session_id(session_id)?;
        let map = self
            .sessions
            .lock()
            .map_err(|_| "Session manager lock poisoned".to_string())?;
        let session = map
            .get(session_id)
            .ok_or_else(|| "Terminal session not found".to_string())?;
        session.pty.resize(cols, rows)
    }

    pub fn get_session_cwd(&self, session_id: &str) -> Result<String, String> {
        Self::validate_session_id(session_id)?;
        let map = self
            .sessions
            .lock()
            .map_err(|_| "Session manager lock poisoned".to_string())?;
        let session = map
            .get(session_id)
            .ok_or_else(|| "Terminal session not found".to_string())?;
        if let Some(pid) = session.pty.child_pid {
            if let Some(live_cwd) = read_proc_cwd(pid) {
                return Ok(live_cwd);
            }
        }
        Ok(session.initial_cwd.clone())
    }

    pub fn close_session(&self, session_id: &str) -> Result<(), String> {
        Self::validate_session_id(session_id)?;
        let removed = {
            let mut map = self
                .sessions
                .lock()
                .map_err(|_| "Session manager lock poisoned".to_string())?;
            map.remove(session_id)
        };
        if let Some(mut session) = removed {
            session.pty.terminate();
        }
        Ok(())
    }

    pub fn close_all_sessions(&self) {
        let sessions: Vec<TerminalSession> = {
            let mut map = match self.sessions.lock() {
                Ok(m) => m,
                Err(poisoned) => poisoned.into_inner(),
            };
            map.drain().map(|(_, s)| s).collect()
        };
        for mut session in sessions {
            session.pty.terminate();
        }
    }
}
