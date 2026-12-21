"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Header from "./Header";
import FloatingMoon from "./FloatingMoon";
import Footer from "./Footer";

export default function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith("/admin");
  const scrollRef = useRef<HTMLDivElement>(null);

  // On phones the content scrolls in its own box, so start each page at the top.
  useEffect(() => {
    scrollRef.current?.scrollTo(0, 0);
  }, [pathname]);

  if (isAdmin) {
    return <>{children}</>;
  }

  return (
    <div className="flex h-dvh flex-col overflow-hidden md:h-auto md:min-h-screen md:overflow-visible">
      <Header />
      <FloatingMoon />
      <div
        id="site-scroll"
        ref={scrollRef}
        className="flex min-h-0 flex-1 flex-col overflow-y-auto md:overflow-visible"
      >
        <div className="flex shrink-0 grow flex-col">{children}</div>
        <div className="shrink-0">
          <Footer />
        </div>
      </div>
    </div>
  );
}
