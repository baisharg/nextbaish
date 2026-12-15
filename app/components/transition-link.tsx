"use client";

import { Link } from "next-view-transitions";
import { ComponentProps } from "react";

// Let Next prefetch and reuse route segments. Forcing a full prefetch
// downloads the shared layout again for every visible destination.
export function TransitionLink({ scroll = true, ...props }: ComponentProps<typeof Link>) {
  return <Link scroll={scroll} {...props} />;
}
