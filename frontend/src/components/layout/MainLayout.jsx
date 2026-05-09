import { Outlet, useLocation } from "react-router-dom";
import TopNav from "./TopNav";
import BottomNav from "./BottomNav";
import Footer from "./Footer";
import CartDrawer from "../CartDrawer";
import AIChat from "../AIChat";
import PWAInstallPrompt from "../PWAInstallPrompt";

export default function MainLayout() {
  const location = useLocation();
  const isAdmin = location.pathname.startsWith("/admin");
  if (isAdmin) return <Outlet />;
  return (
    <div className="bg-surface min-h-screen text-on-surface flex flex-col">
      <TopNav />
      <main className="flex-1 pt-24 pb-32 lg:pb-0">
        <Outlet />
      </main>
      <Footer />
      <BottomNav />
      <CartDrawer />
      <AIChat />
      <PWAInstallPrompt />
      {/* WhatsApp FAB */}
      <a
        href="https://wa.me/919999999999"
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-24 lg:bottom-32 right-5 lg:right-10 z-40 w-12 h-12 lg:w-14 lg:h-14 rounded-full bg-[#25D366] text-white flex items-center justify-center shadow-2xl hover:scale-110 transition-transform"
        aria-label="WhatsApp"
        data-testid="whatsapp-fab"
      >
        <span className="material-symbols-outlined text-[24px]" style={{ fontVariationSettings: "'FILL' 1" }}>chat</span>
      </a>
    </div>
  );
}
