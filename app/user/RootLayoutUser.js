"use client";

import Header from "@/app/components/ui/Header";
import Sidebar from "@/app/components/ui/user/Sidebar";
import { SidebarProvider } from "@/app/context/SidebarContext";
import { usePathname } from "next/navigation";

export default function RootLayoutUser({ children }) {
  const pathname = usePathname();

  const noLayout =
    pathname.startsWith("/user/wallet/success") ||
    pathname.startsWith("/user/wallet/fail");
    
  if (noLayout) {
    return <>{children}</>;
  }

  return (
    <SidebarProvider>
      <div className="layout-wrapper d-flex vh-100">
        <div className="sidebar-wrapper">
          <Sidebar />
        </div>

        <div className="main-content d-flex flex-column flex-grow-1">
          <Header />
          <main className="py-4 px-3 px-md-4 px-lg-5">{children}</main>
        </div>
      </div>
    </SidebarProvider>
  );
}
