import React, { createContext, useContext, useState, useRef, useEffect } from "react";

const SelectContext = createContext<any>(null);

export function Select({ value, onValueChange, children }: any) {
    const [open, setOpen] = useState(false);
    const [selectedValue, setSelectedValue] = useState(value);

    // Update internal state if controlled value changes
    useEffect(() => {
        setSelectedValue(value);
    }, [value]);

    const handleSelect = (val: string) => {
        setSelectedValue(val);
        if (onValueChange) onValueChange(val);
        setOpen(false);
    };

    return (
        <SelectContext.Provider value={{ open, setOpen, selectedValue, handleSelect }}>
            <div className="relative inline-block w-full text-left">{children}</div>
        </SelectContext.Provider>
    );
}

export function SelectTrigger({ className, children }: any) {
    const { open, setOpen } = useContext(SelectContext);
    return (
        <button
            type="button"
            onClick={() => setOpen(!open)}
            className={`flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${className || ""}`}
        >
            {children}
            <span className="ml-2 opacity-50">▼</span>
        </button>
    );
}

export function SelectValue({ placeholder }: any) {
    const { selectedValue } = useContext(SelectContext);
    return <span>{selectedValue || placeholder}</span>;
}

export function SelectContent({ className, children }: any) {
    const { open } = useContext(SelectContext);
    if (!open) return null;
    return (
        <div className={`absolute z-50 mt-1 max-h-60 w-full overflow-auto rounded-md border bg-white text-popover-foreground shadow-lg ${className || ""}`}>
            <div className="p-1">{children}</div>
        </div>
    );
}

export function SelectItem({ value, children, className }: any) {
    const { handleSelect, selectedValue } = useContext(SelectContext);
    const isSelected = selectedValue === value;
    return (
        <div
            onClick={() => handleSelect(value)}
            className={`relative flex w-full cursor-default select-none items-center rounded-sm py-1.5 pl-8 pr-2 text-sm outline-none hover:bg-accent hover:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50 ${isSelected ? "font-semibold" : ""} ${className || ""}`}
        >
            {isSelected && <span className="absolute left-2 flex h-3.5 w-3.5 items-center justify-center">✓</span>}
            {children}
        </div>
    );
}
