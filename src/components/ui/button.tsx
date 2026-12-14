import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

/**
 * Kenafric button spec, applied to the shadcn primitive so every call site
 * inherits it: 8px radius, semibold Inter, 44px minimum tap target.
 *
 * `default` is the navy primary with a white label. `cta` is the red call to
 * action for the candidate-facing screens: its label is 18px bold, because
 * white on #E9262A is 4.4:1, which passes AA as large text only. Pressed, it
 * steps to red 600. One `cta` per view.
 *
 * Press feedback lands on pointer-down and settles on release.
 */
const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md font-sans text-body font-semibold transition-colors duration-fast disabled:pointer-events-none disabled:opacity-45 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 active:translate-y-px active:duration-press [touch-action:manipulation]",
  {
    variants: {
      variant: {
        // Primary: navy, white label. Hover deepens one step.
        default: "bg-navy-500 text-white hover:bg-navy-700 active:bg-navy-800",
        // Call to action: red, 18px bold label, pressed goes red 600
        cta: "bg-red-500 text-white shadow-cta hover:bg-red-600 active:bg-red-600 !text-body-lg !font-bold",
        // Destructive: outlined until the confirm step is the staff pattern,
        // but a filled one exists for confirm dialogs. Error red, never brand red.
        destructive: "bg-destructive text-destructive-foreground hover:bg-error-text active:bg-error-text",
        // Secondary: white with a neutral border, navy label
        outline:
          "border border-neutral-300 bg-white text-navy-500 hover:border-navy-500 hover:bg-navy-50 active:bg-navy-100",
        secondary:
          "border border-neutral-300 bg-white text-navy-500 hover:border-navy-500 hover:bg-navy-50 active:bg-navy-100",
        ghost: "text-navy-500 hover:bg-navy-50 active:bg-navy-100",
        link: "text-navy-500 underline-offset-4 hover:underline hover:text-navy-700",
      },
      size: {
        default: "h-11 px-5",
        sm: "h-9 rounded-md px-4 text-body-sm",
        lg: "h-12 px-6 text-body-lg",
        icon: "h-11 w-11",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />;
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
