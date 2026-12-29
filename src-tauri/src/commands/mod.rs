use tauri::{AppHandle, State};

use crate::configuration::{self, Preferences};
use crate::process::{self, SystemInfo};
use crate::sessions::{SessionCreated, SessionManager};

#[tauri::command]
pub fn get_system_info() -> SystemInfo {
    process::get_system_info()
}

#[tauri::command]
pub fn create_terminal_session(
    app: AppHandle,
    manager: State<'_, SessionManager>,
    shell: Option<String>,
    cwd: Option<String>,
    cols: Option<u16>,
    rows: Option<u16>,
) -> Result<SessionCreated, String> {
    manager.create_session(app, shell, cwd, cols.unwrap_or(80), rows.unwrap_or(24))
}

#[tauri::command]
pub fn write_terminal(
    manager: State<'_, SessionManager>,
    session_id: String,
    data: String,
) -> Result<(), String> {
    manager.write_to_session(&session_id, &data)
}

#[tauri::command]
pub fn resize_terminal(
    manager: State<'_, SessionManager>,
    session_id: String,
    cols: u16,
    rows: u16,
) -> Result<(), String> {
    manager.resize_session(&session_id, cols, rows)
}

#[tauri::command]
pub fn get_terminal_cwd(
    manager: State<'_, SessionManager>,
    session_id: String,
) -> Result<String, String> {
    manager.get_session_cwd(&session_id)
}

#[tauri::command]
pub fn close_terminal_session(
    manager: State<'_, SessionManager>,
    session_id: String,
) -> Result<(), String> {
    manager.close_session(&session_id)
}

#[tauri::command]
pub fn load_preferences() -> Preferences {
    configuration::load_preferences()
}

#[tauri::command]
pub fn save_preferences(prefs: Preferences) -> Result<(), String> {
    configuration::save_preferences(&prefs)
}
