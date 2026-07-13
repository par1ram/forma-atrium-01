import type { AnchorHTMLAttributes } from "react";

export function SkipLink(props: AnchorHTMLAttributes<HTMLAnchorElement>) {
  return (
    <a
      className="fixed left-4 top-4 z-50 -translate-y-24 rounded-full bg-text px-5 py-3 text-sm font-semibold text-ink transition-transform duration-150 focus-visible:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
      {...props}
    />
  );
}
