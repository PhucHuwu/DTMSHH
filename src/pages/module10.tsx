import React, { useMemo, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
    AlertTriangle,
    ArrowLeft,
    Bell,
    CalendarClock,
    CheckCircle2,
    ClipboardList,
    CreditCard,
    FileUp,
    Hammer,
    LayoutDashboard,
    ListChecks,
    PackageCheck,
    Search,
} from "lucide-react";

/**
 * DTMSHH – Module 10
 * Thực hiện hợp đồng, nghiệm thu, thanh toán, bảo hành
 * (UI mock + luồng chính theo SRS/Design)
 */

type RoleView = "SHB_INTERNAL" | "VENDOR";

type ExecutionStatus = "PLANNED" | "IN_EXECUTION" | "ACCEPTED" | "PAID" | "IN_WARRANTY" | "CLOSED";

type PaymentStatus = "DRAFT" | "SUBMITTED" | "NEED_MORE_DOCS" | "APPROVED" | "REJECTED" | "PAID";

type WarrantyStatus = "OPEN" | "IN_PROGRESS" | "WAIT_VENDOR" | "CLOSED";

type Contract = {
    id: string;
    contractNo: string;
    name: string;
    vendorName: string;
    totalValue: number;
    effectiveFrom: string;
    effectiveTo: string;
    status: ExecutionStatus;
    progress: number;
    nextMilestone?: { title: string; dueDate: string; daysLeft: number };
};

type TimelineMilestone = {
    id: string;
    contractId: string;
    title: string;
    type: "DELIVERY" | "DEPLOY" | "ACCEPTANCE" | "PAYMENT";
    dueDate: string;
    owner: string;
    status: "PENDING" | "DONE" | "OVERDUE";
    note?: string;
};

type DeliveryRecord = {
    id: string;
    contractId: string;
    item: string;
    deliveredAt?: string;
    status: "NOT_DELIVERED" | "DELIVERED";
    docs: { name: string; kind: "BBGN" | "EVIDENCE" }[];
};

type AcceptanceRecord = {
    id: string;
    contractId: string;
    round: number;
    result: "PASS" | "FAIL" | "PENDING";
    acceptedAt?: string;
    docs: { name: string; kind: "BBNT" | "PHOTO" | "VIDEO" }[];
    note?: string;
};

type PaymentDossier = {
    id: string;
    contractId: string;
    type: "ADVANCE" | "MILESTONE" | "FINAL";
    amount: number;
    status: PaymentStatus;
    invoiceNo?: string;
    createdBy: string;
    createdAt: string;
    docs: { name: string; kind: "INVOICE" | "REQUEST" | "OTHER" }[];
    systemChecks: { label: string; ok: boolean; hint?: string }[];
};

type WarrantyTicket = {
    id: string;
    contractId: string;
    item: string;
    status: WarrantyStatus;
    openedAt: string;
    dueToFix?: string;
    warrantyEnd: string;
    description: string;
    lastUpdate: string;
    history: { at: string; by: string; action: string }[];
};

function formatMoney(vnd: number) {
    return vnd.toLocaleString("vi-VN") + " ₫";
}

function daysBetween(fromIso: string, toIso: string) {
    const from = new Date(fromIso);
    const to = new Date(toIso);
    return Math.ceil((to.getTime() - from.getTime()) / (1000 * 60 * 60 * 24));
}

function StatusBadge({ status }: { status: string }) {
    const map: Record<string, { label: string; variant?: any }> = {
        PLANNED: { label: "Đã lập kế hoạch" },
        IN_EXECUTION: { label: "Đang thực hiện" },
        ACCEPTED: { label: "Nghiệm thu đạt" },
        PAID: { label: "Đã thanh toán" },
        IN_WARRANTY: { label: "Trong bảo hành" },
        CLOSED: { label: "Hoàn tất" },

        DRAFT: { label: "Nháp" },
        SUBMITTED: { label: "Đã gửi" },
        NEED_MORE_DOCS: { label: "Thiếu chứng từ" },
        APPROVED: { label: "Đã duyệt" },
        REJECTED: { label: "Từ chối" },

        OPEN: { label: "Mở" },
        IN_PROGRESS: { label: "Đang xử lý" },
        WAIT_VENDOR: { label: "Chờ NCC" },
    };

    const meta = map[status] ?? { label: status };
    return (
        <Badge className="rounded-full" variant={meta.variant}>
            {meta.label}
        </Badge>
    );
}

function KPI({ icon, title, value, hint }: { icon: React.ReactNode; title: string; value: string; hint?: string }) {
    return (
        <Card className="rounded-2xl shadow-sm">
            <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                    <span className="inline-flex items-center justify-center h-8 w-8 rounded-xl bg-muted">{icon}</span>
                    {title}
                </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
                <div className="text-2xl font-semibold">{value}</div>
                {hint ? <div className="text-xs text-muted-foreground mt-1">{hint}</div> : null}
            </CardContent>
        </Card>
    );
}

const MOCK_CONTRACTS: Contract[] = [
    {
        id: "C-1001",
        contractNo: "SHB/2025/HD-001",
        name: "Mua sắm thiết bị mạng – Đợt 1",
        vendorName: "Công ty ABC",
        totalValue: 12800000000,
        effectiveFrom: "2025-09-01",
        effectiveTo: "2026-03-31",
        status: "IN_EXECUTION",
        progress: 55,
        nextMilestone: {
            title: "Giao hàng lô 2",
            dueDate: "2026-01-10",
            daysLeft: 13,
        },
    },
    {
        id: "C-1002",
        contractNo: "SHB/2025/HD-045",
        name: "Dịch vụ triển khai core switch",
        vendorName: "Công ty XYZ",
        totalValue: 4200000000,
        effectiveFrom: "2025-10-10",
        effectiveTo: "2026-02-28",
        status: "ACCEPTED",
        progress: 85,
        nextMilestone: {
            title: "Thanh toán đợt nghiệm thu",
            dueDate: "2026-01-05",
            daysLeft: 8,
        },
    },
    {
        id: "C-1003",
        contractNo: "SHB/2025/HD-072",
        name: "Bảo trì hệ thống camera – 12 tháng",
        vendorName: "Công ty MNO",
        totalValue: 1800000000,
        effectiveFrom: "2025-07-01",
        effectiveTo: "2026-06-30",
        status: "IN_WARRANTY",
        progress: 100,
        nextMilestone: {
            title: "Nhắc hạn bảo hành 60 ngày",
            dueDate: "2026-05-01",
            daysLeft: 115,
        },
    },
];

