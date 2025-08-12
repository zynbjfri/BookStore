"use client";

import "./styles/globals.css";
import "./styles/singleProduct.css";
import "./styles/cart.css";
import "bootstrap/dist/css/bootstrap.rtl.min.css";
import GlobalToast from "@/app/components/ui/GlobalToast";
import SessionProviderWrapper from "./components/ui/auth/SessionProviderWrapper";
import Header from "./components/layout/Header";
import Footer from "./components/layout/Footer";
import { SidebarProvider } from "@/app/context/SidebarContext";
import { usePathname } from "next/navigation";
import { CartProvider } from "./context/CartContext";

export default function RootLayoutClient({ children }) {
  const pathname = usePathname();
  const isAdminRoute = pathname.startsWith("/admin");

  return (
    <html lang="fa" dir="rtl">
      <body className="d-flex flex-column min-vh-100 m-0 p-0">
        <SessionProviderWrapper>
          <CartProvider>
            <SidebarProvider>
              {!isAdminRoute && <Header />}
              <main className="flex-grow-1 d-flex flex-column p-0 m-0 bg-light-purple">
                {children}
              </main>
              {!isAdminRoute && <Footer />}
            </SidebarProvider>
            <GlobalToast />
          </CartProvider>
        </SessionProviderWrapper>
      </body>
    </html>
  );
}
