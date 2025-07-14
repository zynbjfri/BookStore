import Header from "@/app/components/ui/Header";
import Sidebar from "@/app/components/ui/user/Sidebar";
import { SidebarProvider } from "@/app/context/SidebarContext";

export default function UserPanelLayout({ children }) {
  return (
    <SidebarProvider>
      <div className="vh-100 d-flex flex-nowrap">
        <div className="p-0 sidebar-wrapper">
          <Sidebar />
        </div>

        <div className="d-flex flex-column flex-grow-1 p-0">
          <Header />
          <main className="p-4">{children}</main>
        </div>
      </div>
    </SidebarProvider>
  );
}
