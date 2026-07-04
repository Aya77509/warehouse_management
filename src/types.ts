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