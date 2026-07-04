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