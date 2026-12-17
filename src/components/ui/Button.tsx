import { cn } from "../../lib/utils";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost";
  size?: "sm" | "md" | "lg";
}

export function Button({
  className,
  variant = "primary",
  size = "md",
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center rounded-md font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none",
        {
          "bg-primary text-background hover:bg-primary/90": variant === "primary",
          "bg-secondary text-foreground hover:bg-secondary/80": variant === "secondary",
          "border border-border bg-transparent hover:bg-secondary": variant === "outline",
          "bg-transparent hover:bg-secondary text-foreground": variant === "ghost",
          "h-9 px-4 py-2 text-sm": size === "sm",
          "h-10 px-4 py-2": size === "md",
          "h-11 px-8 text-lg": size === "lg",
        },
        className
      )}
      {...props}
    />
  );
}
