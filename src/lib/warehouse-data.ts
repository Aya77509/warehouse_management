// Mock data layer for WarehouseOS frontend design.
// Mirrors the shape of the Tauri/rusqlite backend so it can be swapped
// out for `invoke()` calls later without touching any component.

export type Role = "ADMIN" | "STAFF";

export const CURRENT_USER = {
  name: "Alex Morgan",
  email: "alex@warehouseos.app",
  role: "ADMIN" as Role,
  initials: "AM",
};

export type Product = {
  id: string;
  sku: string;
  name: string;
  category: string;
  supplier: string;
  stock: number;
  reorder: number;
  unit: string;
  cost: number;
  price: number;
  updated: string;
};

export const products: Product[] = [
  { id: "p1", sku: "SKU-10241", name: "Bosch Impact Driver 18V", category: "Power Tools", supplier: "Bosch DE", stock: 42, reorder: 15, unit: "pcs", cost: 89.5, price: 149.0, updated: "2h ago" },
  { id: "p2", sku: "SKU-10242", name: "3M N95 Respirator (10pk)", category: "Safety", supplier: "3M Nordics", stock: 8, reorder: 25, unit: "box", cost: 22.0, price: 39.9, updated: "5h ago" },
  { id: "p3", sku: "SKU-10243", name: "Steel Bearing 6205-2RS", category: "Bearings", supplier: "SKF AB", stock: 320, reorder: 100, unit: "pcs", cost: 4.2, price: 9.5, updated: "1d ago" },
  { id: "p4", sku: "SKU-10244", name: "Hydraulic Hose 1/2\" 3m", category: "Hydraulics", supplier: "Parker Hannifin", stock: 0, reorder: 20, unit: "pcs", cost: 34.0, price: 64.0, updated: "3d ago" },
  { id: "p5", sku: "SKU-10245", name: "LED Work Light 50W", category: "Lighting", supplier: "Philips Pro", stock: 76, reorder: 30, unit: "pcs", cost: 18.5, price: 44.0, updated: "6h ago" },
  { id: "p6", sku: "SKU-10246", name: "Nitrile Gloves L (100pk)", category: "Safety", supplier: "Ansell", stock: 14, reorder: 40, unit: "box", cost: 11.0, price: 21.5, updated: "1h ago" },
  { id: "p7", sku: "SKU-10247", name: "Cordless Drill Battery 5Ah", category: "Power Tools", supplier: "Bosch DE", stock: 27, reorder: 12, unit: "pcs", cost: 62.0, price: 109.0, updated: "9h ago" },
  { id: "p8", sku: "SKU-10248", name: "Stainless Bolt M8x40 (50pk)", category: "Fasteners", supplier: "Würth", stock: 512, reorder: 150, unit: "box", cost: 6.4, price: 13.9, updated: "2d ago" },
  { id: "p9", sku: "SKU-10249", name: "Grease Cartridge NLGI-2", category: "Lubricants", supplier: "Mobil", stock: 5, reorder: 20, unit: "pcs", cost: 8.9, price: 18.0, updated: "4h ago" },
  { id: "p10", sku: "SKU-10250", name: "Circular Saw Blade 190mm", category: "Power Tools", supplier: "Makita", stock: 62, reorder: 25, unit: "pcs", cost: 14.0, price: 32.0, updated: "12h ago" },
];

export type OrderStatus = "DRAFT" | "PENDING" | "RECEIVED" | "SHIPPED" | "CANCELLED";

export type PurchaseOrder = {
  id: string;
  number: string;
  supplier: string;
  items: number;
  total: number;
  status: OrderStatus;
  created: string;
  expected: string;
};

export const purchaseOrders: PurchaseOrder[] = [
  { id: "po1", number: "PO-2041", supplier: "Bosch DE", items: 12, total: 3420.5, status: "PENDING", created: "Oct 12", expected: "Oct 21" },
  { id: "po2", number: "PO-2040", supplier: "3M Nordics", items: 4, total: 890.0, status: "RECEIVED", created: "Oct 10", expected: "Oct 15" },
  { id: "po3", number: "PO-2039", supplier: "SKF AB", items: 20, total: 5120.0, status: "PENDING", created: "Oct 09", expected: "Oct 22" },
  { id: "po4", number: "PO-2038", supplier: "Parker Hannifin", items: 6, total: 1240.0, status: "DRAFT", created: "Oct 08", expected: "—" },
  { id: "po5", number: "PO-2037", supplier: "Würth", items: 30, total: 2180.0, status: "RECEIVED", created: "Oct 06", expected: "Oct 12" },
  { id: "po6", number: "PO-2036", supplier: "Makita", items: 8, total: 1560.0, status: "CANCELLED", created: "Oct 04", expected: "—" },
];

export type SalesOrder = {
  id: string;
  number: string;
  customer: string;
  items: number;
  total: number;
  status: OrderStatus;
  created: string;
  ship: string;
};

export const salesOrders: SalesOrder[] = [
  { id: "so1", number: "SO-8812", customer: "Nordbygg AB", items: 6, total: 1240.0, status: "PENDING", created: "Oct 13", ship: "Oct 16" },
  { id: "so2", number: "SO-8811", customer: "Verktyg Direkt", items: 12, total: 3410.0, status: "SHIPPED", created: "Oct 12", ship: "Oct 13" },
  { id: "so3", number: "SO-8810", customer: "Skanska Industri", items: 30, total: 8760.0, status: "SHIPPED", created: "Oct 11", ship: "Oct 12" },
  { id: "so4", number: "SO-8809", customer: "Bygg & Co", items: 4, total: 520.0, status: "PENDING", created: "Oct 10", ship: "Oct 15" },
  { id: "so5", number: "SO-8808", customer: "PEAB Service", items: 18, total: 4120.0, status: "DRAFT", created: "Oct 09", ship: "—" },
];

