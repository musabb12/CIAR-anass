import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "relative overflow-hidden bg-primary text-primary-foreground transition-all duration-300 hover:-translate-y-0.5 hover:bg-primary/90 hover:shadow-[0_8px_25px_-6px_hsl(var(--primary)/0.5)] after:absolute after:inset-0 after:translate-x-[120%] after:bg-gradient-to-l after:from-transparent after:via-white/25 after:to-transparent after:transition-transform after:duration-700 hover:after:-translate-x-[120%]",
        destructive: "bg-destructive text-destructive-foreground transition-all duration-300 hover:-translate-y-0.5 hover:bg-destructive/90 hover:shadow-[0_8px_25px_-6px_hsl(var(--destructive)/0.5)]",
        outline: "border border-primary/40 bg-background/40 backdrop-blur text-foreground transition-all duration-300 hover:-translate-y-0.5 hover:bg-primary/10 hover:border-primary hover:shadow-[0_8px_25px_-8px_hsl(var(--primary)/0.4)]",
        secondary: "bg-secondary text-secondary-foreground transition-all duration-300 hover:-translate-y-0.5 hover:bg-secondary/80 hover:shadow-sm",
        ghost: "transition-colors duration-300 hover:bg-primary/10 hover:text-primary",
        link: "text-primary underline-offset-4 transition-colors hover:underline",
        hero: "relative overflow-hidden bg-[#F97316] text-white font-bold shadow-[0_8px_25px_-6px_rgba(249,115,22,0.55)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#EA580C] hover:shadow-[0_12px_35px_-8px_rgba(249,115,22,0.7)] after:absolute after:inset-0 after:translate-x-[120%] after:bg-gradient-to-l after:from-transparent after:via-white/25 after:to-transparent after:transition-transform after:duration-700 hover:after:-translate-x-[120%]",
        gold: "relative overflow-hidden bg-gradient-gold text-accent-foreground font-bold shadow-[0_0_25px_hsl(var(--accent)/0.5)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_0_40px_hsl(var(--accent)/0.8)] after:absolute after:inset-0 after:translate-x-[120%] after:bg-gradient-to-l after:from-transparent after:via-white/30 after:to-transparent after:transition-transform after:duration-700 hover:after:-translate-x-[120%]",
        cyber: "border border-primary/50 bg-primary/5 text-primary font-cyber hover:bg-primary/15 hover:border-primary hover:shadow-[0_0_20px_hsl(var(--primary)/0.4)]",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-9 rounded-md px-3",
        lg: "h-11 rounded-md px-8",
        icon: "h-10 w-10",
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
