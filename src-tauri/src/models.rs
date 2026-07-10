use serde::{Deserialize, Serialize};

#[derive(Serialize, Deserialize, Debug)]
pub struct Product {
    pub id: i64,
    pub name: String,
    pub sku: String,
    pub barcode: Option<String>,
    pub category_id: Option<i64>,
    pub description: Option<String>,
    pub purchase_price: f64,
    pub selling_price: f64,
    pub unit: String,
    pub minimum_stock: i32,
    pub has_expiration: bool,
    pub expiration_date: Option<String>,
    pub supplier_id: Option<i64>,
}

#[derive(Deserialize, Debug)]
pub struct NewProduct {
    pub name: String,
    pub sku: String,
    pub barcode: Option<String>,
    pub category_id: Option<i64>,
    pub description: Option<String>,
    pub purchase_price: f64,
    pub selling_price: f64,
    pub unit: String,
    pub minimum_stock: i32,
    pub has_expiration: bool,
    pub expiration_date: Option<String>,
    pub supplier_id: Option<i64>,
}

#[derive(Serialize, Deserialize, Debug)]
pub struct Category {
    pub id: i64,
    pub name: String,
}

#[derive(Deserialize, Debug)]
pub struct NewCategory {
    pub name: String,
}

#[derive(Serialize, Deserialize, Debug)]
pub struct Supplier {
    pub id: i64,
    pub company_name: String,
    pub contact_person: Option<String>,
    pub phone: Option<String>,
    pub email: Option<String>,
    pub address: Option<String>,
}

#[derive(Deserialize, Debug)]
pub struct NewSupplier {
    pub company_name: String,
    pub contact_person: Option<String>,
    pub phone: Option<String>,
    pub email: Option<String>,
    pub address: Option<String>,
}

#[derive(Serialize, Deserialize, Debug)]
pub struct InventoryView {
    pub product_id: i64,
    pub product_name: String,
    pub sku: String,
    pub current_quantity: i32,
    pub reserved_quantity: i32,
    pub available_quantity: i32,
}

#[derive(Serialize, Deserialize, Debug)]
pub struct StockMovement {
    pub id: i64,
    pub product_id: i64,
    pub product_name: String,
    pub change_amount: i32,
    pub movement_type: String,
    pub reason: Option<String>,
    pub created_at: String,
}

#[derive(Serialize, Deserialize, Debug)]
pub struct PurchaseOrder {
    pub id: i64,
    pub supplier_id: i64,
    pub supplier_name: String,
    pub product_id: i64,
    pub product_name: String,
    pub quantity: i32,
    pub unit_price: f64,
    pub total_amount: f64,
    pub status: String,
    pub created_at: String,
    pub received_at: Option<String>,
}

#[derive(Deserialize, Debug)]
pub struct NewPurchaseOrder {
    pub supplier_id: i64,
    pub product_id: i64,
    pub quantity: i32,
    pub unit_price: f64,
}


#[derive(Serialize, Deserialize, Debug)]
pub struct SalesOrder {
    pub id: i64,
    pub customer_id: i64,
    pub customer_name: String,
    pub product_id: i64,
    pub product_name: String,
    pub quantity: i32,
    pub unit_price: f64,
    pub total_amount: f64,
    pub status: String,
    pub created_at: String,
    pub shipped_at: Option<String>,
}

#[derive(Deserialize, Debug)]
pub struct NewSalesOrder {
    pub customer_id: i64,
    pub product_id: i64,
    pub quantity: i32,
    pub unit_price: f64,
}

#[derive(Serialize, Deserialize, Debug)]
pub struct Customer {
    pub id: i64,
    pub name: String,
    pub email: Option<String>,
    pub phone: Option<String>,
    pub address: Option<String>,
}

#[derive(Deserialize, Debug)]
pub struct NewCustomer {
    pub name: String,
    pub email: Option<String>,
    pub phone: Option<String>,
    pub address: Option<String>,
}


#[derive(Deserialize, Debug)]
pub struct UpdateCategory {
    pub id: i64,
    pub name: String,
}

#[derive(Deserialize, Debug)]
pub struct UpdateSupplier {
    pub id: i64,
    pub company_name: String,
    pub contact_person: Option<String>,
    pub phone: Option<String>,
    pub email: Option<String>,
    pub address: Option<String>,
}

#[derive(Deserialize, Debug)]
pub struct UpdateCustomer {
    pub id: i64,
    pub name: String,
    pub email: Option<String>,
    pub phone: Option<String>,
    pub address: Option<String>,
}

#[derive(Deserialize, Debug)]
pub struct UpdateProduct {
    pub id: i64,
    pub name: String,
    pub sku: String,
    pub barcode: Option<String>,
    pub category_id: Option<i64>,
    pub description: Option<String>,
    pub purchase_price: f64,
    pub selling_price: f64,
    pub unit: String,
    pub minimum_stock: i32,
    pub has_expiration: bool,
    pub expiration_date: Option<String>,
    pub supplier_id: Option<i64>,
}