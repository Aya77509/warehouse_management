use crate::db::AppState;
use crate::models::{NewProduct, Product};
use tauri::State;

#[tauri::command]
pub fn add_product(state: State<AppState>, product: NewProduct) -> Result<i64, String> {
    let conn = state.db.lock().map_err(|e| e.to_string())?;

    conn.execute(
        "INSERT INTO product (name, sku, barcode, category_id, description, purchase_price, selling_price, unit, minimum_stock, has_expiration, supplier_id)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11)",
        (
            &product.name,
            &product.sku,
            &product.barcode,
            &product.category_id,
            &product.description,
            &product.purchase_price,
            &product.selling_price,
            &product.unit,
            &product.minimum_stock,
            &product.has_expiration,
            &product.supplier_id,
        ),
    ).map_err(|e| e.to_string())?;

    Ok(conn.last_insert_rowid())
}

#[tauri::command]
pub fn get_products(state: State<AppState>) -> Result<Vec<Product>, String> {
    let conn = state.db.lock().map_err(|e| e.to_string())?;

    let mut stmt = conn.prepare(
        "SELECT id, name, sku, barcode, category_id, description, purchase_price, selling_price, unit, minimum_stock, has_expiration, supplier_id FROM product"
    ).map_err(|e| e.to_string())?;

    let products = stmt.query_map([], |row| {
        Ok(Product {
            id: row.get(0)?,
            name: row.get(1)?,
            sku: row.get(2)?,
            barcode: row.get(3)?,
            category_id: row.get(4)?,
            description: row.get(5)?,
            purchase_price: row.get(6)?,
            selling_price: row.get(7)?,
            unit: row.get(8)?,
            minimum_stock: row.get(9)?,
            has_expiration: row.get(10)?,
            supplier_id: row.get(11)?,
        })
    }).map_err(|e| e.to_string())?
    .collect::<Result<Vec<_>, _>>()
    .map_err(|e| e.to_string())?;

    Ok(products)
}
use crate::models::{NewCategory, Category, NewSupplier, Supplier};

#[tauri::command]
pub fn add_category(state: State<AppState>, category: NewCategory) -> Result<i64, String> {
    let conn = state.db.lock().map_err(|e| e.to_string())?;
    conn.execute(
        "INSERT INTO category (name) VALUES (?1)",
        [&category.name],
    ).map_err(|e| e.to_string())?;
    Ok(conn.last_insert_rowid())
}

#[tauri::command]
pub fn get_categories(state: State<AppState>) -> Result<Vec<Category>, String> {
    let conn = state.db.lock().map_err(|e| e.to_string())?;
    let mut stmt = conn.prepare("SELECT id, name FROM category")
        .map_err(|e| e.to_string())?;

    let categories = stmt.query_map([], |row| {
        Ok(Category {
            id: row.get(0)?,
            name: row.get(1)?,
        })
    }).map_err(|e| e.to_string())?
    .collect::<Result<Vec<_>, _>>()
    .map_err(|e| e.to_string())?;

    Ok(categories)
}

#[tauri::command]
pub fn add_supplier(state: State<AppState>, supplier: NewSupplier) -> Result<i64, String> {
    let conn = state.db.lock().map_err(|e| e.to_string())?;
    conn.execute(
        "INSERT INTO supplier (company_name, contact_person, phone, email, address)
         VALUES (?1, ?2, ?3, ?4, ?5)",
        (
            &supplier.company_name,
            &supplier.contact_person,
            &supplier.phone,
            &supplier.email,
            &supplier.address,
        ),
    ).map_err(|e| e.to_string())?;
    Ok(conn.last_insert_rowid())
}

#[tauri::command]
pub fn get_suppliers(state: State<AppState>) -> Result<Vec<Supplier>, String> {
    let conn = state.db.lock().map_err(|e| e.to_string())?;
    let mut stmt = conn.prepare(
        "SELECT id, company_name, contact_person, phone, email, address FROM supplier"
    ).map_err(|e| e.to_string())?;

    let suppliers = stmt.query_map([], |row| {
        Ok(Supplier {
            id: row.get(0)?,
            company_name: row.get(1)?,
            contact_person: row.get(2)?,
            phone: row.get(3)?,
            email: row.get(4)?,
            address: row.get(5)?,
        })
    }).map_err(|e| e.to_string())?
    .collect::<Result<Vec<_>, _>>()
    .map_err(|e| e.to_string())?;

    Ok(suppliers)
}