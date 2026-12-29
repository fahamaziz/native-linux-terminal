#[cfg(test)]
mod tests {
    use crate::configuration::{load_preferences, save_preferences, Preferences};
    use crate::process::{
        detect_available_shells, detect_default_shell, detect_home_dir, detect_username,
        read_proc_cwd, terminate_process_tree,
    };
    use portable_pty::{native_pty_system, CommandBuilder, PtySize};
    use std::io::{Read, Write};
    use std::path::Path;
    use std::sync::mpsc;
    use std::thread;
    use std::time::{Duration, Instant};

    fn read_until_contains(rx: &mpsc::Receiver<String>, needle: &str, timeout: Duration) -> String {
        let mut acc = String::new();
        let deadline = Instant::now() + timeout;
        while Instant::now() < deadline {
            let remaining = deadline.saturating_duration_since(Instant::now());
            match rx.recv_timeout(remaining.min(Duration::from_millis(200))) {
                Ok(chunk) => {
                    acc.push_str(&chunk);
                    if acc.contains(needle) {
                        return acc;
                    }
                }
                Err(mpsc::RecvTimeoutError::Timeout) => continue,
                Err(mpsc::RecvTimeoutError::Disconnected) => break,
            }
        }
        acc
    }

    #[test]
    fn test_linux_system_detection() {
        let user = detect_username();
        assert!(!user.is_empty());
        let home = detect_home_dir();
        assert!(Path::new(&home).is_dir());
        let shell = detect_default_shell();
        assert!(Path::new(&shell).exists());
        let shells = detect_available_shells();
        assert!(!shells.is_empty());
    }

    #[test]
    fn test_preferences_roundtrip() {
        let mut prefs = Preferences::default();
        prefs.font_size = 16;
        prefs.color_scheme = "dark".to_string();
        prefs.sidebar_theme = "emerald".to_string();
        save_preferences(&prefs).expect("save_preferences should succeed");
        let loaded = load_preferences();
        assert_eq!(loaded.font_size, 16);
        assert_eq!(loaded.color_scheme, "dark");
        assert_eq!(loaded.sidebar_theme, "emerald");

        // Restore defaults
        save_preferences(&Preferences::default()).expect("restore defaults");
    }

    #[test]
    fn test_real_bash_pty_commands_and_cleanup() {
        let pty_system = native_pty_system();
        let pair = pty_system
            .openpty(PtySize {
                rows: 24,
                cols: 80,
                pixel_width: 0,
                pixel_height: 0,
            })
            .expect("openpty");

        let temp_dir = std::env::temp_dir().join(format!("term_test_{}", std::process::id()));
        std::fs::create_dir_all(&temp_dir).expect("create temp dir");

        let mut cmd = CommandBuilder::new("/bin/bash");
        cmd.arg("--norc");
        cmd.arg("--noprofile");
        cmd.cwd(&temp_dir);
        cmd.env("TERM", "xterm-256color");
        cmd.env("PS1", "TESTPROMPT> ");

        let mut child = pair.slave.spawn_command(cmd).expect("spawn bash");
        drop(pair.slave);
        let child_pid = child.process_id().expect("child pid");

        let mut writer = pair.master.take_writer().expect("take writer");
        let mut reader = pair.master.try_clone_reader().expect("clone reader");

        let (tx, rx) = mpsc::channel::<String>();
        thread::spawn(move || {
            let mut buf = [0u8; 4096];
            while let Ok(n) = reader.read(&mut buf) {
                if n == 0 {
                    break;
                }
                let _ = tx.send(String::from_utf8_lossy(&buf[..n]).to_string());
            }
        });

        // 1. Test pwd
        writeln!(writer, "pwd").unwrap();
        let out = read_until_contains(&rx, temp_dir.to_str().unwrap(), Duration::from_secs(3));
        assert!(out.contains(temp_dir.to_str().unwrap()), "pwd output: {out}");

        // 2. Test mkdir, touch, cat, pipes, redirection, and ls -la
        writeln!(
            writer,
            "mkdir -p sub && cd sub && touch hello.txt && printf 'alpha\\nbeta\\n' > hello.txt && cat hello.txt | grep beta && ls -la && printf 'CMD2_%s\\n' DONE"
        )
        .unwrap();
        let out2 = read_until_contains(&rx, "CMD2_DONE", Duration::from_secs(3));
        assert!(out2.contains("beta"), "pipe/cat output: {out2}");
        assert!(out2.contains("hello.txt"), "ls output: {out2}");

        // 3. Verify live /proc/<pid>/cwd reflects `cd sub`
        thread::sleep(Duration::from_millis(100));
        let live_cwd = read_proc_cwd(child_pid).expect("read_proc_cwd");
        assert!(live_cwd.ends_with("/sub"), "expected /sub cwd, got {live_cwd}");

        // 4. Test PTY resize
        pair.master
            .resize(PtySize {
                rows: 40,
                cols: 120,
                pixel_width: 0,
                pixel_height: 0,
            })
            .expect("resize pty");
        writeln!(writer, "tput cols; tput lines; printf 'CMD4_%s\\n' DONE").unwrap();
        let out3 = read_until_contains(&rx, "CMD4_DONE", Duration::from_secs(3));
        assert!(out3.contains("120") && out3.contains("40"), "resize output: {out3}");

        // 5. Test ANSI colors
        writeln!(writer, "printf '\\033[32mGREEN_OK\\033[0m\\n' && printf 'CMD5_%s\\n' DONE").unwrap();
        let out4 = read_until_contains(&rx, "CMD5_DONE", Duration::from_secs(3));
        assert!(out4.contains("GREEN_OK"), "ANSI output: {out4}");

        // 6. Test Ctrl+C interrupts a running foreground sleep
        writeln!(writer, "sleep 30").unwrap();
        thread::sleep(Duration::from_millis(150));
        writer.write_all(&[0x03]).unwrap(); // Ctrl+C
        writer.flush().unwrap();
        writeln!(writer, "printf 'AFTER_%s\\n' SIGINT").unwrap();
        let out5 = read_until_contains(&rx, "AFTER_SIGINT", Duration::from_secs(3));
        assert!(out5.contains("AFTER_SIGINT"), "Ctrl+C recovery: {out5}");

        // 7. Test Ctrl+D (EOF) exits shell cleanly
        writer.write_all(&[0x04]).unwrap(); // Ctrl+D
        writer.flush().unwrap();
        let status = child.wait().expect("wait child");
        assert!(status.success() || status.exit_code() == 0);

        // Cleanup temp dir & ensure no process remains
        terminate_process_tree(child_pid);
        let _ = std::fs::remove_dir_all(&temp_dir);
    }
}
