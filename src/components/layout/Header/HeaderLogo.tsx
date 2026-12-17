import { Link } from "react-router-dom";
import { cn } from "../../../lib/utils";
import logo from "../../../assets/logo.png";

interface HeaderLogoProps {
  className?: string;
  size?: "desktop" | "mobile";
  onClick?: () => void;
}

export function HeaderLogo({ className, size = "desktop", onClick }: HeaderLogoProps) {
  return (
    <Link
      to="/"
      onClick={onClick}
      aria-label="Tech Planet Home"
      className={cn(
        "inline-flex items-center gap-2 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A] focus-visible:ring-offset-2 rounded-md transition-opacity hover:opacity-90",
        className
      )}
    >
      <img
        src={logo}
        alt="Tech Planet Logo"
        className={cn(
          "object-contain block shrink-0",
          size === "mobile" ? "w-10 h-10" : "w-12 h-12 xl:w-14 xl:h-14"
        )}
      />
      <span
        className={cn(
          "font-extrabold tracking-tight leading-none whitespace-nowrap text-[#0B1E3B]",
          size === "mobile" ? "text-base" : "text-lg xl:text-xl"
        )}
      >
        Tech<span className="text-[#1D4ED8]">Planet</span>
      </span>
    </Link>
  );
}