const MOCK_TIMELINE: TimelineMilestone[] = [
    {
        id: "M-1",
        contractId: "C-1001",
        title: "Giao hàng lô 1",
        type: "DELIVERY",
        dueDate: "2025-12-20",
        owner: "NCC",
        status: "DONE",
    },
    {
        id: "M-2",
        contractId: "C-1001",
        title: "Triển khai & cấu hình",
        type: "DEPLOY",
        dueDate: "2025-12-28",
        owner: "Đơn vị sử dụng",
        status: "DONE",
    },
    {
        id: "M-3",
        contractId: "C-1001",
        title: "Giao hàng lô 2",
        type: "DELIVERY",
        dueDate: "2026-01-10",
        owner: "NCC",
        status: "PENDING",
    },
    {
        id: "M-4",
        contractId: "C-1001",
        title: "Nghiệm thu đợt 1",
        type: "ACCEPTANCE",
        dueDate: "2026-01-15",
        owner: "Đơn vị sử dụng",
        status: "PENDING",
    },
];

const MOCK_DELIVERIES: DeliveryRecord[] = [
    {
        id: "D-1",
        contractId: "C-1001",
        item: "Core Switch",
        deliveredAt: "2025-12-20",
        status: "DELIVERED",
        docs: [
            { name: "BBGN_Lo1.pdf", kind: "BBGN" },
            { name: "Anh_giao_hang.zip", kind: "EVIDENCE" },
        ],
    },
    {
        id: "D-2",
        contractId: "C-1001",
        item: "Access Switch",
        status: "NOT_DELIVERED",
        docs: [],
    },
];

const MOCK_ACCEPTANCE: AcceptanceRecord[] = [
    {
        id: "A-1",
        contractId: "C-1001",
        round: 1,
        result: "PENDING",
        docs: [{ name: "Checklist_NT.docx", kind: "BBNT" }],
        note: "Chờ hoàn thiện hạng mục lô 2",
    },
    {
        id: "A-2",
        contractId: "C-1002",
        round: 1,
        result: "PASS",
        acceptedAt: "2025-12-18",
        docs: [
            { name: "BBNT_R1.pdf", kind: "BBNT" },
            { name: "Anh_video_nghiem_thu.zip", kind: "PHOTO" },
        ],
    },
];

const MOCK_PAYMENTS: PaymentDossier[] = [
    {
        id: "P-1",
        contractId: "C-1001",
        type: "ADVANCE",
        amount: 1280000000,
        status: "APPROVED",
        invoiceNo: "INV-2025-001",
        createdBy: "Kế toán",
        createdAt: "2025-09-05",
        docs: [
            { name: "De_nghi_tam_ung.pdf", kind: "REQUEST" },
            { name: "Hoa_don_INV-2025-001.pdf", kind: "INVOICE" },
        ],
        systemChecks: [
            { label: "HĐ đã hiệu lực", ok: true },
            { label: "Đúng tỷ lệ tạm ứng theo điều khoản", ok: true },
            { label: "Có bảo lãnh tạm ứng", ok: true },
        ],
    },
    {
        id: "P-2",
        contractId: "C-1002",
        type: "MILESTONE",
        amount: 2100000000,
        status: "NEED_MORE_DOCS",
        createdBy: "NCC",
        createdAt: "2025-12-20",
        docs: [{ name: "De_nghi_thanh_toan_dot1.pdf", kind: "REQUEST" }],
        systemChecks: [
            { label: "Có BBNT đợt tương ứng", ok: true },
            {
                label: "Đủ hóa đơn/chứng từ",
                ok: false,
                hint: "Thiếu hóa đơn VAT theo điều khoản",
            },
            { label: "Không vượt giá trị hợp đồng", ok: true },
        ],
    },
];

const MOCK_WARRANTY: WarrantyTicket[] = [
    {
        id: "W-1",
        contractId: "C-1003",
        item: "Camera IP – Khu vực sảnh",
        status: "IN_PROGRESS",
        openedAt: "2025-12-12",
        dueToFix: "2025-12-30",
        warrantyEnd: "2026-06-30",
        description: "Mất tín hiệu ngắt quãng vào khung giờ cao điểm.",
        lastUpdate: "2025-12-24",
        history: [
            {
                at: "2025-12-12",
                by: "Đơn vị sử dụng",
                action: "Tạo ticket bảo hành",
            },
            {
                at: "2025-12-13",
                by: "Cán bộ mua sắm",
                action: "Chuyển NCC xử lý",
            },
            {
                at: "2025-12-24",
                by: "NCC",
                action: "Đang kiểm tra nguyên nhân – dự kiến thay đầu nối",
            },
        ],
    },
    {
        id: "W-2",
        contractId: "C-1001",
        item: "Core Switch",
        status: "OPEN",
        openedAt: "2025-12-27",
        dueToFix: "2026-01-03",
        warrantyEnd: "2026-12-20",
        description: "Yêu cầu cập nhật firmware theo khuyến cáo.",
        lastUpdate: "2025-12-27",
        history: [
            {
                at: "2025-12-27",
                by: "Đơn vị sử dụng",
                action: "Tạo ticket bảo hành",
            },
        ],
    },
];

