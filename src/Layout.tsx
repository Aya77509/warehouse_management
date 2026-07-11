import { Outlet } from "react-router-dom";
import { AppSidebar } from "./components/warehouse/AppSidebar";
import { Toaster } from "@/components/ui/sonner";

export default function Layout() {
  return (
    <div className="flex min-h-screen w-full bg-background text-foreground">
      <AppSidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Outlet />
      </div>
      <Toaster />
    </div>
  );
}