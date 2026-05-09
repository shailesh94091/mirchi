import { useEffect, useState } from "react";

export default function PWAInstallPrompt() {
  const [deferred, setDeferred] = useState(null);
  const [show, setShow] = useState(false);
  const [permState, setPermState] = useState("default");

  useEffect(() => {
    // Register service worker
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }

    const onBefore = (e) => {
      e.preventDefault();
      setDeferred(e);
      // Only show if not dismissed in last 7 days
      const last = parseInt(localStorage.getItem("mirchi_pwa_dismissed") || "0", 10);
      if (Date.now() - last > 7 * 24 * 60 * 60 * 1000) {
        setTimeout(() => setShow(true), 8000);
      }
    };
    window.addEventListener("beforeinstallprompt", onBefore);

    if ("Notification" in window) setPermState(Notification.permission);

    return () => window.removeEventListener("beforeinstallprompt", onBefore);
  }, []);

  const install = async () => {
    if (!deferred) { setShow(false); return; }
    deferred.prompt();
    await deferred.userChoice;
    setDeferred(null);
    setShow(false);
  };

  const dismiss = () => {
    setShow(false);
    localStorage.setItem("mirchi_pwa_dismissed", Date.now().toString());
  };

  const enableNotifications = async () => {
    if (!("Notification" in window)) return;
    const r = await Notification.requestPermission();
    setPermState(r);
    if (r === "granted") {
      try {
        new Notification("MIRCHI", { body: "🔥 Notifications enabled. We'll ping you when drops go live.", icon: "/icon-192.png" });
      } catch (_) {}
    }
  };

  if (!show && permState === "granted") return null;

  return (
    <>
      {show && (
        <div className="fixed bottom-44 lg:bottom-32 left-5 right-5 lg:left-auto lg:right-10 lg:w-[360px] z-[60] glass-deep border border-mirchi-red/30 p-4 animate-fade-up" data-testid="pwa-install-prompt">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded bg-mirchi-red flex items-center justify-center flex-shrink-0">
              <span className="material-symbols-outlined text-white" style={{ fontVariationSettings: "'FILL' 1" }}>install_mobile</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-white font-bold uppercase tracking-widest text-xs mb-1">Install MIRCHI</p>
              <p className="text-on-surface-variant text-[12px] leading-snug mb-3">Add to home screen for first-access drops & order tracking.</p>
              <div className="flex gap-2">
                <button onClick={install} className="bg-mirchi-red text-white px-4 py-2 font-bold uppercase tracking-widest text-[10px]" data-testid="pwa-install-btn">Install</button>
                <button onClick={dismiss} className="border border-white/15 text-on-surface-variant px-4 py-2 font-bold uppercase tracking-widest text-[10px]">Later</button>
              </div>
            </div>
            <button onClick={dismiss} className="text-on-surface-variant hover:text-white"><span className="material-symbols-outlined text-[20px]">close</span></button>
          </div>
        </div>
      )}
      {permState === "default" && !show && (
        <button onClick={enableNotifications} className="hidden md:flex fixed bottom-44 right-10 z-30 items-center gap-2 px-4 py-2 glass-panel hover:border-mirchi-red border border-white/10 text-white text-[10px] uppercase tracking-widest font-bold" data-testid="enable-notifications-btn">
          <span className="material-symbols-outlined text-[16px] text-mirchi-red">notifications_active</span>
          Drop Alerts
        </button>
      )}
    </>
  );
}
