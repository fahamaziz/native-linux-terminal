use serde::{Deserialize, Serialize};
use std::fs;
use std::path::PathBuf;

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Preferences {
    // Appearance
    pub color_scheme: String,
    pub background_color: String,
    pub foreground_color: String,
    pub cursor_color: String,
    pub font_family: String,
    pub font_size: u16,
    pub line_height: f32,
    pub opacity: f32,

    // Behavior
    pub default_shell: String,
    pub default_working_dir: String,
    pub scrollback: u32,
    pub cursor_style: String,
    pub cursor_blink: bool,
    pub copy_on_selection: bool,
    pub confirm_before_close: bool,

    // Interface
    pub sidebar_visible: bool,
    pub sidebar_width: u16,
    #[serde(default = "default_sidebar_theme")]
    pub sidebar_theme: String,
    pub status_bar_visible: bool,
}

fn default_sidebar_theme() -> String {
    "purple".to_string()
}

impl Default for Preferences {
    fn default() -> Self {
        Self {
            color_scheme: "green-on-black".to_string(),
            background_color: "#000000".to_string(),
            foreground_color: "#39d353".to_string(),
            cursor_color: "#39d353".to_string(),
            font_family: "'JetBrains Mono', 'Fira Code', 'Ubuntu Mono', 'DejaVu Sans Mono', monospace".to_string(),
            font_size: 14,
            line_height: 1.25,
            opacity: 1.0,
            default_shell: String::new(),
            default_working_dir: String::new(),
            scrollback: 5000,
            cursor_style: "block".to_string(),
            cursor_blink: true,
            copy_on_selection: false,
            confirm_before_close: true,
            sidebar_visible: true,
            sidebar_width: 220,
            sidebar_theme: "purple".to_string(),
            status_bar_visible: true,
        }
    }
}

fn config_file_path() -> Option<PathBuf> {
    dirs::config_dir().map(|dir| dir.join("native-linux-terminal").join("preferences.json"))
}

pub fn load_preferences() -> Preferences {
    let Some(path) = config_file_path() else {
        return Preferences::default();
    };
    let Ok(raw) = fs::read_to_string(&path) else {
        return Preferences::default();
    };
    serde_json::from_str(&raw).unwrap_or_default()
}

pub fn save_preferences(prefs: &Preferences) -> Result<(), String> {
    let path = config_file_path().ok_or_else(|| "Unable to determine config directory".to_string())?;
    if let Some(parent) = path.parent() {
        fs::create_dir_all(parent).map_err(|e| format!("Failed to create config directory: {e}"))?;
    }
    let json = serde_json::to_string_pretty(prefs)
        .map_err(|e| format!("Failed to serialize preferences: {e}"))?;
    fs::write(&path, json).map_err(|e| format!("Failed to write preferences: {e}"))?;
    Ok(())
}
