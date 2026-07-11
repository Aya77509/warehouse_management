import { useState, useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";
import Dashboard from "../Dashboard";
import { Product, Category, StockMovement, PurchaseOrder, SalesOrder } from "../types";
import { TopBar } from "@/components/warehouse/TopBar";

interface InventoryView {
  product_id: number;
  product_name: string;
  sku: string;
  current_quantity: number;
  reserved_quantity: number;
  available_quantity: number;
}

export default function DashboardPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [inventory, setInventory] = useState<InventoryView[]>([]);
  const [movements, setMovements] = useState<StockMovement[]>([]);
  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>([]);
  const [salesOrders, setSalesOrders] = useState<SalesOrder[]>([]);

  useEffect(() => {
    invoke<Product[]>("get_products").then(setProducts);
    invoke<Category[]>("get_categories").then(setCategories);
    invoke<InventoryView[]>("get_inventory").then(setInventory);
    invoke<StockMovement[]>("get_stock_movements").then(setMovements);
    invoke<PurchaseOrder[]>("get_purchase_orders").then(setPurchaseOrders);
    invoke<SalesOrder[]>("get_sales_orders").then(setSalesOrders);
  }, []);

  const today = new Date().toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  return (
    <>
      <TopBar title="Dashboard" subtitle={`${today} · Örebro DC`} />
      <div className="flex-1 overflow-y-auto px-6 py-5">
        <Dashboard
          products={products}
          categories={categories}
          inventory={inventory}
          movements={movements}
          purchaseOrders={purchaseOrders}
          salesOrders={salesOrders}
        />
      </div>
    </>
  );
}