import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
    Bell,
    Building2,
    ChevronRight,
    ClipboardList,
    FileCheck2,
    FileText,
    FolderOpen,
    Gauge,
    Grid3X3,
    LayoutDashboard,
    LifeBuoy,
    Link as LinkIcon,
    Search,
    ShieldCheck,
    Star,
    StarOff,
    Store,
    User,
} from "lucide-react";

/**
 * DTMSHH – Home / Workspace
 * Trang chủ điều hướng tới 13 Modules (+ Vendor Portal optional).
 *
 * Lưu ý: Tên/route đang là placeholder để bạn map theo SRS thật.
 * Bạn có thể chỉnh mảng MODULES bên dưới.
 */

// --------------------
// Types
// --------------------
type ModuleItem = {
    code: string; // M01..M13
    title: string;
    short: string;
    path: string;
    group: "Core" | "MasterData" | "Ops" | "Admin";
    integrations?: ("SSO" | "VOffice" | "Notify" | "DMS")[];
    status?: "Active" | "Planned";
};

type NavGroup = {
    key: ModuleItem["group"];
    title: string;
    desc: string;
};

// --------------------
// Data (EDIT ME)
// --------------------
const NAV_GROUPS: NavGroup[] = [
    {
        key: "Core",
        title: "Luồng mua sắm",
        desc: "Các module theo quy trình nghiệp vụ mua sắm/đấu thầu",
    },
    {
        key: "MasterData",
        title: "Master data",
        desc: "Danh mục chuẩn, kho giá, nhà cung cấp",
    },
    { key: "Ops", title: "Vận hành", desc: "Theo dõi tiến độ, báo cáo, tra cứu" },
    { key: "Admin", title: "Quản trị", desc: "RBAC, cấu hình, nhật ký, tích hợp" },
];

// ✅ 13 modules – placeholder names; bạn map lại đúng SRS v0.3
const MODULES: ModuleItem[] = [
    {
        code: "M01",
        title: "Module 01 – PR / Tờ trình chủ trương",
        short: "Tạo – trình ký – phê duyệt chủ trương mua sắm.",
        path: "/m01/pr",
        group: "Core",
        integrations: ["SSO", "VOffice", "Notify", "DMS"],
        status: "Active",
    },
    {
        code: "M02",
        title: "Module 02 – KHLCNT / Kế hoạch mua sắm",
        short: "Khởi tạo và cấu hình kế hoạch từ PR.",
        path: "/m02/plan",
        group: "Core",
        integrations: ["SSO", "VOffice", "Notify", "DMS"],
        status: "Active",
    },
    {
        code: "M03",
        title: "Module 03 – Lập hồ sơ mời thầu / yêu cầu",
        short: "Soạn thảo hồ sơ, tiêu chí, tài liệu liên quan.",
        path: "/m03/dossier",
        group: "Core",
        integrations: ["SSO", "DMS", "Notify"],
        status: "Active",
    },
    {
        code: "M04",
        title: "Module 04 – Phát hành / mời chào",
        short: "Công bố/mời thầu, quản lý thông tin phát hành.",
        path: "/m04/publish",
        group: "Core",
        integrations: ["SSO", "Notify", "DMS"],
        status: "Active",
    },
    {
        code: "M05",
        title: "Module 05 – Tiếp nhận hồ sơ dự thầu",
        short: "Nhận, kiểm tra, quản lý hồ sơ/đề xuất.",
        path: "/m05/submissions",
        group: "Core",
        integrations: ["SSO", "DMS", "Notify"],
        status: "Active",
    },
    {
        code: "M06",
        title: "Module 06 – Đánh giá hồ sơ",
        short: "Tổ chuyên gia chấm, tổng hợp kết quả.",
        path: "/m06/evaluation",
        group: "Core",
        integrations: ["SSO", "Notify", "DMS"],
        status: "Active",
    },
    {
        code: "M07",
        title: "Module 07 – Phê duyệt kết quả / Thông báo",
        short: "Trình ký kết quả, phát hành thông báo.",
        path: "/m07/approval",
        group: "Core",
        integrations: ["SSO", "VOffice", "Notify", "DMS"],
        status: "Active",
    },
    {
        code: "M08",
        title: "Module 08 – Hợp đồng / Đơn hàng",
        short: "Soạn thảo, ký và quản lý hợp đồng.",
        path: "/m08/contracts",
        group: "Core",
        integrations: ["SSO", "VOffice", "DMS", "Notify"],
        status: "Active",
    },
    {
        code: "M09",
        title: "Module 09 – Nghiệm thu / Thanh toán",
        short: "Theo dõi nghiệm thu, chứng từ và thanh toán.",
        path: "/m09/acceptance",
        group: "Core",
        integrations: ["SSO", "DMS", "Notify"],
        status: "Active",
    },
    {
        code: "M10",
        title: "Module 10 – Theo dõi tiến độ / Dashboard",
        short: "Theo dõi KPI, tiến độ theo gói/đợt.",
        path: "/m10/dashboard",
        group: "Ops",
        integrations: ["SSO", "Notify"],
        status: "Active",
    },
    {
        code: "M11",
        title: "Module 11 – Danh mục tài sản chuẩn",
        short: "Quản lý danh mục tài sản, phân loại, thuộc tính.",
        path: "/m11/asset-catalog",
        group: "MasterData",
        integrations: ["SSO"],
        status: "Active",
    },
    {
        code: "M12",
        title: "Module 12 – Kho giá / Nhà cung cấp",
        short: "Kho giá tham chiếu + dữ liệu nhà cung cấp.",
        path: "/m12/price-supplier",
        group: "MasterData",
        integrations: ["SSO"],
        status: "Active",
    },
    {
        code: "M13",
        title: "Module 13 – Quản trị & Cấu hình",
        short: "RBAC, cấu hình tích hợp, tham số hệ thống.",
        path: "/m13/admin",
        group: "Admin",
        integrations: ["SSO", "Notify", "DMS", "VOffice"],
        status: "Active",
    },
];

