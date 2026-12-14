import * as React from "react";

import { cn } from "@/lib/utils";

/**
 * Aidapt input spec: 44px tall, 8px radius, hairline Mist border, 16px Inter,
 * and a 3px teal focus ring that is never removed. aria-invalid paints the
 * border, so an error is visible without relying on the message alone.
 */
const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<"input">>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          "flex h-12 w-full rounded-md border border-input bg-white px-3 py-2 font-sans text-body text-neutral-900 transition-colors duration-fast",
          "placeholder:text-neutral-500 hover:border-neutral-600",
          "focus-visible:border-navy-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy-500/30",
          "aria-[invalid=true]:border-destructive",
          "disabled:cursor-not-allowed disabled:bg-neutral-50 disabled:text-neutral-500",
          "file:border-0 file:bg-transparent file:text-body-sm file:font-medium file:text-neutral-900",
          className,
        )}
        ref={ref}
        {...props}
      />
    );
  },
);
Input.displayName = "Input";

export { Input };
