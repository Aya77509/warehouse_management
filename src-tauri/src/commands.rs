use crate::db::AppState;
use crate::models::{NewProduct, Product};
use tauri::State;
use serde_json::json;

#[tauri::command]
pub fn add_product(state: State<AppState>, product: NewProduct) -> Result<i64, String> {
    let mut conn = state.db.lock().map_err(|e| e.to_string())?;
    let tx = conn.transaction().map_err(|e| e.to_string())?;

    tx.execute(
        "INSERT INTO product (name, sku, barcode, category_id, description, purchase_price, selling_price, unit, minimum_stock, has_expiration, expiration_date, supplier_id)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12)",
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
            &product.expiration_date,
            &product.supplier_id,
        ),
    ).map_err(|e| e.to_string())?;

    let product_id = tx.last_insert_rowid();

    tx.execute(
        "INSERT INTO inventory (product_id, current_quantity, reserved_quantity) VALUES (?1, 0, 0)",
        [product_id],
    ).map_err(|e| e.to_string())?;

    tx.commit().map_err(|e| e.to_string())?;

    Ok(product_id)
}

use crate::models::InventoryView;

#[tauri::command]
pub fn get_inventory(state: State<AppState>) -> Result<Vec<InventoryView>, String> {
    let conn = state.db.lock().map_err(|e| e.to_string())?;

    let mut stmt = conn.prepare(
        "SELECT p.id, p.name, p.sku, i.current_quantity, i.reserved_quantity
         FROM inventory i
         JOIN product p ON p.id = i.product_id"
    ).map_err(|e| e.to_string())?;

    let inventory = stmt.query_map([], |row| {
        let current: i32 = row.get(3)?;
        let reserved: i32 = row.get(4)?;
        Ok(InventoryView {
            product_id: row.get(0)?,
            product_name: row.get(1)?,
            sku: row.get(2)?,
            current_quantity: current,
            reserved_quantity: reserved,
            available_quantity: current - reserved,
        })
    }).map_err(|e| e.to_string())?
    .collect::<Result<Vec<_>, _>>()
    .map_err(|e| e.to_string())?;

    Ok(inventory)
}


#[tauri::command]
pub fn adjust_stock(
    state: State<AppState>,
    product_id: i64,
    delta: i32,
    movement_type: String,
    reason: Option<String>,
) -> Result<(), String> {
    let mut conn = state.db.lock().map_err(|e| e.to_string())?;
    let tx = conn.transaction().map_err(|e| e.to_string())?;

    tx.execute(
        "UPDATE inventory SET current_quantity = current_quantity + ?1 WHERE product_id = ?2",
        (delta, product_id),
    ).map_err(|e| e.to_string())?;

    tx.execute(
        "INSERT INTO stock_movement (product_id, change_amount, movement_type, reason)
         VALUES (?1, ?2, ?3, ?4)",
        (product_id, delta, &movement_type, &reason),
    ).map_err(|e| e.to_string())?;

    tx.commit().map_err(|e| e.to_string())?;

    Ok(())
}
use crate::models::StockMovement;