function TopBar({ role, setRole, onGo, current }: { role: RoleView; setRole: (r: RoleView) => void; onGo: (path: string) => void; current: string }) {
    return (
        <div className="sticky top-0 z-10 bg-background/80 backdrop-blur border-b">
            <div className="max-w-6xl mx-auto px-4 py-3 flex items-center gap-3">
                <div className="flex items-center gap-2">
                    <div className="h-9 w-9 rounded-2xl bg-muted flex items-center justify-center">
                        <PackageCheck className="h-5 w-5" />
                    </div>
                    <div>
                        <div className="text-sm font-semibold leading-none">DTMSHH • Module 10</div>
                        <div className="text-xs text-muted-foreground leading-none mt-1">Thực hiện HĐ • Nghiệm thu • Thanh toán • Bảo hành</div>
                    </div>
                </div>

                <div className="ml-auto flex items-center gap-2">
                    <div className="hidden md:flex items-center gap-2">
                        <Button variant={current === "/m10/dashboard" ? "default" : "outline"} className="rounded-2xl" onClick={() => onGo("/m10/dashboard")}>
                            <LayoutDashboard className="h-4 w-4 mr-2" /> Dashboard
                        </Button>
                        <Button variant={current === "/m10/contracts" ? "default" : "outline"} className="rounded-2xl" onClick={() => onGo("/m10/contracts")}>
                            <ClipboardList className="h-4 w-4 mr-2" /> Hợp đồng
                        </Button>
                        <Button variant={current === "/m10/payments" ? "default" : "outline"} className="rounded-2xl" onClick={() => onGo("/m10/payments")}>
                            <CreditCard className="h-4 w-4 mr-2" /> Thanh toán
                        </Button>
                        <Button variant={current === "/m10/warranty" ? "default" : "outline"} className="rounded-2xl" onClick={() => onGo("/m10/warranty")}>
                            <Hammer className="h-4 w-4 mr-2" /> Bảo hành
                        </Button>
                        <Button variant={current === "/m10/alerts" ? "default" : "outline"} className="rounded-2xl" onClick={() => onGo("/m10/alerts")}>
                            <Bell className="h-4 w-4 mr-2" /> Cảnh báo
                        </Button>
                    </div>

                    <div className="flex items-center gap-2 pl-2 border-l">
                        <span className="text-xs text-muted-foreground hidden sm:inline">View:</span>
                        <Button
                            size="sm"
                            variant={role === "SHB_INTERNAL" ? "default" : "outline"}
                            className="rounded-2xl"
                            onClick={() => setRole("SHB_INTERNAL")}
                        >
                            Nội bộ SHB
                        </Button>
                        <Button size="sm" variant={role === "VENDOR" ? "default" : "outline"} className="rounded-2xl" onClick={() => setRole("VENDOR")}>
                            NCC/Nhà thầu
                        </Button>
                    </div>
                </div>
            </div>

            <div className="md:hidden border-t">
                <div className="max-w-6xl mx-auto px-4 py-2 grid grid-cols-5 gap-2">
                    {[
                        {
                            p: "/m10/dashboard",
                            i: <LayoutDashboard className="h-4 w-4" />,
                            t: "Dashboard",
                        },
                        {
                            p: "/m10/contracts",
                            i: <ClipboardList className="h-4 w-4" />,
                            t: "Hợp đồng",
                        },
                        {
                            p: "/m10/payments",
                            i: <CreditCard className="h-4 w-4" />,
                            t: "Thanh toán",
                        },
                        {
                            p: "/m10/warranty",
                            i: <Hammer className="h-4 w-4" />,
                            t: "Bảo hành",
                        },
                        {
                            p: "/m10/alerts",
                            i: <Bell className="h-4 w-4" />,
                            t: "Cảnh báo",
                        },
                    ].map((x) => (
                        <Button
                            key={x.p}
                            variant={current === x.p ? "default" : "outline"}
                            className="rounded-2xl flex flex-col h-auto py-2"
                            onClick={() => onGo(x.p)}
                        >
                            {x.i}
                            <span className="text-[10px] mt-1">{x.t}</span>
                        </Button>
                    ))}
                </div>
            </div>
        </div>
    );
}

