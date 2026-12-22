"use client";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

function RouteWatcher({ onRouteChange }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const key = `${pathname}?${searchParams?.toString() || ""}`;
  const prev = useRef(key);

  useEffect(() => {
    if (prev.current !== key) {
      prev.current = key;
      onRouteChange();
    }
  }, [key, onRouteChange]);

  return null;
}

export default function ForgeLoader() {
  const [visible, setVisible] = useState(false);
  const [phase, setPhase] = useState("idle"); // idle | entering | exiting
  const visibleRef = useRef(false);
  const mountedRef = useRef(true);
  const hideTimer = useRef(null);
  const safetyTimer = useRef(null);
  const exitTimer = useRef(null);

  const clearTimers = useCallback(() => {
    window.clearTimeout(hideTimer.current);
    window.clearTimeout(safetyTimer.current);
    window.clearTimeout(exitTimer.current);
  }, []);

  const finish = useCallback(() => {
    window.clearTimeout(safetyTimer.current);
    if (!mountedRef.current || !visibleRef.current) return;
    setPhase("exiting");
    exitTimer.current = window.setTimeout(() => {
      if (!mountedRef.current) return;
      visibleRef.current = false;
      setVisible(false);
      setPhase("idle");
    }, 260);
  }, []);

  const start = useCallback(() => {
    clearTimers();
    if (!mountedRef.current) return;
    visibleRef.current = true;
    setVisible(true);
    setPhase("entering");
    // Safety auto-finish in case a click redirects back to the same route (e.g. "/" -> "/studio").
    safetyTimer.current = window.setTimeout(finish, 950);
  }, [clearTimers, finish]);

  const handleRouteChange = useCallback(() => {
    if (!visibleRef.current) return;
    hideTimer.current = window.setTimeout(finish, 220);
  }, [finish]);

  useEffect(() => {
    mountedRef.current = true;
    function onClick(event) {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const anchor = event.target?.closest?.("a[href]");
      if (!anchor) return;
      if (anchor.target && anchor.target !== "_self") return;
      if (anchor.hasAttribute("download")) return;

      const rawHref = anchor.getAttribute("href") || "";
      if (!rawHref || rawHref.startsWith("#") || rawHref.startsWith("mailto:") || rawHref.startsWith("tel:")) return;

      let url;
      try {
        url = new URL(anchor.href, window.location.href);
      } catch {
        return;
      }
      if (url.origin !== window.location.origin) return;

      const isBrand = anchor.classList.contains("studio-brand") || anchor.classList.contains("login-brand");
      const sameUrl = url.pathname === window.location.pathname && url.search === window.location.search;
      if (sameUrl && !isBrand) return;

      start();
    }

    document.addEventListener("click", onClick, true);
    return () => {
      mountedRef.current = false;
      document.removeEventListener("click", onClick, true);
      clearTimers();
    };
  }, [start, clearTimers]);

  return (
    <>
      <Suspense fallback={null}>
        <RouteWatcher onRouteChange={handleRouteChange} />
      </Suspense>
      {visible && (
        <div
          className={`forge-loader ${phase === "exiting" ? "is-exiting" : ""}`}
          role="status"
          aria-live="polite"
          aria-label="Loading PortfolioForge"
        >
          <div className="forge-loader-top" aria-hidden="true"><i /></div>
          <div className="forge-loader-center">
            <div className="forge-loader-mark">
              <span>PortfolioForge</span>
              <i aria-hidden="true">.</i>
            </div>
            <div className="forge-loader-track" aria-hidden="true"><i /></div>
            <p className="forge-loader-sub">INITIALIZING WORKSPACE</p>
          </div>
        </div>
      )}
    </>
  );
}