export type Movement = {
  id: string;
  ts: string;
  sku: string;
  product: string;
  type: "RECEIPT" | "SHIPMENT" | "ADJUSTMENT" | "TRANSFER";
  qty: number;
  ref: string;
  user: string;
};

export const movements: Movement[] = [
  { id: "m1", ts: "10:42", sku: "SKU-10242", product: "3M N95 Respirator (10pk)", type: "SHIPMENT", qty: -20, ref: "SO-8811", user: "Alex M." },
  { id: "m2", ts: "10:18", sku: "SKU-10241", product: "Bosch Impact Driver 18V", type: "RECEIPT", qty: 15, ref: "PO-2040", user: "Sofia L." },
  { id: "m3", ts: "09:55", sku: "SKU-10249", product: "Grease Cartridge NLGI-2", type: "ADJUSTMENT", qty: -2, ref: "Damaged", user: "Alex M." },
  { id: "m4", ts: "09:31", sku: "SKU-10248", product: "Stainless Bolt M8x40 (50pk)", type: "RECEIPT", qty: 200, ref: "PO-2037", user: "Sofia L." },
  { id: "m5", ts: "09:02", sku: "SKU-10245", product: "LED Work Light 50W", type: "SHIPMENT", qty: -8, ref: "SO-8810", user: "Marcus K." },
  { id: "m6", ts: "08:48", sku: "SKU-10243", product: "Steel Bearing 6205-2RS", type: "TRANSFER", qty: 50, ref: "WH-A → WH-B", user: "Alex M." },
];

export const suppliers = [
  { id: "s1", name: "Bosch DE", contact: "orders@bosch.de", phone: "+49 711 40040", products: 24, openPOs: 2, spend: 42800 },
  { id: "s2", name: "3M Nordics", contact: "no-orders@3m.com", phone: "+46 8 92 21 00", products: 12, openPOs: 1, spend: 18400 },
  { id: "s3", name: "SKF AB", contact: "trade@skf.com", phone: "+46 31 337 10 00", products: 41, openPOs: 3, spend: 96200 },
  { id: "s4", name: "Parker Hannifin", contact: "eu@parker.com", phone: "+31 20 555 66 77", products: 18, openPOs: 1, spend: 22100 },
  { id: "s5", name: "Würth", contact: "sales@wurth.com", phone: "+49 7940 15 0", products: 62, openPOs: 0, spend: 14300 },
  { id: "s6", name: "Makita", contact: "b2b@makita.eu", phone: "+49 211 43290", products: 15, openPOs: 0, spend: 9800 },
];

export const customers = [
  { id: "c1", name: "Nordbygg AB", contact: "inkop@nordbygg.se", phone: "+46 8 555 12 12", orders: 42, openSOs: 1, revenue: 128400 },
  { id: "c2", name: "Verktyg Direkt", contact: "order@vd.se", phone: "+46 31 700 88 00", orders: 28, openSOs: 0, revenue: 89200 },
  { id: "c3", name: "Skanska Industri", contact: "supply@skanska.se", phone: "+46 10 448 00 00", orders: 61, openSOs: 2, revenue: 312500 },
  { id: "c4", name: "Bygg & Co", contact: "hello@byggco.se", phone: "+46 40 200 20 20", orders: 12, openSOs: 1, revenue: 24200 },
  { id: "c5", name: "PEAB Service", contact: "service@peab.se", phone: "+46 431 890 00", orders: 34, openSOs: 1, revenue: 142800 },
];

export const categories = [
  { id: "cat1", name: "Power Tools", products: 3, value: 12400, updated: "Oct 12" },
  { id: "cat2", name: "Safety", products: 2, value: 3200, updated: "Oct 11" },
  { id: "cat3", name: "Bearings", products: 1, value: 1344, updated: "Oct 08" },
  { id: "cat4", name: "Hydraulics", products: 1, value: 0, updated: "Oct 05" },
  { id: "cat5", name: "Lighting", products: 1, value: 1406, updated: "Oct 10" },
  { id: "cat6", name: "Fasteners", products: 1, value: 3276, updated: "Oct 09" },
  { id: "cat7", name: "Lubricants", products: 1, value: 44, updated: "Oct 11" },
];

// Chart series
export const revenueTrend = [
  { day: "Mon", revenue: 4200, orders: 12 },
  { day: "Tue", revenue: 5100, orders: 18 },
  { day: "Wed", revenue: 3800, orders: 11 },
  { day: "Thu", revenue: 6400, orders: 22 },
  { day: "Fri", revenue: 7200, orders: 26 },
  { day: "Sat", revenue: 4800, orders: 14 },
  { day: "Sun", revenue: 3200, orders: 9 },
];

export const stockByCategory = [
  { name: "Power Tools", value: 131 },
  { name: "Safety", value: 22 },
  { name: "Bearings", value: 320 },
  { name: "Fasteners", value: 512 },
  { name: "Lighting", value: 76 },
  { name: "Lubricants", value: 5 },
];

export const statusColor: Record<OrderStatus, string> = {
  DRAFT: "bg-muted text-muted-foreground",
  PENDING: "bg-warning-soft text-warning-foreground",
  RECEIVED: "bg-success-soft text-success",
  SHIPPED: "bg-success-soft text-success",
  CANCELLED: "bg-destructive-soft text-destructive",
};

export function stockState(p: Product) {
  if (p.stock === 0) return { label: "OUT", cls: "bg-destructive-soft text-destructive" };
  if (p.stock < p.reorder) return { label: "LOW", cls: "bg-warning-soft text-warning-foreground" };
  return { label: "OK", cls: "bg-success-soft text-success" };
}
