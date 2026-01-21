import React from "react";
import { Outlet, useNavigate, useLocation, Link } from "react-router-dom";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Home, Menu } from "lucide-react";

const MODULES = [
    { code: "M01", name: "M01 - PR / Chủ trương", path: "/m01/pr" },
    { code: "M02", name: "M02 - KHLCNT", path: "/m02/plan" },
    { code: "M03", name: "M03 - Lập HSMT/HSYC", path: "/m03/dossier" },
    { code: "M04", name: "M04 - Phát hành / Mời chào", path: "/m04/publish" },
    { code: "M05", name: "M05 - Tiếp nhận HSDT", path: "/m05/submissions" },
    { code: "M06", name: "M06 - Đánh giá hồ sơ", path: "/m06/evaluation" },
    { code: "M07", name: "M07 - Phê duyệt kết quả", path: "/m07/approval" },
    { code: "M08", name: "M08 - Hợp đồng", path: "/m08/contracts" },
    { code: "M09", name: "M09 - Nghiệm thu / C.Từ", path: "/m09/acceptance" },
    { code: "M10", name: "M10 - Dashboard tiến độ", path: "/m10/dashboard" },
    { code: "M11", name: "M11 - Danh mục tài sản", path: "/m11/asset-catalog" },
    { code: "M12", name: "M12 - Kho giá / NCC", path: "/m12/price-supplier" },
    { code: "M13", name: "M13 - Quản trị", path: "/m13/admin" },
];

export default function GlobalLayout() {
    const navigate = useNavigate();
    const location = useLocation();

    // Determine current module based on URL
    const currentModule = MODULES.find((m) => location.pathname.startsWith(m.path.split("/").slice(0, 3).join("/")));

    const handleModuleChange = (value: string) => {
        navigate(value);
    };

    return (
        <div className="min-h-screen bg-background flex flex-col">
            {/* Global Header */}
            <header className="sticky top-0 z-50 w-full border-b bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/60">
                <div className="flex h-14 items-center px-4 gap-4">
                    <Link to="/" className="flex items-center gap-2 font-semibold">
                        <Home className="h-5 w-5" />
                        <span className="hidden md:inline">DTMSHH</span>
                    </Link>

                    <div className="h-6 w-[1px] bg-border" />

                    {/* Module Switcher */}
                    <div className="w-[280px]">
                        <Select value={currentModule?.path} onValueChange={handleModuleChange}>
                            <SelectTrigger className="h-9 border-transparent hover:bg-accent hover:text-accent-foreground focus:ring-0">
                                <SelectValue placeholder="Chọn module..." />
                            </SelectTrigger>
                            <SelectContent>
                                {MODULES.map((m) => (
                                    <SelectItem key={m.code} value={m.path}>
                                        <span className="font-medium mr-2">{m.code}</span>
                                        <span className="text-muted-foreground">{m.name.replace(`${m.code} - `, "")}</span>
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="ml-auto flex items-center gap-2">
                        <Button variant="ghost" size="sm" className="hidden sm:flex">
                            HDSD
                        </Button>
                        <div className="h-8 w-8 rounded-full bg-secondary flex items-center justify-center text-xs font-medium">U</div>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="flex-1">
                <Outlet />
            </main>
        </div>
    );
}
