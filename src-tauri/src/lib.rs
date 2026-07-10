mod db;
mod models;
mod commands;

use db::AppState;
use std::sync::Mutex;

#[tauri::command]
fn greet(name: &str) -> String {
    format!("Hello, {}! You've been greeted from Rust!", name)
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let conn = db::init_db().expect("Failed to initialize database");

    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .manage(AppState { db: Mutex::new(conn) })
        .invoke_handler(tauri::generate_handler![
    greet,
    commands::add_product,
    commands::get_products,
    commands::add_category,
    commands::get_categories,
    commands::add_supplier,
    commands::get_suppliers,
    commands::get_inventory,
    commands::adjust_stock,
    commands::get_stock_movements,
    commands::create_purchase_order,
    commands::get_purchase_orders,
    commands::receive_purchase_order,
    commands::create_sales_order,
    commands::get_sales_orders,
    commands::ship_sales_order,
    commands::ask_assistant,
    commands::add_customer,
    commands::get_customers,
    commands::update_category,
    commands::delete_category,
    commands::update_supplier,
    commands::delete_supplier,
    commands::update_customer,
    commands::delete_customer,
    commands::update_product,
    commands::delete_product







])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}