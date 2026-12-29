pub mod commands;
pub mod configuration;
pub mod process;
pub mod sessions;
pub mod terminal;

#[cfg(test)]
mod pty_tests;

use sessions::SessionManager;
use tauri::{Manager, RunEvent};

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let session_manager = SessionManager::new();

    let app = tauri::Builder::default()
        .manage(session_manager.clone())
        .invoke_handler(tauri::generate_handler![
            commands::get_system_info,
            commands::create_terminal_session,
            commands::write_terminal,
            commands::resize_terminal,
            commands::get_terminal_cwd,
            commands::close_terminal_session,
            commands::load_preferences,
            commands::save_preferences,
        ])
        .build(tauri::generate_context!())
        .expect("error while building Tauri application");

    app.run(move |app_handle, event| {
        if let RunEvent::ExitRequested { .. } | RunEvent::Exit = event {
            if let Some(manager) = app_handle.try_state::<SessionManager>() {
                manager.close_all_sessions();
            }
        }
    });
}
