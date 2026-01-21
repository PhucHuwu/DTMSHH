import React from "react";

const DialogContext = React.createContext<any>(null);

export function Dialog({ children, open, onOpenChange }: any) {
    const [internalOpen, setInternalOpen] = React.useState(false);
    const isOpen = open !== undefined ? open : internalOpen;
    const setOpen = onOpenChange || setInternalOpen;

    return <DialogContext.Provider value={{ open: isOpen, setOpen }}>{children}</DialogContext.Provider>;
}

export function DialogTrigger({ children, asChild }: any) {
    const { setOpen } = React.useContext(DialogContext);
    return (
        <div onClick={() => setOpen(true)} className="inline-block cursor-pointer">
            {children}
        </div>
    );
}

export function DialogContent({ children, className }: any) {
    const { open, setOpen } = React.useContext(DialogContext);
    if (!open) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className={`relative w-full max-w-lg rounded-lg bg-white p-6 shadow-lg ${className || ""}`}>
                <button onClick={() => setOpen(false)} className="absolute right-4 top-4 text-muted-foreground hover:text-foreground">
                    ✕
                </button>
                {children}
            </div>
        </div>
    );
}

export function DialogHeader({ className, children }: any) {
    return <div className={`flex flex-col space-y-1.5 text-center sm:text-left ${className || ""}`}>{children}</div>;
}

export function DialogFooter({ className, children }: any) {
    return <div className={`flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2 ${className || ""}`}>{children}</div>;
}

export function DialogTitle({ className, children }: any) {
    return <h2 className={`text-lg font-semibold leading-none tracking-tight ${className || ""}`}>{children}</h2>;
}

export function DialogDescription({ className, children }: any) {
    return <p className={`text-sm text-muted-foreground ${className || ""}`}>{children}</p>;
}
