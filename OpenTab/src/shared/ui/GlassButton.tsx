import type { ButtonHTMLAttributes, ReactNode } from "react";

type GlassButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  children: ReactNode;
  variant?: "default" | "primary" | "danger";
};

export function GlassButton({ children, variant = "default", className = "", type = "button", ...props }: GlassButtonProps) {
  const variantClass = variant === "default" ? "" : variant;

  return (
    <button type={type} className={`btn-glass ${variantClass} ${className}`.trim()} {...props}>
      {children}
    </button>
  );
}
