mod verify;
mod copy_template;
mod loader;

use verify::verify_template;
use copy_template::copy_template;
use loader::load_project;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![
            verify_template,
            copy_template,
            load_project
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
