"use client";

import { useEffect, useRef } from "react";

export function Reveal({ children, delay, className = "" }: { children: React.ReactNode; delay?: 1 | 2 | 3; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) { el.classList.add("in"); io.unobserve(el); } }),
      { threshold: 0.12, rootMargin: "0px 0px -60px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return <div ref={ref} className={`reveal ${delay ? "d" + delay : ""} ${className}`}>{children}</div>;
}