const VENDOR_PORTAL = {
    title: "Vendor Portal (tuỳ chọn)",
    short: "Cổng nhà cung cấp: nhận mời chào, nộp hồ sơ, trao đổi làm rõ.",
    path: "/vendor",
    integrations: ["Notify", "DMS"],
} as const;

// --------------------
// Helpers
// --------------------
function contains(hay: string, needle: string) {
    return hay.toLowerCase().includes(needle.toLowerCase());
}

function filterModules(mods: ModuleItem[], q: string, group?: ModuleItem["group"] | "ALL") {
    const qq = q.trim();
    return mods
        .filter((m) => (group && group !== "ALL" ? m.group === group : true))
        .filter((m) => (qq ? contains(m.code, qq) || contains(m.title, qq) || contains(m.short, qq) || contains(m.path, qq) : true));
}

function groupModules(mods: ModuleItem[]) {
    const map = new Map<ModuleItem["group"], ModuleItem[]>();
    mods.forEach((m) => {
        map.set(m.group, [...(map.get(m.group) || []), m]);
    });
    // stable ordering by code
    for (const [k, v] of map.entries()) {
        map.set(
            k,
            v.slice().sort((a, b) => (a.code < b.code ? -1 : 1)),
        );
    }
    return map;
}

function IntegrationBadges({ list }: { list?: ModuleItem["integrations"] }) {
    if (!list?.length) return null;
    return (
        <div className="mt-2 flex flex-wrap gap-2">
            {list.map((x) => (
                <Badge key={x} variant="outline" className="rounded-full border-black text-black">
                    {x}
                </Badge>
            ))}
        </div>
    );
}

function IconForGroup({ group }: { group: ModuleItem["group"] }) {
    switch (group) {
        case "Core":
            return <ClipboardList className="h-4 w-4" />;
        case "MasterData":
            return <Store className="h-4 w-4" />;
        case "Ops":
            return <Gauge className="h-4 w-4" />;
        case "Admin":
            return <ShieldCheck className="h-4 w-4" />;
        default:
            return <Grid3X3 className="h-4 w-4" />;
    }
}