#[tauri::command]
pub fn get_stock_movements(state: State<AppState>) -> Result<Vec<StockMovement>, String> {
    let conn = state.db.lock().map_err(|e| e.to_string())?;

    let mut stmt = conn.prepare(
        "SELECT sm.id, sm.product_id, p.name, sm.change_amount, sm.movement_type, sm.reason, sm.created_at
         FROM stock_movement sm
         JOIN product p ON p.id = sm.product_id
         ORDER BY sm.created_at DESC"
    ).map_err(|e| e.to_string())?;

    let movements = stmt.query_map([], |row| {
        Ok(StockMovement {
            id: row.get(0)?,
            product_id: row.get(1)?,
            product_name: row.get(2)?,
            change_amount: row.get(3)?,
            movement_type: row.get(4)?,
            reason: row.get(5)?,
            created_at: row.get(6)?,
        })
    }).map_err(|e| e.to_string())?
    .collect::<Result<Vec<_>, _>>()
    .map_err(|e| e.to_string())?;

    Ok(movements)
}
#[tauri::command]
pub fn get_products(state: State<AppState>) -> Result<Vec<Product>, String> {
    let conn = state.db.lock().map_err(|e| e.to_string())?;

    let mut stmt = conn.prepare(
        "SELECT id, name, sku, barcode, category_id, description, purchase_price, selling_price, unit, minimum_stock, has_expiration, expiration_date, supplier_id FROM product"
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
            expiration_date: row.get(11)?,
            supplier_id: row.get(12)?,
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

use crate::models::{PurchaseOrder, NewPurchaseOrder};

#[tauri::command]
pub fn create_purchase_order(state: State<AppState>, po: NewPurchaseOrder) -> Result<i64, String> {
    let conn = state.db.lock().map_err(|e| e.to_string())?;

    conn.execute(
        "INSERT INTO purchase_order (supplier_id, product_id, quantity, unit_price, status)
         VALUES (?1, ?2, ?3, ?4, 'PENDING')",
        (po.supplier_id, po.product_id, po.quantity, po.unit_price),
    ).map_err(|e| e.to_string())?;

    Ok(conn.last_insert_rowid())
}

#[tauri::command]
pub fn get_purchase_orders(state: State<AppState>) -> Result<Vec<PurchaseOrder>, String> {
    let conn = state.db.lock().map_err(|e| e.to_string())?;

    let mut stmt = conn.prepare(
        "SELECT po.id, po.supplier_id, s.company_name, po.product_id, p.name,
                po.quantity, po.unit_price, po.status, po.created_at, po.received_at
         FROM purchase_order po
         JOIN supplier s ON s.id = po.supplier_id
         JOIN product p ON p.id = po.product_id
         ORDER BY po.created_at DESC"
    ).map_err(|e| e.to_string())?;

    let orders = stmt.query_map([], |row| {
        let quantity: i32 = row.get(5)?;
        let unit_price: f64 = row.get(6)?;
        Ok(PurchaseOrder {
            id: row.get(0)?,
            supplier_id: row.get(1)?,
            supplier_name: row.get(2)?,
            product_id: row.get(3)?,
            product_name: row.get(4)?,
            quantity,
            unit_price,
            total_amount: quantity as f64 * unit_price,
            status: row.get(7)?,
            created_at: row.get(8)?,
            received_at: row.get(9)?,
        })
    }).map_err(|e| e.to_string())?
    .collect::<Result<Vec<_>, _>>()
    .map_err(|e| e.to_string())?;

    Ok(orders)
}

#[tauri::command]
pub fn receive_purchase_order(state: State<AppState>, po_id: i64) -> Result<(), String> {
    let mut conn = state.db.lock().map_err(|e| e.to_string())?;
    let tx = conn.transaction().map_err(|e| e.to_string())?;

    // Look up the order's product and quantity before we mutate anything
    let (product_id, quantity): (i64, i32) = tx.query_row(
        "SELECT product_id, quantity FROM purchase_order WHERE id = ?1 AND status = 'PENDING'",
        [po_id],
        |row| Ok((row.get(0)?, row.get(1)?)),
    ).map_err(|e| e.to_string())?;

    // Increase inventory
    tx.execute(
        "UPDATE inventory SET current_quantity = current_quantity + ?1 WHERE product_id = ?2",
        (quantity, product_id),
    ).map_err(|e| e.to_string())?;

    // Log the stock movement
    tx.execute(
        "INSERT INTO stock_movement (product_id, change_amount, movement_type, reason)
         VALUES (?1, ?2, 'IN', 'Purchase order received')",
        (product_id, quantity),
    ).map_err(|e| e.to_string())?;

    // Mark the PO as received
    tx.execute(
        "UPDATE purchase_order SET status = 'RECEIVED', received_at = CURRENT_TIMESTAMP WHERE id = ?1",
        [po_id],
    ).map_err(|e| e.to_string())?;

    tx.commit().map_err(|e| e.to_string())?;

    Ok(())
}

use crate::models::{SalesOrder, NewSalesOrder};

#[tauri::command]

pub fn create_sales_order(state: State<AppState>, so: NewSalesOrder) -> Result<i64, String> {
    let conn = state.db.lock().map_err(|e| e.to_string())?;

    conn.execute(
        "INSERT INTO sales_order (customer_id, product_id, quantity, unit_price, status)
         VALUES (?1, ?2, ?3, ?4, 'PENDING')",
        (so.customer_id, so.product_id, so.quantity, so.unit_price),
    ).map_err(|e| e.to_string())?;

    Ok(conn.last_insert_rowid())
}

#[tauri::command]
pub fn get_sales_orders(state: State<AppState>) -> Result<Vec<SalesOrder>, String> {
    let conn = state.db.lock().map_err(|e| e.to_string())?;

    let mut stmt = conn.prepare(
        "SELECT so.id, so.customer_id, c.name, so.product_id, p.name,
                so.quantity, so.unit_price, so.status, so.created_at, so.shipped_at
         FROM sales_order so
         JOIN customer c ON c.id = so.customer_id
         JOIN product p ON p.id = so.product_id
         ORDER BY so.created_at DESC"
    ).map_err(|e| e.to_string())?;

    let result = stmt.query_map([], |row| {
        let quantity: i32 = row.get(5)?;
        let unit_price: f64 = row.get(6)?;
        Ok(SalesOrder {
            id: row.get(0)?,
            customer_id: row.get(1)?,
            customer_name: row.get(2)?,
            product_id: row.get(3)?,
            product_name: row.get(4)?,
            quantity,
            unit_price,
            total_amount: quantity as f64 * unit_price,
            status: row.get(7)?,
            created_at: row.get(8)?,
            shipped_at: row.get(9)?,
        })
    }).map_err(|e| e.to_string())?
    .collect::<Result<Vec<_>, _>>()
    .map_err(|e| e.to_string())?;

    Ok(result)
}

#[tauri::command]
pub fn ship_sales_order(state: State<AppState>, so_id: i64) -> Result<(), String> {
    let mut conn = state.db.lock().map_err(|e| e.to_string())?;
    let tx = conn.transaction().map_err(|e| e.to_string())?;

    let (product_id, quantity): (i64, i32) = tx.query_row(
        "SELECT product_id, quantity FROM sales_order WHERE id = ?1 AND status = 'PENDING'",
        [so_id],
        |row| Ok((row.get(0)?, row.get(1)?)),
    ).map_err(|e| e.to_string())?;

    // Check available stock BEFORE making any changes
    let (current, reserved): (i32, i32) = tx.query_row(
        "SELECT current_quantity, reserved_quantity FROM inventory WHERE product_id = ?1",
        [product_id],
        |row| Ok((row.get(0)?, row.get(1)?)),
    ).map_err(|e| e.to_string())?;

    let available = current - reserved;
    if available < quantity {
        return Err(format!(
            "Insufficient stock: only {} available, but order requires {}",
            available, quantity
        ));
    }

    // Decrease inventory
    tx.execute(
        "UPDATE inventory SET current_quantity = current_quantity - ?1 WHERE product_id = ?2",
        (quantity, product_id),
    ).map_err(|e| e.to_string())?;

    // Log the stock movement (negative change = OUT)
    tx.execute(
        "INSERT INTO stock_movement (product_id, change_amount, movement_type, reason)
         VALUES (?1, ?2, 'OUT', 'Sales order shipped')",
        (product_id, -quantity),
    ).map_err(|e| e.to_string())?;

    // Mark the order as shipped
    tx.execute(
        "UPDATE sales_order SET status = 'SHIPPED', shipped_at = CURRENT_TIMESTAMP WHERE id = ?1",
        [so_id],
    ).map_err(|e| e.to_string())?;

    tx.commit().map_err(|e| e.to_string())?;

    Ok(())
}

#[tauri::command]
pub fn ask_assistant(state: State<AppState>, question: String) -> Result<String, String> {
    let conn = state.db.lock().map_err(|e| e.to_string())?;

    let low_stock: Vec<serde_json::Value> = {
        let mut stmt = conn.prepare(
            "SELECT p.name, p.sku, i.current_quantity, p.minimum_stock
             FROM inventory i JOIN product p ON p.id = i.product_id
             WHERE i.current_quantity < p.minimum_stock"
        ).map_err(|e| e.to_string())?;
        let result = stmt.query_map([], |row| {
            Ok(json!({
                "name": row.get::<_, String>(0)?,
                "sku": row.get::<_, String>(1)?,
                "current_quantity": row.get::<_, i32>(2)?,
                "minimum_stock": row.get::<_, i32>(3)?,
            }))
        }).map_err(|e| e.to_string())?
        .collect::<Result<Vec<_>, _>>()
        .map_err(|e| e.to_string())?;
        result
    };

    let inventory: Vec<serde_json::Value> = {
        let mut stmt = conn.prepare(
            "SELECT p.name, p.sku, i.current_quantity FROM inventory i JOIN product p ON p.id = i.product_id"
        ).map_err(|e| e.to_string())?;
        let result = stmt.query_map([], |row| {
            Ok(json!({
                "name": row.get::<_, String>(0)?,
                "sku": row.get::<_, String>(1)?,
                "current_quantity": row.get::<_, i32>(2)?,
            }))
        }).map_err(|e| e.to_string())?
        .collect::<Result<Vec<_>, _>>()
        .map_err(|e| e.to_string())?;
        result
    };

    let pending_pos: Vec<serde_json::Value> = {
        let mut stmt = conn.prepare(
            "SELECT s.company_name, p.name, po.quantity, po.created_at
             FROM purchase_order po
             JOIN supplier s ON s.id = po.supplier_id
             JOIN product p ON p.id = po.product_id
             WHERE po.status = 'PENDING'"
        ).map_err(|e| e.to_string())?;
        let result = stmt.query_map([], |row| {
            Ok(json!({
                "supplier": row.get::<_, String>(0)?,
                "product": row.get::<_, String>(1)?,
                "quantity": row.get::<_, i32>(2)?,
                "created_at": row.get::<_, String>(3)?,
            }))
        }).map_err(|e| e.to_string())?
        .collect::<Result<Vec<_>, _>>()
        .map_err(|e| e.to_string())?;
        result
    };

    let recent_movements: Vec<serde_json::Value> = {
        let mut stmt = conn.prepare(
            "SELECT p.name, sm.change_amount, sm.movement_type, sm.reason, sm.created_at
             FROM stock_movement sm JOIN product p ON p.id = sm.product_id
             ORDER BY sm.created_at DESC LIMIT 20"
        ).map_err(|e| e.to_string())?;
        let result = stmt.query_map([], |row| {
            Ok(json!({
                "product": row.get::<_, String>(0)?,
                "change": row.get::<_, i32>(1)?,
                "type": row.get::<_, String>(2)?,
                "reason": row.get::<_, Option<String>>(3)?,
                "date": row.get::<_, String>(4)?,
            }))
        }).map_err(|e| e.to_string())?
        .collect::<Result<Vec<_>, _>>()
        .map_err(|e| e.to_string())?;
        result
    };

    drop(conn);

    let context = json!({
        "inventory": inventory,
        "low_stock_products": low_stock,
        "pending_purchase_orders": pending_pos,
        "recent_stock_movements": recent_movements,
    });

    let prompt = format!(
        "You are a warehouse management assistant. Use ONLY the data below to answer the question. \
         If the answer isn't in the data, say you don't have that information. Be concise.\n\n\
         DATA:\n{}\n\n\
         QUESTION: {}\n\n\
         ANSWER:",
        serde_json::to_string_pretty(&context).map_err(|e| e.to_string())?,
        question
    );

    let client = reqwest::blocking::Client::new();
    let res = client.post("http://localhost:11434/api/generate")
        .json(&json!({
            "model": "llama3.2",
            "prompt": prompt,
            "stream": false
        }))
        .send()
        .map_err(|e| format!("Failed to reach Ollama — is it running? ({})", e))?;

    let body: serde_json::Value = res.json().map_err(|e| e.to_string())?;

    let answer = body.get("response")
        .and_then(|v| v.as_str())
        .unwrap_or("No response from model")
        .to_string();

    Ok(answer)
}

use crate::models::{Customer, NewCustomer};

#[tauri::command]
pub fn add_customer(state: State<AppState>, customer: NewCustomer) -> Result<i64, String> {
    let conn = state.db.lock().map_err(|e| e.to_string())?;
    conn.execute(
        "INSERT INTO customer (name, email, phone, address) VALUES (?1, ?2, ?3, ?4)",
        (&customer.name, &customer.email, &customer.phone, &customer.address),
    ).map_err(|e| e.to_string())?;
    Ok(conn.last_insert_rowid())
}

#[tauri::command]
pub fn get_customers(state: State<AppState>) -> Result<Vec<Customer>, String> {
    let conn = state.db.lock().map_err(|e| e.to_string())?;
    let mut stmt = conn.prepare("SELECT id, name, email, phone, address FROM customer")
        .map_err(|e| e.to_string())?;

    let result = stmt.query_map([], |row| {
        Ok(Customer {
            id: row.get(0)?,
            name: row.get(1)?,
            email: row.get(2)?,
            phone: row.get(3)?,
            address: row.get(4)?,
        })
    }).map_err(|e| e.to_string())?
    .collect::<Result<Vec<_>, _>>()
    .map_err(|e| e.to_string())?;

    Ok(result)
}

use crate::models::{UpdateCategory, UpdateSupplier, UpdateCustomer, UpdateProduct};

// ===== CATEGORY =====
#[tauri::command]
pub fn update_category(state: State<AppState>, category: UpdateCategory) -> Result<(), String> {
    let conn = state.db.lock().map_err(|e| e.to_string())?;
    conn.execute(
        "UPDATE category SET name = ?1 WHERE id = ?2",
        (&category.name, category.id),
    ).map_err(|e| e.to_string())?;
    Ok(())
}

#[tauri::command]
pub fn delete_category(state: State<AppState>, category_id: i64) -> Result<(), String> {
    let conn = state.db.lock().map_err(|e| e.to_string())?;
    let product_count: i64 = conn.query_row(
        "SELECT COUNT(*) FROM product WHERE category_id = ?1",
        [category_id],
        |row| row.get(0),
    ).map_err(|e| e.to_string())?;
    if product_count > 0 {
        return Err(format!(
            "Cannot delete category: {} product(s) still use it",
            product_count
        ));
    }
    conn.execute("DELETE FROM category WHERE id = ?1", [category_id])
        .map_err(|e| e.to_string())?;
    Ok(())
}

// ===== SUPPLIER =====
#[tauri::command]
pub fn update_supplier(state: State<AppState>, supplier: UpdateSupplier) -> Result<(), String> {
    let conn = state.db.lock().map_err(|e| e.to_string())?;
    conn.execute(
        "UPDATE supplier SET company_name = ?1, contact_person = ?2, phone = ?3, email = ?4, address = ?5 WHERE id = ?6",
        (
            &supplier.company_name,
            &supplier.contact_person,
            &supplier.phone,
            &supplier.email,
            &supplier.address,
            supplier.id,
        ),
    ).map_err(|e| e.to_string())?;
    Ok(())
}

#[tauri::command]
pub fn delete_supplier(state: State<AppState>, supplier_id: i64) -> Result<(), String> {
    let conn = state.db.lock().map_err(|e| e.to_string())?;
    let product_count: i64 = conn.query_row(
        "SELECT COUNT(*) FROM product WHERE supplier_id = ?1",
        [supplier_id],
        |row| row.get(0),
    ).map_err(|e| e.to_string())?;
    let po_count: i64 = conn.query_row(
        "SELECT COUNT(*) FROM purchase_order WHERE supplier_id = ?1",
        [supplier_id],
        |row| row.get(0),
    ).map_err(|e| e.to_string())?;
    if product_count > 0 || po_count > 0 {
        return Err(format!(
            "Cannot delete supplier: {} product(s) and {} purchase order(s) reference it",
            product_count, po_count
        ));
    }
    conn.execute("DELETE FROM supplier WHERE id = ?1", [supplier_id])
        .map_err(|e| e.to_string())?;
    Ok(())
}

// ===== CUSTOMER =====
#[tauri::command]
pub fn update_customer(state: State<AppState>, customer: UpdateCustomer) -> Result<(), String> {
    let conn = state.db.lock().map_err(|e| e.to_string())?;
    conn.execute(
        "UPDATE customer SET name = ?1, email = ?2, phone = ?3, address = ?4 WHERE id = ?5",
        (&customer.name, &customer.email, &customer.phone, &customer.address, customer.id),
    ).map_err(|e| e.to_string())?;
    Ok(())
}

#[tauri::command]
pub fn delete_customer(state: State<AppState>, customer_id: i64) -> Result<(), String> {
    let conn = state.db.lock().map_err(|e| e.to_string())?;
    let so_count: i64 = conn.query_row(
        "SELECT COUNT(*) FROM sales_order WHERE customer_id = ?1",
        [customer_id],
        |row| row.get(0),
    ).map_err(|e| e.to_string())?;
    if so_count > 0 {
        return Err(format!(
            "Cannot delete customer: {} sales order(s) reference them",
            so_count
        ));
    }
    conn.execute("DELETE FROM customer WHERE id = ?1", [customer_id])
        .map_err(|e| e.to_string())?;
    Ok(())
}

// ===== PRODUCT =====
#[tauri::command]
pub fn update_product(state: State<AppState>, product: UpdateProduct) -> Result<(), String> {
    let conn = state.db.lock().map_err(|e| e.to_string())?;
    conn.execute(
        "UPDATE product SET name = ?1, sku = ?2, barcode = ?3, category_id = ?4, description = ?5,
         purchase_price = ?6, selling_price = ?7, unit = ?8, minimum_stock = ?9,
         has_expiration = ?10, expiration_date = ?11, supplier_id = ?12
         WHERE id = ?13",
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
            &product.expiration_date,
            &product.supplier_id,
            product.id,
        ),
    ).map_err(|e| e.to_string())?;
    Ok(())
}

#[tauri::command]
pub fn delete_product(state: State<AppState>, product_id: i64) -> Result<(), String> {
    let conn = state.db.lock().map_err(|e| e.to_string())?;

    let current_qty: i32 = conn.query_row(
        "SELECT current_quantity FROM inventory WHERE product_id = ?1",
        [product_id],
        |row| row.get(0),
    ).map_err(|e| e.to_string())?;
    if current_qty != 0 {
        return Err(format!(
            "Cannot delete product: it still has {} units in stock. Adjust stock to 0 first.",
            current_qty
        ));
    }

    let movement_count: i64 = conn.query_row(
        "SELECT COUNT(*) FROM stock_movement WHERE product_id = ?1",
        [product_id],
        |row| row.get(0),
    ).map_err(|e| e.to_string())?;
    let po_count: i64 = conn.query_row(
        "SELECT COUNT(*) FROM purchase_order WHERE product_id = ?1",
        [product_id],
        |row| row.get(0),
    ).map_err(|e| e.to_string())?;
    let so_count: i64 = conn.query_row(
        "SELECT COUNT(*) FROM sales_order WHERE product_id = ?1",
        [product_id],
        |row| row.get(0),
    ).map_err(|e| e.to_string())?;
    if movement_count > 0 || po_count > 0 || so_count > 0 {
        return Err(
            "Cannot delete product: it has order or movement history. Products with history are kept for audit purposes.".to_string()
        );
    }

    conn.execute("DELETE FROM inventory WHERE product_id = ?1", [product_id])
        .map_err(|e| e.to_string())?;
    conn.execute("DELETE FROM product WHERE id = ?1", [product_id])
        .map_err(|e| e.to_string())?;
    Ok(())
}