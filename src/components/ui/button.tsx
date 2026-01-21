import React from "react";

const buttonVariants = {
    default: "bg-primary text-primary-foreground hover:bg-primary/90",
    destructive: "bg-destructive text-destructive-foreground hover:bg-destructive/90",
    outline: "border border-input bg-background hover:bg-accent hover:text-accent-foreground",
    secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80",
    ghost: "hover:bg-accent hover:text-accent-foreground",
    link: "text-primary underline-offset-4 hover:underline",
};

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: keyof typeof buttonVariants;
    size?: "default" | "sm" | "lg" | "icon";
    asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(({ className, variant = "default", size = "default", asChild = false, ...props }, ref) => {
    // Handling class names manually since we don't have clsx/tailwind-merge
    let classes =
        "inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50";

    // Add variant class
    classes += ` ${buttonVariants[variant] || buttonVariants.default}`;

    // Add size class
    if (size === "sm") classes += " h-9 rounded-md px-3";
    else if (size === "lg") classes += " h-11 rounded-md px-8";
    else if (size === "icon") classes += " h-10 w-10";
    else classes += " h-10 px-4 py-2";

    // Add custom className
    if (className) classes += ` ${className}`;

    return <button className={classes} ref={ref} {...props} />;
});
Button.displayName = "Button";

export { Button };
