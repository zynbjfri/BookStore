"use client";

import "./styles/globals.css";
import "bootstrap/dist/css/bootstrap.rtl.min.css";
import GlobalToast from "@/app/components/ui/GlobalToast";
import SessionProviderWrapper from "./components/ui/auth/SessionProviderWrapper";
import Header from "./components/layout/Header";
import Footer from "./components/layout/Footer";
import { SidebarProvider } from "@/app/context/SidebarContext";
import { usePathname } from "next/navigation";
import ScrollToTop from "./components/ui/ScrollToTop";

export default function RootLayoutClient({ children }) {
  const pathname = usePathname();
  const isAdminRoute = pathname.startsWith("/admin");
  const isUserRoute = pathname.startsWith("/user");

  return (
    <html lang="fa" dir="rtl">
      <body className="d-flex flex-column min-vh-100 m-0 p-0">
        <SessionProviderWrapper>
          <SidebarProvider>
            <ScrollToTop />
            {!isAdminRoute && !isUserRoute && <Header />}
            <main className="flex-grow-1 d-flex flex-column p-0 m-0 bg-light-purple">
              {children}
            </main>
            {!isAdminRoute && !isUserRoute && <Footer />}
          </SidebarProvider>
          <GlobalToast />
        </SessionProviderWrapper>
      </body>
    </html>
  );
}
