"use client";

import dynamic from "next/dynamic";
import { useLCPComplete } from "@/app/hooks/use-lcp-complete";
import { useEffect, useState, type CSSProperties } from "react";

const TimelineThreads = dynamic(() => import("./timeline-threads"), {
  ssr: false,
});

type TimelineThreadsLoaderProps = {
  className?: string;
  style?: CSSProperties;
};

export default function TimelineThreadsLoader(props: TimelineThreadsLoaderProps) {
  const isLCPComplete = useLCPComplete();

  // ThreadPage owns the canvases on section-based pages. Keep the global
  // renderer unmounted there, including across client-side navigation.
  const [sections, setSections] = useState(false);
  useEffect(() => {
    const root = document.documentElement;
    const check = () => setSections(root.dataset.threads === "sections");
    check();
    const observer = new MutationObserver(check);
    observer.observe(root, { attributes: true, attributeFilter: ["data-threads"] });
    return () => observer.disconnect();
  }, []);

  if (sections) return null;

  // Show placeholder until LCP completes
  if (!isLCPComplete) {
    return (
      <div
        className={props.className}
        style={{
          ...props.style,
          background: "linear-gradient(to bottom, #e8e1fc 0%, #ebe5f9 42%, #dad4e8 75%, #d0cad9 100%)",
          opacity: 0.32,
        }}
      />
    );
  }

  return <TimelineThreads {...props} />;
}