// --------------------
// Page
// --------------------
export default function DTMSHH_Home_Dashboard_13Modules() {
    // Mock SSO
    const user = { name: "Nguyễn Hưng", org: "SHB – Khối Mua sắm", role: "Buyer" };

    const [q, setQ] = useState("");
    const [activeGroup, setActiveGroup] = useState<ModuleItem["group"] | "ALL">("ALL");
    const [favs, setFavs] = useState<Record<string, boolean>>(() => ({
        M01: true,
        M02: true,
        M10: true,
    }));

    const visible = useMemo(() => filterModules(MODULES, q, activeGroup), [q, activeGroup]);
    const grouped = useMemo(() => groupModules(visible), [visible]);

    const countsByGroup = useMemo(() => {
        const all = groupModules(MODULES);
        const res: Record<string, number> = { ALL: MODULES.length };
        NAV_GROUPS.forEach((g) => (res[g.key] = all.get(g.key)?.length || 0));
        return res;
    }, []);

    const navigate = useNavigate();

    const onNavigate = (path: string) => {
        navigate(path);
    };

    const toggleFav = (code: string) => {
        setFavs((prev) => ({ ...prev, [code]: !prev[code] }));
    };

    const favoriteModules = useMemo(() => MODULES.filter((m) => Boolean(favs[m.code])).sort((a, b) => (a.code < b.code ? -1 : 1)), [favs]);

    return (
        <div className="min-h-screen w-full bg-white">
            <div className="mx-auto max-w-7xl px-4 py-6">
                {/* Topbar */}
                <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                    <div className="space-y-1">
                        <div className="flex items-center gap-2 text-black">
                            <LayoutDashboard className="h-5 w-5" />
                            <h1 className="text-xl font-semibold text-black">DTMSHH – Workspace</h1>
                        </div>
                        <p className="text-sm text-black">Trang chủ điều hướng tới 13 modules trong hệ sinh thái SHB (SSO/VOffice/Notification/DMS).</p>
                    </div>

                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                        <div className="relative w-full sm:w-[380px]">
                            <Search className="absolute left-3 top-2.5 h-4 w-4 text-black" />
                            <Input
                                className="pl-9 rounded-2xl border-black text-black"
                                value={q}
                                onChange={(e) => setQ(e.target.value)}
                                placeholder="Tìm module theo mã/tên/route..."
                            />
                        </div>
                        <Button variant="outline" className="rounded-2xl border-black text-black" onClick={() => alert("Open notifications (demo)")}>
                            <Bell className="mr-2 h-4 w-4" /> Thông báo
                        </Button>
                        <Button variant="outline" className="rounded-2xl border-black text-black" onClick={() => alert("Open support/help (demo)")}>
                            <LifeBuoy className="mr-2 h-4 w-4" /> Hỗ trợ
                        </Button>
                    </div>
                </div>

                <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-12">
                    {/* Sidebar */}
                    <Card className="lg:col-span-3 rounded-2xl border-black">
                        <CardHeader>
                            <CardTitle className="text-base text-black">Menu</CardTitle>
                            <CardDescription className="text-black">Lọc theo nhóm module</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            {/* User */}
                            <div className="rounded-2xl border border-black p-3 text-black">
                                <div className="flex items-center gap-3">
                                    <div className="h-10 w-10 rounded-2xl border border-black flex items-center justify-center">
                                        <User className="h-5 w-5" />
                                    </div>
                                    <div className="leading-tight">
                                        <div className="text-sm font-semibold text-black">{user.name}</div>
                                        <div className="text-xs text-black">{user.org}</div>
                                        <div className="text-xs text-black">Role: {user.role}</div>
                                    </div>
                                </div>
                            </div>

                            <Separator className="bg-black" />

                            <div className="space-y-2">
                                <Button
                                    variant={activeGroup === "ALL" ? "default" : "outline"}
                                    className={
                                        activeGroup === "ALL"
                                            ? "w-full justify-between rounded-2xl"
                                            : "w-full justify-between rounded-2xl border-black text-black"
                                    }
                                    onClick={() => setActiveGroup("ALL")}
                                >
                                    <span className="flex items-center gap-2">
                                        <Grid3X3 className="h-4 w-4" /> Tất cả
                                    </span>
                                    <span>{countsByGroup.ALL}</span>
                                </Button>

                                {NAV_GROUPS.map((g) => (
                                    <Button
                                        key={g.key}
                                        variant={activeGroup === g.key ? "default" : "outline"}
                                        className={
                                            activeGroup === g.key
                                                ? "w-full justify-between rounded-2xl"
                                                : "w-full justify-between rounded-2xl border-black text-black"
                                        }
                                        onClick={() => setActiveGroup(g.key)}
                                        title={g.desc}
                                    >
                                        <span className="flex items-center gap-2">
                                            <IconForGroup group={g.key} /> {g.title}
                                        </span>
                                        <span>{(countsByGroup as any)[g.key]}</span>
                                    </Button>
                                ))}
                            </div>

                            <Separator className="bg-black" />

                            <div className="rounded-2xl border border-black p-3 text-black">
                                <div className="text-sm font-semibold text-black">Shortcut</div>
                                <div className="mt-2 grid grid-cols-1 gap-2">
                                    <Button
                                        variant="outline"
                                        className="justify-between rounded-2xl border-black text-black"
                                        onClick={() => onNavigate("/m01/pr/new")}
                                    >
                                        <span className="flex items-center gap-2">
                                            <FileText className="h-4 w-4" /> Tạo PR
                                        </span>
                                        <ChevronRight className="h-4 w-4" />
                                    </Button>
                                    <Button
                                        variant="outline"
                                        className="justify-between rounded-2xl border-black text-black"
                                        onClick={() => onNavigate("/m10/dashboard")}
                                    >
                                        <span className="flex items-center gap-2">
                                            <Gauge className="h-4 w-4" /> Dashboard
                                        </span>
                                        <ChevronRight className="h-4 w-4" />
                                    </Button>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Main */}
                    <div className="lg:col-span-9 space-y-4">
                        {/* Favorites */}
                        <Card className="rounded-2xl border-black">
                            <CardHeader>
                                <CardTitle className="text-base text-black">Yêu thích</CardTitle>
                                <CardDescription className="text-black">Module ghim để truy cập nhanh</CardDescription>
                            </CardHeader>
                            <CardContent>
                                {favoriteModules.length === 0 ? (
                                    <div className="text-sm text-black">Chưa có module yêu thích.</div>
                                ) : (
                                    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                                        {favoriteModules.map((m) => (
                                            <div key={m.code} className="rounded-2xl border border-black p-3">
                                                <div className="flex items-start justify-between gap-2">
                                                    <div>
                                                        <div className="text-sm font-semibold text-black">{m.title}</div>
                                                        <div className="mt-0.5 text-xs text-black">{m.short}</div>
                                                        <div className="mt-1 text-xs text-black">Route: {m.path}</div>
                                                        <IntegrationBadges list={m.integrations} />
                                                    </div>
                                                    <div className="flex flex-col items-end gap-2">
                                                        <Button
                                                            variant="outline"
                                                            className="rounded-2xl border-black text-black"
                                                            onClick={() => onNavigate(m.path)}
                                                        >
                                                            <LinkIcon className="mr-2 h-4 w-4" /> Mở
                                                        </Button>
                                                        <Button
                                                            variant="outline"
                                                            className="rounded-2xl border-black text-black"
                                                            onClick={() => toggleFav(m.code)}
                                                            title="Bỏ yêu thích"
                                                        >
                                                            <StarOff className="h-4 w-4" />
                                                        </Button>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        {/* Modules grid */}
                        <Card className="rounded-2xl border-black">
                            <CardHeader>
                                <CardTitle className="text-base text-black">Danh sách Modules</CardTitle>
                                <CardDescription className="text-black">Click để điều hướng. Bạn có thể thay route/tên theo đúng SRS.</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {visible.length === 0 ? (
                                    <div className="rounded-2xl border border-black p-4 text-sm text-black">Không tìm thấy module nào.</div>
                                ) : (
                                    <div className="space-y-4">
                                        {NAV_GROUPS.filter((g) => (activeGroup === "ALL" ? true : g.key === activeGroup)).map((g) => {
                                            const list = grouped.get(g.key) || [];
                                            if (list.length === 0) return null;
                                            return (
                                                <div key={g.key} className="space-y-3">
                                                    <div className="flex items-center justify-between">
                                                        <div className="text-sm font-semibold text-black flex items-center gap-2">
                                                            <IconForGroup group={g.key} /> {g.title}
                                                        </div>
                                                        <Badge variant="outline" className="rounded-full border-black text-black">
                                                            {list.length}
                                                        </Badge>
                                                    </div>

                                                    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                                                        {list.map((m) => (
                                                            <motion.div key={m.code} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
                                                                <div className="rounded-2xl border border-black p-3">
                                                                    <div className="flex items-start justify-between gap-2">
                                                                        <div>
                                                                            <div className="flex flex-wrap items-center gap-2">
                                                                                <div className="text-sm font-semibold text-black">{m.title}</div>
                                                                                <Badge variant="outline" className="rounded-full border-black text-black">
                                                                                    {m.code}
                                                                                </Badge>
                                                                                {m.status ? (
                                                                                    <Badge variant="outline" className="rounded-full border-black text-black">
                                                                                        {m.status}
                                                                                    </Badge>
                                                                                ) : null}
                                                                            </div>
                                                                            <div className="mt-0.5 text-xs text-black">{m.short}</div>
                                                                            <div className="mt-1 text-xs text-black">Route: {m.path}</div>
                                                                            <IntegrationBadges list={m.integrations} />
                                                                        </div>

                                                                        <div className="flex flex-col items-end gap-2">
                                                                            <Button
                                                                                variant="outline"
                                                                                className="rounded-2xl border-black text-black"
                                                                                onClick={() => onNavigate(m.path)}
                                                                            >
                                                                                <LinkIcon className="mr-2 h-4 w-4" /> Mở
                                                                            </Button>
                                                                            <Button
                                                                                variant="outline"
                                                                                className="rounded-2xl border-black text-black"
                                                                                onClick={() => toggleFav(m.code)}
                                                                                title={favs[m.code] ? "Bỏ yêu thích" : "Yêu thích"}
                                                                            >
                                                                                {favs[m.code] ? <Star className="h-4 w-4" /> : <StarOff className="h-4 w-4" />}
                                                                            </Button>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            </motion.div>
                                                        ))}
                                                    </div>

                                                    <Separator className="bg-black" />
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}

                                {/* Vendor Portal */}
                                <div className="rounded-2xl border border-black p-3">
                                    <div className="flex flex-wrap items-start justify-between gap-2">
                                        <div>
                                            <div className="text-sm font-semibold text-black flex items-center gap-2">
                                                <Building2 className="h-4 w-4" /> {VENDOR_PORTAL.title}
                                            </div>
                                            <div className="mt-0.5 text-xs text-black">{VENDOR_PORTAL.short}</div>
                                            <div className="mt-1 text-xs text-black">Route: {VENDOR_PORTAL.path}</div>
                                            <div className="mt-2 flex flex-wrap gap-2">
                                                {VENDOR_PORTAL.integrations.map((x) => (
                                                    <Badge key={x} variant="outline" className="rounded-full border-black text-black">
                                                        {x}
                                                    </Badge>
                                                ))}
                                            </div>
                                        </div>
                                        <Button
                                            variant="outline"
                                            className="rounded-2xl border-black text-black"
                                            onClick={() => onNavigate(VENDOR_PORTAL.path)}
                                        >
                                            <FolderOpen className="mr-2 h-4 w-4" /> Mở portal
                                        </Button>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Integrations strip */}
                        <Card className="rounded-2xl border-black">
                            <CardHeader>
                                <CardTitle className="text-base text-black">Tích hợp trong hệ sinh thái SHB</CardTitle>
                                <CardDescription className="text-black">Các hệ thống nền bắt buộc</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                                    <div className="rounded-2xl border border-black p-3 text-black">
                                        <div className="flex items-center gap-2 text-sm font-semibold">
                                            <ShieldCheck className="h-4 w-4" /> SSO nhân viên SHB
                                        </div>
                                        <div className="mt-1 text-xs">Nhận identity, đơn vị, vai trò; RBAC theo module.</div>
                                    </div>
                                    <div className="rounded-2xl border border-black p-3 text-black">
                                        <div className="flex items-center gap-2 text-sm font-semibold">
                                            <FileCheck2 className="h-4 w-4" /> VOffice trình ký/phê duyệt
                                        </div>
                                        <div className="mt-1 text-xs">Gửi hồ sơ trình ký, callback trạng thái, lưu file ký.</div>
                                    </div>
                                    <div className="rounded-2xl border border-black p-3 text-black">
                                        <div className="flex items-center gap-2 text-sm font-semibold">
                                            <Bell className="h-4 w-4" /> Notification
                                        </div>
                                        <div className="mt-1 text-xs">Thông báo theo workflow, nhắc hạn, kết quả duyệt.</div>
                                    </div>
                                    <div className="rounded-2xl border border-black p-3 text-black">
                                        <div className="flex items-center gap-2 text-sm font-semibold">
                                            <FolderOpen className="h-4 w-4" /> File Storage / DMS
                                        </div>
                                        <div className="mt-1 text-xs">Lưu file, phân quyền truy cập, versioning/audit.</div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </div>
    );
}

// --------------------
// Inline tests (only run in test env)
// --------------------
function runInlineTests() {
    // 1) should keep 13 modules
    console.assert(MODULES.length === 13, "must have 13 modules");

    // 2) filter by query
    const f1 = filterModules(MODULES, "M01", "ALL");
    console.assert(
        f1.some((m) => m.code === "M01"),
        "filter should find M01",
    );

    // 3) filter by group
    const core = filterModules(MODULES, "", "Core");
    console.assert(
        core.every((m) => m.group === "Core"),
        "group filter should only include core",
    );

    // 4) groupModules should include known keys
    const g = groupModules(MODULES);
    console.assert(Boolean(g.get("Core")), "group map should contain Core");

    // 5) query + group combined
    const md = filterModules(MODULES, "M12", "MasterData");
    console.assert(md.length === 1 && md[0].code === "M12", "filter should support query + group");
}
