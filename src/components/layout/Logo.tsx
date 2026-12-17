import { Link } from "react-router-dom";
import { cn } from "../../lib/utils";
import logo from "../../assets/logo.png";

interface LogoProps {
  className?: string;
}

export function Logo({ className }: LogoProps) {
  return (
    <Link to="/" className={cn("inline-flex items-center gap-3 group", className)}>
      <span className="inline-flex items-center justify-center rounded-xl bg-white p-1.5 shadow-sm shrink-0">
        <img src={logo} alt="Tech Planet Logo" className="h-12 w-12 md:h-14 md:w-14 object-contain" />
      </span>
      <span className="text-xl md:text-2xl font-extrabold tracking-tight leading-none">
        Tech<span className="text-sky-400">Planet</span>
      </span>
    </Link>
  );
}
