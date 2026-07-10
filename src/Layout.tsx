import { NavLink, Outlet } from "react-router-dom";

const navItems = [
  { to: "/", label: "Dashboard", end: true },
  { to: "/products", label: "Products" },
  { to: "/categories", label: "Categories" },
  { to: "/suppliers", label: "Suppliers" },
  { to: "/customers", label: "Customers" },
  { to: "/inventory", label: "Inventory" },
  { to: "/movements", label: "Stock Movements" },
  { to: "/purchase-orders", label: "Purchase Orders" },
  { to: "/sales-orders", label: "Sales Orders" },
  { to: "/assistant", label: "AI Assistant" },
];

export default function Layout() {
  return (
    <div style={{ display: "flex", minHeight: "100vh", fontFamily: "sans-serif" }}>
      <nav
        style={{
          width: 220,
          background: "#fff",
          borderRight: "1px solid #e5e7eb",
          padding: "24px 16px",
          flexShrink: 0,
        }}
      >
        <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 24, paddingLeft: 8 }}>
          Warehouse ERP
        </div>
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            style={({ isActive }) => ({
              display: "block",
              padding: "10px 12px",
              borderRadius: 8,
              marginBottom: 2,
              fontSize: 13,
              textDecoration: "none",
              color: isActive ? "#2969ED" : "#374151",
              background: isActive ? "#eef3ff" : "transparent",
              fontWeight: isActive ? 600 : 400,
            })}
          >
            {item.label}
          </NavLink>
        ))}
      </nav>
      <main style={{ flex: 1, padding: "28px 32px", background: "#f9fafb", overflowY: "auto" }}>
        <Outlet />
      </main>
    </div>
  );
}