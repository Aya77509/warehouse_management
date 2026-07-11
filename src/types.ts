export interface Product {
  id: number;
  name: string;
  sku: string;
  barcode: string | null;
  category_id: number | null;
  description: string | null;
  purchase_price: number;
  selling_price: number;
  unit: string;
  minimum_stock: number;
  has_expiration: boolean;
  expiration_date: string | null;
  supplier_id: number | null;
}

export interface NewProduct {
  name: string;
  sku: string;
  barcode: string | null;
  category_id: number | null;
  description: string | null;
  purchase_price: number;
  selling_price: number;
  unit: string;
  minimum_stock: number;
  has_expiration: boolean;
  expiration_date: string | null;
  supplier_id: number | null;
}
export interface Category {
  id: number;
  name: string;
}

export interface NewCategory {
  name: string;
}

export interface Supplier {
  id: number;
  company_name: string;
  contact_person: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
}

export interface NewSupplier {
  company_name: string;
  contact_person: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
}

export interface StockMovement {
  id: number;
  product_id: number;
  product_name: string;
  change_amount: number;
  movement_type: string;
  reason: string | null;
  created_at: string;
}

export interface PurchaseOrder {
  id: number;
  supplier_id: number;
  supplier_name: string;
  product_id: number;
  product_name: string;
  quantity: number;
  unit_price: number;
  total_amount: number;
  status: string;
  created_at: string;
  received_at: string | null;
}

export interface NewPurchaseOrder {
  supplier_id: number;
  product_id: number;
  quantity: number;
  unit_price: number;
}

export interface Customer {
  id: number;
  name: string;
  email: string | null;
  phone: string | null;
  address: string | null;
}

export interface NewCustomer {
  name: string;
  email: string | null;
  phone: string | null;
  address: string | null;
}

export interface SalesOrder {
  id: number;
  customer_id: number;
  customer_name: string;
  product_id: number;
  product_name: string;
  quantity: number;
  unit_price: number;
  total_amount: number;
  status: string;
  created_at: string;
  shipped_at: string | null;
}

export interface NewSalesOrder {
  customer_id: number;
  product_id: number;
  quantity: number;
  unit_price: number;
}

export interface UpdateProduct {
  id: number;
  name: string;
  sku: string;
  barcode: string | null;
  category_id: number | null;
  description: string | null;
  purchase_price: number;
  selling_price: number;
  unit: string;
  minimum_stock: number;
  has_expiration: boolean;
  expiration_date: string | null;
  supplier_id: number | null;
}


export interface UpdateCategory {
  id: number;
  name: string;
}

export interface UpdateSupplier {
  id: number;
  company_name: string;
  contact_person: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
}

export interface UpdateCustomer {
  id: number;
  name: string;
  email: string | null;
  phone: string | null;
  address: string | null;
}