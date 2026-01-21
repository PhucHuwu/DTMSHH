import React from "react";
import { Routes, Route, NavLink, Navigate, useLocation } from "react-router-dom";
import Module2_1 from "./module2-1";
import Module2_2 from "./module2-2";
import Module2_3 from "./module2-3";
import Module2_4 from "./module2-4";
import Module2_5 from "./module2-5";

export default function Module2Root() {
    return (
        <div className="flex min-h-[calc(100vh-3.5rem)]">
            {/* Sidebar for Module 2 Sub-navigation */}
            <aside className="w-64 border-r bg-muted/20">
                <div className="p-4">
                    <h2 className="mb-2 px-2 text-lg font-semibold tracking-tight">Module 02</h2>
                    <p className="px-2 text-sm text-muted-foreground mb-4">Kế hoạch & Mua sắm</p>
                    <nav className="space-y-1">
                        <NavItem to="/m02/plan/2-1" label="2.1. Tổng quan / Lập Kế hoạch" />
                        <NavItem to="/m02/plan/2-2" label="2.2. Danh sách hồ sơ" />
                        <NavItem to="/m02/plan/2-3" label="2.3. Chi tiết hồ sơ" />
                        <NavItem to="/m02/plan/2-4" label="2.4. Mua sắm (Direct Purchase)" />
                        <NavItem to="/m02/plan/2-5" label="2.5. Mua sắm (Variant)" />
                    </nav>
                </div>
            </aside>

            {/* Content Area */}
            <div className="flex-1">
                <Routes>
                    <Route path="/" element={<Navigate to="2-1" replace />} />
                    <Route path="2-1" element={<Module2_1 />} />
                    <Route path="2-2" element={<Module2_2 />} />
                    <Route path="2-3" element={<Module2_3 />} />
                    <Route path="2-4" element={<Module2_4 />} />
                    <Route path="2-5" element={<Module2_5 />} />
                </Routes>
            </div>
        </div>
    );
}

function NavItem({ to, label }: { to: string; label: string }) {
    return (
        <NavLink
            to={to}
            className={({ isActive }) =>
                `block rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground ${
                    isActive ? "bg-accent text-accent-foreground" : "text-muted-foreground"
                }`
            }
        >
            {label}
        </NavLink>
    );
}
