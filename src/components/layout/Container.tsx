import { cn } from "../../lib/utils";

interface ContainerProps extends React.HTMLAttributes<HTMLDivElement> {}

export function Container({ className, children, ...props }: ContainerProps) {
  return (
    <div
      className={cn(
        "w-full max-w-[1400px] mx-auto px-4 md:px-8",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
