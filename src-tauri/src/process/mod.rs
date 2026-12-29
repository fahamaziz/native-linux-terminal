use serde::Serialize;
use std::collections::HashSet;
use std::fs;
use std::path::Path;

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct SystemInfo {
    pub username: String,
    pub home_dir: String,
    pub default_shell: String,
    pub available_shells: Vec<String>,
}

/// Detect the current Linux username without hardcoding.
pub fn detect_username() -> String {
    if let Ok(user) = std::env::var("USER") {
        if !user.trim().is_empty() {
            return user;
        }
    }
    unsafe {
        let uid = libc::geteuid();
        let pw = libc::getpwuid(uid);
        if !pw.is_null() && !(*pw).pw_name.is_null() {
            if let Ok(name) = std::ffi::CStr::from_ptr((*pw).pw_name).to_str() {
                if !name.is_empty() {
                    return name.to_string();
                }
            }
        }
    }
    "user".to_string()
}

/// Detect the user's home directory.
pub fn detect_home_dir() -> String {
    dirs::home_dir()
        .map(|p| p.to_string_lossy().to_string())
        .unwrap_or_else(|| "/".to_string())
}

/// Detect the user's default Linux shell ($SHELL -> /etc/passwd -> /bin/bash -> /bin/sh).
pub fn detect_default_shell() -> String {
    if let Ok(shell) = std::env::var("SHELL") {
        let trimmed = shell.trim();
        if !trimmed.is_empty() && Path::new(trimmed).exists() {
            return trimmed.to_string();
        }
    }

    unsafe {
        let uid = libc::geteuid();
        let pw = libc::getpwuid(uid);
        if !pw.is_null() && !(*pw).pw_shell.is_null() {
            if let Ok(shell) = std::ffi::CStr::from_ptr((*pw).pw_shell).to_str() {
                if !shell.is_empty() && Path::new(shell).exists() {
                    return shell.to_string();
                }
            }
        }
    }

    for fallback in ["/bin/bash", "/usr/bin/bash", "/bin/sh", "/usr/bin/sh"] {
        if Path::new(fallback).exists() {
            return fallback.to_string();
        }
    }

    "/bin/sh".to_string()
}

/// Parse `/etc/shells` and return deduplicated, existing shell executables.
pub fn detect_available_shells() -> Vec<String> {
    let mut shells = Vec::new();
    let mut seen = HashSet::new();

    if let Ok(content) = fs::read_to_string("/etc/shells") {
        for line in content.lines() {
            let trimmed = line.trim();
            if trimmed.is_empty() || trimmed.starts_with('#') {
                continue;
            }
            if Path::new(trimmed).exists() && seen.insert(trimmed.to_string()) {
                shells.push(trimmed.to_string());
            }
        }
    }

    let default_shell = detect_default_shell();
    if seen.insert(default_shell.clone()) {
        shells.insert(0, default_shell);
    }

    shells
}

pub fn get_system_info() -> SystemInfo {
    SystemInfo {
        username: detect_username(),
        home_dir: detect_home_dir(),
        default_shell: detect_default_shell(),
        available_shells: detect_available_shells(),
    }
}

/// Read the current working directory of a running process from `/proc/<pid>/cwd`.
pub fn read_proc_cwd(pid: u32) -> Option<String> {
    let link_path = format!("/proc/{}/cwd", pid);
    fs::read_link(link_path)
        .ok()
        .map(|p| p.to_string_lossy().to_string())
}

/// Terminate a shell process and its process group cleanly to prevent orphaned processes.
pub fn terminate_process_tree(pid: u32) {
    let pid_i32 = pid as libc::pid_t;
    if pid_i32 <= 0 {
        return;
    }
    unsafe {
        // Send SIGHUP then SIGTERM to the process group (negative pid) and pid itself.
        libc::killpg(pid_i32, libc::SIGHUP);
        libc::kill(pid_i32, libc::SIGHUP);
        libc::killpg(pid_i32, libc::SIGTERM);
        libc::kill(pid_i32, libc::SIGTERM);
    }
}
