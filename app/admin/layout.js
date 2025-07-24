import AdminHeader from "@/app/components/ui/Header";
import Sidebar from "@/app/components/ui/Sidebar";
import { SidebarProvider } from "@/app/context/SidebarContext";

export default function AdminPanelLayout({ children }) {
  return (
    <SidebarProvider>
      <div className="layout-wrapper d-flex vh-100">
        <div className="sidebar-wrapper">
          <Sidebar />
        </div>

        <div className="main-content d-flex flex-column flex-grow-1">
          <AdminHeader />
          <main className="py-4 px-3 px-md-4 px-lg-5">{children}</main>
        </div>
      </div>
    </SidebarProvider>
  );
}
