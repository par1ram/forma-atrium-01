import Link from "next/link";
import type {
  AnchorHTMLAttributes,
  ButtonHTMLAttributes,
  ReactNode,
} from "react";

type Tone = "light" | "dark";

const baseClassName =
  "inline-flex min-h-11 items-center justify-center gap-3 rounded-full border px-5 py-3 text-[0.72rem] font-semibold uppercase tracking-[0.16em] transition-[background-color,color,border-color,transform] duration-200 ease-out touch-manipulation focus-visible:outline-2 focus-visible:outline-offset-4 active:translate-y-px";

const toneClassNames: Record<Tone, string> = {
  dark: "border-ink bg-ink text-canvas hover:border-accent hover:bg-accent hover:text-ink focus-visible:outline-ink",
  light:
    "border-text bg-text text-ink shadow-[0_18px_60px_rgba(240,236,227,0.16)] hover:border-text hover:bg-transparent hover:text-text focus-visible:outline-text",
};

function getClassName(tone: Tone, className?: string) {
  return `${baseClassName} ${toneClassNames[tone]} ${className ?? ""}`.trim();
}

interface ActionLinkProps
  extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> {
  href: string;
  children: ReactNode;
  tone?: Tone;
}

export function ActionLink({
  children,
  className,
  href,
  tone = "dark",
  ...props
}: ActionLinkProps) {
  if (href.startsWith("#")) {
    return (
      <a className={getClassName(tone, className)} href={href} {...props}>
        {children}
      </a>
    );
  }

  return (
    <Link className={getClassName(tone, className)} href={href} {...props}>
      {children}
    </Link>
  );
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  tone?: Tone;
}

export function Button({
  className,
  tone = "dark",
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      className={getClassName(tone, className)}
      type={type}
      {...props}
    />
  );
}
