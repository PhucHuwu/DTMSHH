import React from "react";

const ScrollArea = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(({ className, children, ...props }, ref) => (
    <div ref={ref} className={`relative overflow-auto ${className || ""}`} style={{ maxHeight: "100%", height: "100%" }} {...props}>
        {children}
    </div>
));
ScrollArea.displayName = "ScrollArea";

export { ScrollArea };
