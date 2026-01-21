import React, { createContext, useContext, useState } from "react";

const TabsContext = createContext<any>(null);

export function Tabs({ defaultValue, value, onValueChange, children, className }: any) {
    const [activeTab, setActiveTab] = useState(defaultValue);

    const current = value !== undefined ? value : activeTab;
    const setTab = onValueChange || setActiveTab;

    return (
        <TabsContext.Provider value={{ activeTab: current, setTab }}>
            <div className={className}>{children}</div>
        </TabsContext.Provider>
    );
}

export function TabsList({ className, children }: any) {
    return <div className={`inline-flex h-10 items-center justify-center rounded-md bg-muted p-1 text-muted-foreground ${className || ""}`}>{children}</div>;
}

export function TabsTrigger({ value, className, children }: any) {
    const { activeTab, setTab } = useContext(TabsContext);
    const isActive = activeTab === value;
    return (
        <button
            onClick={() => setTab(value)}
            className={`inline-flex items-center justify-center whitespace-nowrap rounded-sm px-3 py-1.5 text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 ${isActive ? "bg-background text-foreground shadow-sm" : ""} ${className || ""}`}
        >
            {children}
        </button>
    );
}

export function TabsContent({ value, className, children }: any) {
    const { activeTab } = useContext(TabsContext);
    if (activeTab !== value) return null;
    return (
        <div
            className={`mt-2 ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${className || ""}`}
        >
            {children}
        </div>
    );
}