function DashboardPage({ role }: { role: RoleView }) {
    const contracts = MOCK_CONTRACTS;

    const nearing = contracts.filter((c) => c.nextMilestone && c.nextMilestone.daysLeft <= 14).length;
    const inExec = contracts.filter((c) => c.status === "IN_EXECUTION").length;

    const pendingAcceptance = MOCK_ACCEPTANCE.filter((a) => a.result === "PENDING").length;
    const needDocs = MOCK_PAYMENTS.filter((p) => p.status === "NEED_MORE_DOCS").length;

    const warrantySoon = MOCK_WARRANTY.filter((w) => {
        const d = daysBetween(new Date().toISOString().slice(0, 10), w.warrantyEnd);
        return d <= 90;
    }).length;

    const roleHint =
        role === "SHB_INTERNAL"
            ? "Nội bộ: theo dõi tiến độ, nghiệm thu, phê duyệt/đối soát thanh toán, quản lý bảo hành"
            : "NCC: theo dõi timeline, nộp hồ sơ thanh toán, phản hồi xử lý bảo hành";

    return (
        <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">
            <Card className="rounded-2xl">
                <CardHeader>
                    <CardTitle className="text-xl">Dashboard vận hành hợp đồng</CardTitle>
                    <CardDescription>{roleHint}</CardDescription>
                </CardHeader>
            </Card>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                <KPI
                    icon={<CalendarClock className="h-4 w-4" />}
                    title="Mốc sắp đến hạn (≤14 ngày)"
                    value={String(nearing)}
                    hint="Cảnh báo giao hàng/triển khai/nghiệm thu/thanh toán"
                />
                <KPI icon={<ListChecks className="h-4 w-4" />} title="Hợp đồng đang thực hiện" value={String(inExec)} />
                <KPI icon={<CheckCircle2 className="h-4 w-4" />} title="Nghiệm thu chờ xử lý" value={String(pendingAcceptance)} />
                <KPI icon={<AlertTriangle className="h-4 w-4" />} title="Thanh toán thiếu chứng từ" value={String(needDocs)} />
                <KPI icon={<Hammer className="h-4 w-4" />} title="Bảo hành sắp hết (≤90 ngày)" value={String(warrantySoon)} hint="Nhắc hạn 30/60/90" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                <Card className="rounded-2xl">
                    <CardHeader>
                        <CardTitle className="text-base flex items-center gap-2">
                            <ClipboardList className="h-4 w-4" /> Danh sách hợp đồng nổi bật
                        </CardTitle>
                        <CardDescription>Ưu tiên hợp đồng đang thực hiện, có mốc gần hạn</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-2">
                            {contracts
                                .slice()
                                .sort((a, b) => (a.nextMilestone?.daysLeft ?? 999) - (b.nextMilestone?.daysLeft ?? 999))
                                .slice(0, 4)
                                .map((c) => (
                                    <div key={c.id} className="rounded-2xl border p-3 flex items-start gap-3">
                                        <div className="mt-1 h-8 w-8 rounded-xl bg-muted flex items-center justify-center">
                                            <PackageCheck className="h-4 w-4" />
                                        </div>
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2 flex-wrap">
                                                <div className="font-medium">{c.contractNo}</div>
                                                <StatusBadge status={c.status} />
                                            </div>
                                            <div className="text-sm text-muted-foreground mt-1">
                                                {c.name} • {c.vendorName}
                                            </div>
                                            {c.nextMilestone ? (
                                                <div className="text-xs mt-2 flex items-center gap-2">
                                                    <Badge variant="outline" className="rounded-full">
                                                        Mốc tiếp theo
                                                    </Badge>
                                                    <span>
                                                        {c.nextMilestone.title} • Hạn {c.nextMilestone.dueDate} ({c.nextMilestone.daysLeft} ngày)
                                                    </span>
                                                </div>
                                            ) : null}
                                        </div>
                                        <div className="text-right">
                                            <div className="text-sm font-semibold">{Math.round(c.progress)}%</div>
                                            <div className="text-xs text-muted-foreground">tiến độ</div>
                                        </div>
                                    </div>
                                ))}
                        </div>
                    </CardContent>
                </Card>

                <Card className="rounded-2xl">
                    <CardHeader>
                        <CardTitle className="text-base flex items-center gap-2">
                            <Bell className="h-4 w-4" /> Cảnh báo gần đây
                        </CardTitle>
                        <CardDescription>Chậm/thiếu chứng từ/sắp đến hạn theo timeline</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-2">
                            <AlertItem
                                icon={<AlertTriangle className="h-4 w-4" />}
                                title="Hồ sơ thanh toán thiếu hóa đơn VAT"
                                desc="HĐ SHB/2025/HD-045 • Đợt nghiệm thu"
                                level="warning"
                            />
                            <AlertItem
                                icon={<CalendarClock className="h-4 w-4" />}
                                title="Sắp đến hạn giao hàng lô 2 (≤14 ngày)"
                                desc="HĐ SHB/2025/HD-001 • Hạn 2026-01-10"
                                level="info"
                            />
                            <AlertItem
                                icon={<Hammer className="h-4 w-4" />}
                                title="Ticket bảo hành đang xử lý"
                                desc="Camera IP – Khu vực sảnh • Hạn xử lý 2025-12-30"
                                level="info"
                            />
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}

function AlertItem({ icon, title, desc, level }: { icon: React.ReactNode; title: string; desc: string; level: "info" | "warning" | "danger" }) {
    const tone = level === "danger" ? "border-red-200" : level === "warning" ? "border-amber-200" : "border-muted";
    return (
        <div className={`rounded-2xl border p-3 flex gap-3 ${tone}`}>
            <div className="mt-0.5 h-8 w-8 rounded-xl bg-muted flex items-center justify-center">{icon}</div>
            <div className="flex-1">
                <div className="text-sm font-medium">{title}</div>
                <div className="text-xs text-muted-foreground mt-1">{desc}</div>
            </div>
        </div>
    );
}

function ContractsPage({ onOpen }: { onOpen: (contractId: string) => void }) {
    const [q, setQ] = useState("");

    const data = useMemo(() => {
        const s = q.trim().toLowerCase();
        if (!s) return MOCK_CONTRACTS;
        return MOCK_CONTRACTS.filter(
            (c) => c.contractNo.toLowerCase().includes(s) || c.name.toLowerCase().includes(s) || c.vendorName.toLowerCase().includes(s),
        );
    }, [q]);

    return (
        <div className="max-w-6xl mx-auto px-4 py-6 space-y-4">
            <Card className="rounded-2xl">
                <CardHeader className="pb-3">
                    <CardTitle className="text-xl">Danh sách hợp đồng (thực hiện)</CardTitle>
                    <CardDescription>Quản lý timeline, bàn giao/nghiệm thu, thanh toán, bảo hành</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="flex flex-col sm:flex-row gap-2 sm:items-center">
                        <div className="relative flex-1">
                            <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                            <Input
                                value={q}
                                onChange={(e) => setQ(e.target.value)}
                                placeholder="Tìm theo số HĐ / tên hợp đồng / NCC"
                                className="pl-9 rounded-2xl"
                            />
                        </div>
                        <Button variant="outline" className="rounded-2xl">
                            Xuất báo cáo
                        </Button>
                    </div>

                    <div className="mt-4 rounded-2xl border overflow-hidden">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Số hợp đồng</TableHead>
                                    <TableHead>Tên hợp đồng</TableHead>
                                    <TableHead>NCC/Nhà thầu</TableHead>
                                    <TableHead>Giá trị</TableHead>
                                    <TableHead>Trạng thái</TableHead>
                                    <TableHead className="text-right">Thao tác</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {data.map((c) => (
                                    <TableRow key={c.id}>
                                        <TableCell className="font-medium">{c.contractNo}</TableCell>
                                        <TableCell>
                                            <div className="font-medium">{c.name}</div>
                                            <div className="text-xs text-muted-foreground mt-1">
                                                Hiệu lực: {c.effectiveFrom} → {c.effectiveTo}
                                            </div>
                                        </TableCell>
                                        <TableCell>{c.vendorName}</TableCell>
                                        <TableCell>{formatMoney(c.totalValue)}</TableCell>
                                        <TableCell>
                                            <StatusBadge status={c.status} />
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <Button className="rounded-2xl" onClick={() => onOpen(c.id)}>
                                                Mở workspace
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}

function ContractDetailPage({ role, contractId, onBack }: { role: RoleView; contractId: string; onBack: () => void }) {
    const contract = MOCK_CONTRACTS.find((c) => c.id === contractId);
    if (!contract) {
        return (
            <div className="max-w-6xl mx-auto px-4 py-10">
                <Card className="rounded-2xl">
                    <CardHeader>
                        <CardTitle>Không tìm thấy hợp đồng</CardTitle>
                        <CardDescription>{contractId}</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Button className="rounded-2xl" onClick={onBack}>
                            Quay lại
                        </Button>
                    </CardContent>
                </Card>
            </div>
        );
    }

    const milestones = MOCK_TIMELINE.filter((m) => m.contractId === contractId);
    const deliveries = MOCK_DELIVERIES.filter((d) => d.contractId === contractId);
    const acceptance = MOCK_ACCEPTANCE.filter((a) => a.contractId === contractId);
    const payments = MOCK_PAYMENTS.filter((p) => p.contractId === contractId);
    const warranty = MOCK_WARRANTY.filter((w) => w.contractId === contractId);

    const canPlan = role === "SHB_INTERNAL";
    const canUploadDeliveryDocs = role === "SHB_INTERNAL"; // theo SRS actor chính: Đơn vị sử dụng
    const canSubmitPaymentDossier = role === "VENDOR";
    const canFinanceApprove = role === "SHB_INTERNAL";

    const paidSum = payments.filter((p) => p.status === "PAID" || p.status === "APPROVED").reduce((s, p) => s + p.amount, 0);

    return (
        <div className="max-w-6xl mx-auto px-4 py-6 space-y-4">
            <div className="flex items-center gap-2">
                <Button variant="outline" className="rounded-2xl" onClick={onBack}>
                    <ArrowLeft className="h-4 w-4 mr-2" /> Danh sách
                </Button>
                <div className="ml-1">
                    <div className="text-sm text-muted-foreground">Workspace hợp đồng</div>
                    <div className="text-lg font-semibold leading-none mt-1">{contract.contractNo}</div>
                </div>
            </div>

            <Card className="rounded-2xl">
                <CardHeader className="pb-3">
                    <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-3">
                        <div>
                            <CardTitle className="text-xl">{contract.name}</CardTitle>
                            <CardDescription>
                                NCC: {contract.vendorName} • Giá trị: {formatMoney(contract.totalValue)}
                            </CardDescription>
                            <div className="flex items-center gap-2 mt-2 flex-wrap">
                                <StatusBadge status={contract.status} />
                                <Badge variant="outline" className="rounded-full">
                                    Tiến độ: {Math.round(contract.progress)}%
                                </Badge>
                                <Badge variant="outline" className="rounded-full">
                                    Đã thanh toán (ước tính): {formatMoney(paidSum)}
                                </Badge>
                            </div>
                        </div>
                        {contract.nextMilestone ? (
                            <div className="rounded-2xl border p-3 min-w-[280px]">
                                <div className="text-xs text-muted-foreground">Mốc tiếp theo</div>
                                <div className="text-sm font-medium mt-1">{contract.nextMilestone.title}</div>
                                <div className="text-xs text-muted-foreground mt-1">
                                    Hạn {contract.nextMilestone.dueDate} • Còn {contract.nextMilestone.daysLeft} ngày
                                </div>
                            </div>
                        ) : null}
                    </div>
                </CardHeader>
            </Card>

            <Tabs defaultValue="timeline" className="w-full">
                <TabsList className="rounded-2xl">
                    <TabsTrigger value="timeline" className="rounded-2xl">
                        Timeline
                    </TabsTrigger>
                    <TabsTrigger value="delivery" className="rounded-2xl">
                        Bàn giao
                    </TabsTrigger>
                    <TabsTrigger value="acceptance" className="rounded-2xl">
                        Nghiệm thu
                    </TabsTrigger>
                    <TabsTrigger value="payments" className="rounded-2xl">
                        Thanh toán
                    </TabsTrigger>
                    <TabsTrigger value="warranty" className="rounded-2xl">
                        Bảo hành
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="timeline" className="mt-3">
                    <Card className="rounded-2xl">
                        <CardHeader className="pb-3">
                            <div className="flex items-center justify-between gap-2">
                                <div>
                                    <CardTitle className="text-base">Timeline thực hiện hợp đồng</CardTitle>
                                    <CardDescription>Mốc giao hàng/triển khai/nghiệm thu/thanh toán theo hạng mục</CardDescription>
                                </div>
                                <div className="flex gap-2">
                                    {canPlan ? (
                                        <Button className="rounded-2xl">
                                            <CalendarClock className="h-4 w-4 mr-2" /> Thêm mốc
                                        </Button>
                                    ) : (
                                        <Button className="rounded-2xl" variant="outline" disabled>
                                            Chỉ nội bộ được lập kế hoạch
                                        </Button>
                                    )}
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-2">
                                {milestones
                                    .slice()
                                    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
                                    .map((m) => (
                                        <div key={m.id} className="rounded-2xl border p-3 flex items-start gap-3">
                                            <div className="mt-0.5 h-8 w-8 rounded-xl bg-muted flex items-center justify-center">
                                                {m.type === "PAYMENT" ? (
                                                    <CreditCard className="h-4 w-4" />
                                                ) : m.type === "ACCEPTANCE" ? (
                                                    <CheckCircle2 className="h-4 w-4" />
                                                ) : (
                                                    <PackageCheck className="h-4 w-4" />
                                                )}
                                            </div>
                                            <div className="flex-1">
                                                <div className="flex items-center gap-2 flex-wrap">
                                                    <div className="font-medium">{m.title}</div>
                                                    <Badge variant="outline" className="rounded-full">
                                                        {m.type}
                                                    </Badge>
                                                    <Badge variant={m.status === "OVERDUE" ? "destructive" : "outline"} className="rounded-full">
                                                        {m.status}
                                                    </Badge>
                                                </div>
                                                <div className="text-xs text-muted-foreground mt-1">
                                                    Hạn: {m.dueDate} • Phụ trách: {m.owner}
                                                </div>
                                                {m.note ? <div className="text-xs mt-2">{m.note}</div> : null}
                                            </div>
                                            <Button variant="outline" className="rounded-2xl">
                                                Chi tiết
                                            </Button>
                                        </div>
                                    ))}
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="delivery" className="mt-3">
                    <Card className="rounded-2xl">
                        <CardHeader className="pb-3">
                            <div className="flex items-center justify-between gap-2">
                                <div>
                                    <CardTitle className="text-base">Bàn giao / Giao nhận</CardTitle>
                                    <CardDescription>Upload BBGN và chứng từ tiến độ theo hạng mục</CardDescription>
                                </div>
                                <div className="flex gap-2">
                                    <Button className="rounded-2xl" disabled={!canUploadDeliveryDocs} variant={canUploadDeliveryDocs ? "default" : "outline"}>
                                        <FileUp className="h-4 w-4 mr-2" /> Upload BBGN
                                    </Button>
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="rounded-2xl border overflow-hidden">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Hạng mục</TableHead>
                                            <TableHead>Trạng thái</TableHead>
                                            <TableHead>Ngày giao</TableHead>
                                            <TableHead>Chứng từ</TableHead>
                                            <TableHead className="text-right">Thao tác</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {deliveries.map((d) => (
                                            <TableRow key={d.id}>
                                                <TableCell className="font-medium">{d.item}</TableCell>
                                                <TableCell>
                                                    <Badge className="rounded-full" variant={d.status === "DELIVERED" ? "default" : "outline"}>
                                                        {d.status === "DELIVERED" ? "Đã bàn giao" : "Chưa bàn giao"}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell>{d.deliveredAt ?? "—"}</TableCell>
                                                <TableCell>
                                                    <div className="flex flex-wrap gap-2">
                                                        {d.docs.length ? (
                                                            d.docs.map((x, idx) => (
                                                                <Badge key={idx} variant="outline" className="rounded-full">
                                                                    {x.kind}: {x.name}
                                                                </Badge>
                                                            ))
                                                        ) : (
                                                            <span className="text-xs text-muted-foreground">Chưa có</span>
                                                        )}
                                                    </div>
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <Button className="rounded-2xl" variant="outline">
                                                        Xem
                                                    </Button>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </div>
                            {!canUploadDeliveryDocs ? (
                                <div className="text-xs text-muted-foreground mt-3">* Theo SRS, actor upload BBGN chủ yếu là Đơn vị sử dụng.</div>
                            ) : null}
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="acceptance" className="mt-3">
                    <Card className="rounded-2xl">
                        <CardHeader className="pb-3">
                            <div className="flex items-center justify-between gap-2">
                                <div>
                                    <CardTitle className="text-base">Nghiệm thu</CardTitle>
                                    <CardDescription>BBNT theo mẫu (Word/PDF), nghiệm thu toàn phần/một phần, nhiều đợt</CardDescription>
                                </div>
                                <div className="flex gap-2">
                                    {role === "SHB_INTERNAL" ? (
                                        <>
                                            <Button className="rounded-2xl" variant="outline">
                                                Tạo BBNT theo mẫu
                                            </Button>
                                            <Button className="rounded-2xl">
                                                <FileUp className="h-4 w-4 mr-2" /> Upload BBNT/Ảnh/Video
                                            </Button>
                                        </>
                                    ) : (
                                        <Button className="rounded-2xl" variant="outline" disabled>
                                            NCC chỉ theo dõi kết quả nghiệm thu
                                        </Button>
                                    )}
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-2">
                                {acceptance.map((a) => (
                                    <div key={a.id} className="rounded-2xl border p-3">
                                        <div className="flex items-start justify-between gap-3">
                                            <div>
                                                <div className="flex items-center gap-2 flex-wrap">
                                                    <div className="font-medium">Đợt nghiệm thu #{a.round}</div>
                                                    <Badge
                                                        className="rounded-full"
                                                        variant={a.result === "PASS" ? "default" : a.result === "FAIL" ? "destructive" : "outline"}
                                                    >
                                                        {a.result}
                                                    </Badge>
                                                </div>
                                                <div className="text-xs text-muted-foreground mt-1">Ngày nghiệm thu: {a.acceptedAt ?? "—"}</div>
                                                {a.note ? <div className="text-sm mt-2">{a.note}</div> : null}
                                                <div className="flex flex-wrap gap-2 mt-3">
                                                    {a.docs.map((d, idx) => (
                                                        <Badge key={idx} variant="outline" className="rounded-full">
                                                            {d.kind}: {d.name}
                                                        </Badge>
                                                    ))}
                                                </div>
                                            </div>
                                            <Button className="rounded-2xl" variant="outline">
                                                Chi tiết
                                            </Button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="payments" className="mt-3">
                    <Card className="rounded-2xl">
                        <CardHeader className="pb-3">
                            <div className="flex items-center justify-between gap-2">
                                <div>
                                    <CardTitle className="text-base">Thanh toán</CardTitle>
                                    <CardDescription>Hồ sơ thanh toán theo điều khoản HĐ • tự check điều kiện • đối soát chứng từ</CardDescription>
                                </div>
                                <div className="flex gap-2">
                                    <Button
                                        className="rounded-2xl"
                                        variant={canSubmitPaymentDossier ? "default" : "outline"}
                                        disabled={!canSubmitPaymentDossier}
                                    >
                                        <FileUp className="h-4 w-4 mr-2" /> NCC nộp hồ sơ
                                    </Button>
                                    <Button className="rounded-2xl" variant={canFinanceApprove ? "outline" : "outline"}>
                                        <CreditCard className="h-4 w-4 mr-2" /> Mở danh sách thanh toán
                                    </Button>
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-3">
                                {payments.map((p) => (
                                    <div key={p.id} className="rounded-2xl border p-3">
                                        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-3">
                                            <div className="flex-1">
                                                <div className="flex items-center gap-2 flex-wrap">
                                                    <div className="font-medium">
                                                        {p.type === "ADVANCE" ? "Tạm ứng" : p.type === "FINAL" ? "Quyết toán" : "Thanh toán theo mốc"}
                                                    </div>
                                                    <StatusBadge status={p.status} />
                                                    <Badge variant="outline" className="rounded-full">
                                                        {formatMoney(p.amount)}
                                                    </Badge>
                                                </div>
                                                <div className="text-xs text-muted-foreground mt-1">
                                                    Tạo bởi {p.createdBy} • {p.createdAt}
                                                    {p.invoiceNo ? ` • Hóa đơn: ${p.invoiceNo}` : ""}
                                                </div>

                                                <div className="mt-3">
                                                    <div className="text-xs font-medium">Tự check điều kiện</div>
                                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2">
                                                        {p.systemChecks.map((c, idx) => (
                                                            <div key={idx} className="rounded-2xl border p-2 flex items-start gap-2">
                                                                <div className="mt-0.5">
                                                                    {c.ok ? <CheckCircle2 className="h-4 w-4" /> : <AlertTriangle className="h-4 w-4" />}
                                                                </div>
                                                                <div className="flex-1">
                                                                    <div className="text-sm">{c.label}</div>
                                                                    {c.hint ? <div className="text-xs text-muted-foreground mt-0.5">{c.hint}</div> : null}
                                                                </div>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>

                                                <div className="mt-3">
                                                    <div className="text-xs font-medium">Chứng từ</div>
                                                    <div className="flex flex-wrap gap-2 mt-2">
                                                        {p.docs.map((d, idx) => (
                                                            <Badge key={idx} variant="outline" className="rounded-full">
                                                                {d.kind}: {d.name}
                                                            </Badge>
                                                        ))}
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="flex gap-2">
                                                <Button className="rounded-2xl" variant="outline">
                                                    Xem chi tiết
                                                </Button>
                                                {canFinanceApprove ? (
                                                    <Button
                                                        className="rounded-2xl"
                                                        variant={p.systemChecks.every((x) => x.ok) ? "default" : "outline"}
                                                        disabled={!p.systemChecks.every((x) => x.ok)}
                                                    >
                                                        Duyệt
                                                    </Button>
                                                ) : null}
                                            </div>
                                        </div>

                                        {!p.systemChecks.every((x) => x.ok) ? (
                                            <div className="mt-3 text-xs text-muted-foreground">
                                                * Hệ thống cảnh báo/không cho phê duyệt khi thiếu chứng từ hoặc sai điều khoản.
                                            </div>
                                        ) : null}
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="warranty" className="mt-3">
                    <Card className="rounded-2xl">
                        <CardHeader className="pb-3">
                            <div className="flex items-center justify-between gap-2">
                                <div>
                                    <CardTitle className="text-base">Bảo hành</CardTitle>
                                    <CardDescription>Quản lý ticket theo hạng mục • nhắc hạn 30/60/90 • lịch sử xử lý</CardDescription>
                                </div>
                                <div className="flex gap-2">
                                    <Button className="rounded-2xl">
                                        <Hammer className="h-4 w-4 mr-2" /> Tạo ticket
                                    </Button>
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-2">
                                {warranty.length ? (
                                    warranty.map((w) => (
                                        <div key={w.id} className="rounded-2xl border p-3">
                                            <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-3">
                                                <div className="flex-1">
                                                    <div className="flex items-center gap-2 flex-wrap">
                                                        <div className="font-medium">{w.item}</div>
                                                        <StatusBadge status={w.status} />
                                                    </div>
                                                    <div className="text-xs text-muted-foreground mt-1">
                                                        Mở: {w.openedAt} • Hạn xử lý: {w.dueToFix ?? "—"} • Hết BH: {w.warrantyEnd}
                                                    </div>
                                                    <div className="text-sm mt-2">{w.description}</div>

                                                    <div className="mt-3">
                                                        <div className="text-xs font-medium">Lịch sử</div>
                                                        <div className="mt-2 space-y-2">
                                                            {w.history.slice(-3).map((h, idx) => (
                                                                <div key={idx} className="rounded-2xl border p-2 text-xs">
                                                                    <div className="text-muted-foreground">
                                                                        {h.at} • {h.by}
                                                                    </div>
                                                                    <div className="mt-1">{h.action}</div>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="flex gap-2">
                                                    <Button className="rounded-2xl" variant="outline">
                                                        Chi tiết
                                                    </Button>
                                                    {role === "VENDOR" ? (
                                                        <Button className="rounded-2xl">Cập nhật xử lý</Button>
                                                    ) : (
                                                        <Button className="rounded-2xl" variant="outline">
                                                            Giao NCC
                                                        </Button>
                                                    )}
                                                </div>
                                            </div>

                                            <WarrantyReminder warrantyEnd={w.warrantyEnd} />
                                        </div>
                                    ))
                                ) : (
                                    <div className="text-sm text-muted-foreground">Chưa có ticket.</div>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    );
}

function WarrantyReminder({ warrantyEnd }: { warrantyEnd: string }) {
    const today = new Date().toISOString().slice(0, 10);
    const left = daysBetween(today, warrantyEnd);
    const level = left <= 30 ? "danger" : left <= 60 ? "warning" : left <= 90 ? "info" : "ok";

    if (left > 90) return null;

    return (
        <div className="mt-3 rounded-2xl border p-3 flex items-start gap-3">
            <div className="mt-0.5 h-8 w-8 rounded-xl bg-muted flex items-center justify-center">
                <Bell className="h-4 w-4" />
            </div>
            <div className="flex-1">
                <div className="text-sm font-medium">Nhắc hạn bảo hành</div>
                <div className="text-xs text-muted-foreground mt-1">
                    Còn {left} ngày đến ngày hết bảo hành ({warrantyEnd}).
                    {level !== "ok" ? " Hệ thống sẽ nhắc ở mốc 90/60/30 ngày." : ""}
                </div>
            </div>
        </div>
    );
}

function PaymentsPage({ role }: { role: RoleView }) {
    const [q, setQ] = useState("");
    const list = useMemo(() => {
        const s = q.trim().toLowerCase();
        if (!s) return MOCK_PAYMENTS;
        return MOCK_PAYMENTS.filter((p) => [p.contractId, p.id, p.invoiceNo ?? "", p.createdBy].join(" ").toLowerCase().includes(s));
    }, [q]);

    return (
        <div className="max-w-6xl mx-auto px-4 py-6 space-y-4">
            <Card className="rounded-2xl">
                <CardHeader className="pb-3">
                    <CardTitle className="text-xl">Danh sách hồ sơ thanh toán</CardTitle>
                    <CardDescription>Tạo đề nghị thanh toán & tự check điều kiện; cảnh báo thiếu chứng từ/sai điều khoản</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="flex flex-col sm:flex-row gap-2 sm:items-center">
                        <div className="relative flex-1">
                            <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                            <Input
                                value={q}
                                onChange={(e) => setQ(e.target.value)}
                                placeholder="Tìm theo contractId / dossierId / hóa đơn / người tạo"
                                className="pl-9 rounded-2xl"
                            />
                        </div>
                        <Button className="rounded-2xl" disabled={role === "VENDOR"}>
                            + Tạo đề nghị thanh toán
                        </Button>
                        {role === "VENDOR" ? <Button className="rounded-2xl">+ Nộp hồ sơ thanh toán</Button> : null}
                    </div>

                    <div className="mt-4 rounded-2xl border overflow-hidden">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Dossier</TableHead>
                                    <TableHead>Hợp đồng</TableHead>
                                    <TableHead>Loại</TableHead>
                                    <TableHead>Số tiền</TableHead>
                                    <TableHead>Trạng thái</TableHead>
                                    <TableHead>Người tạo</TableHead>
                                    <TableHead className="text-right">Thao tác</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {list.map((p) => (
                                    <TableRow key={p.id}>
                                        <TableCell className="font-medium">{p.id}</TableCell>
                                        <TableCell>{p.contractId}</TableCell>
                                        <TableCell>{p.type}</TableCell>
                                        <TableCell>{formatMoney(p.amount)}</TableCell>
                                        <TableCell>
                                            <StatusBadge status={p.status} />
                                        </TableCell>
                                        <TableCell>{p.createdBy}</TableCell>
                                        <TableCell className="text-right">
                                            <Button className="rounded-2xl" variant="outline">
                                                Chi tiết
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}

function WarrantyPage({ role }: { role: RoleView }) {
    const [q, setQ] = useState("");
    const list = useMemo(() => {
        const s = q.trim().toLowerCase();
        if (!s) return MOCK_WARRANTY;
        return MOCK_WARRANTY.filter((w) => [w.contractId, w.id, w.item, w.status, w.description].join(" ").toLowerCase().includes(s));
    }, [q]);

    return (
        <div className="max-w-6xl mx-auto px-4 py-6 space-y-4">
            <Card className="rounded-2xl">
                <CardHeader className="pb-3">
                    <CardTitle className="text-xl">Ticket bảo hành</CardTitle>
                    <CardDescription>Nhắc hạn 30/60/90, theo dõi lịch sử xử lý theo hạng mục</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="flex flex-col sm:flex-row gap-2 sm:items-center">
                        <div className="relative flex-1">
                            <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                            <Input
                                value={q}
                                onChange={(e) => setQ(e.target.value)}
                                placeholder="Tìm theo ticket / hợp đồng / hạng mục"
                                className="pl-9 rounded-2xl"
                            />
                        </div>
                        <Button className="rounded-2xl">+ Tạo ticket</Button>
                    </div>

                    <div className="mt-4 space-y-2">
                        {list.map((w) => (
                            <div key={w.id} className="rounded-2xl border p-3">
                                <div className="flex items-start justify-between gap-3">
                                    <div>
                                        <div className="flex items-center gap-2 flex-wrap">
                                            <div className="font-medium">{w.id}</div>
                                            <StatusBadge status={w.status} />
                                            <Badge variant="outline" className="rounded-full">
                                                HĐ: {w.contractId}
                                            </Badge>
                                        </div>
                                        <div className="text-sm mt-2">{w.item}</div>
                                        <div className="text-xs text-muted-foreground mt-1">
                                            Mở: {w.openedAt} • Hạn xử lý: {w.dueToFix ?? "—"} • Hết BH: {w.warrantyEnd}
                                        </div>
                                        <div className="text-sm mt-2">{w.description}</div>
                                    </div>
                                    <div className="flex gap-2">
                                        <Button className="rounded-2xl" variant="outline">
                                            Chi tiết
                                        </Button>
                                        {role === "VENDOR" ? (
                                            <Button className="rounded-2xl">Cập nhật</Button>
                                        ) : (
                                            <Button className="rounded-2xl" variant="outline">
                                                Giao NCC
                                            </Button>
                                        )}
                                    </div>
                                </div>
                                <WarrantyReminder warrantyEnd={w.warrantyEnd} />
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}

function AlertsPage() {
    const alerts = [
        {
            level: "warning" as const,
            title: "Thanh toán thiếu chứng từ",
            desc: "HĐ C-1002 • Dossier P-2: thiếu hóa đơn VAT",
            icon: <AlertTriangle className="h-4 w-4" />,
        },
        {
            level: "info" as const,
            title: "Sắp đến hạn giao hàng",
            desc: "HĐ C-1001 • Giao hàng lô 2: còn 13 ngày",
            icon: <CalendarClock className="h-4 w-4" />,
        },
        {
            level: "info" as const,
            title: "Ticket bảo hành đang xử lý",
            desc: "W-1 • Camera IP – Khu vực sảnh",
            icon: <Hammer className="h-4 w-4" />,
        },
    ];

    return (
        <div className="max-w-6xl mx-auto px-4 py-6 space-y-4">
            <Card className="rounded-2xl">
                <CardHeader className="pb-3">
                    <CardTitle className="text-xl">Cảnh báo & Nhắc hạn</CardTitle>
                    <CardDescription>Sắp đến hạn/quá hạn giao hàng–triển khai; chậm/thiếu chứng từ; nhắc hạn bảo hành</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="space-y-2">
                        {alerts.map((a, idx) => (
                            <AlertItem key={idx} icon={a.icon} title={a.title} desc={a.desc} level={a.level} />
                        ))}
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}

export default function App() {
    const [role, setRole] = useState<RoleView>("SHB_INTERNAL");
    const [path, setPath] = useState<string>("/m10/dashboard");
    const [selectedContractId, setSelectedContractId] = useState<string | null>(null);

    const go = (p: string) => {
        setSelectedContractId(null);
        setPath(p);
    };

    const openContract = (id: string) => {
        setSelectedContractId(id);
        setPath("/m10/contracts/:id");
    };

    return (
        <div className="min-h-screen bg-background">
            <TopBar role={role} setRole={setRole} onGo={go} current={path.startsWith("/m10/contracts/:id") ? "/m10/contracts" : path} />

            {path === "/m10/dashboard" ? (
                <DashboardPage role={role} />
            ) : path === "/m10/contracts" ? (
                <ContractsPage onOpen={openContract} />
            ) : path === "/m10/payments" ? (
                <PaymentsPage role={role} />
            ) : path === "/m10/warranty" ? (
                <WarrantyPage role={role} />
            ) : path === "/m10/alerts" ? (
                <AlertsPage />
            ) : path === "/m10/contracts/:id" && selectedContractId ? (
                <ContractDetailPage role={role} contractId={selectedContractId} onBack={() => go("/m10/contracts")} />
            ) : (
                <div className="max-w-6xl mx-auto px-4 py-10">
                    <Card className="rounded-2xl">
                        <CardHeader>
                            <CardTitle>Chưa có trang</CardTitle>
                            <CardDescription>{path}</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Button className="rounded-2xl" onClick={() => go("/m10/dashboard")}>
                                Về Dashboard
                            </Button>
                        </CardContent>
                    </Card>
                </div>
            )}

            <footer className="border-t mt-10">
                <div className="max-w-6xl mx-auto px-4 py-6 text-xs text-muted-foreground">
                    UI demo phục vụ trao đổi Solution Design Module 10 (mock data). Các nút thao tác đang là placeholder.
                </div>
            </footer>
        </div>
    );
}
