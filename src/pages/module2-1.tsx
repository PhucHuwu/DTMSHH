import React, { useMemo, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import {
    FileText,
    FolderOpen,
    Send,
    CheckCircle2,
    XCircle,
    Clock,
    ShieldCheck,
    Upload,
    Mail,
    Copy,
    GitBranch,
    History,
    Search,
    Plus,
    ChevronRight,
} from "lucide-react";

/**
 * DTMSHH – Module 02 (UI mock)
 * - Lập/Phê duyệt hồ sơ HSMT/HSYC
 * - Mua sắm không đấu thầu (HĐNT/Chào giá)
 *
 * NOTE: Đây là giao diện demo để preview. Dữ liệu đang là mock.
 */

type BranchType = "DIRECT_PURCHASE" | "QUOTATION" | "TENDER_PREP";

type ApprovalStatus = "DRAFT" | "IN_PROGRESS" | "SUBMITTED_VOFFICE" | "APPROVED" | "REJECTED" | "RETURNED";

type DocType =
    | "KHLCNT"
    | "HSMT"
    | "HSYC"
    | "TTR" // tờ trình
    | "BBMBG" // biên bản mở báo giá
    | "PO" // đơn đặt hàng
    | "QUOTE"; // báo giá

type DocItem = {
    id: string;
    type: DocType;
    title: string;
    version: string;
    updatedAt: string;
    updatedBy: string;
    status: "DRAFT" | "FINAL" | "VOID";
    storagePath: string;
};

type QuoteItem = {
    id: string;
    vendor: string;
    email: string;
    receivedAt?: string;
    amount?: number;
    currency: "VND" | "USD";
    status: "PENDING" | "RECEIVED" | "EXPIRED";
    note?: string;
};

type AuditItem = {
    id: string;
    at: string;
    actor: string;
    action: string;
    detail: string;
};

type CaseItem = {
    id: string;
    prCode: string;
    title: string;
    requesterOrg: string;
    branch: BranchType;
    approvalStatus: ApprovalStatus;
    deadline: string;
    createdAt: string;
    createdBy: string;
    docs: DocItem[];
    quotes: QuoteItem[];
    audit: AuditItem[];
};

const branchLabel: Record<BranchType, string> = {
    DIRECT_PURCHASE: "HĐNT / Đặt hàng",
    QUOTATION: "Chào giá / Lấy báo giá",
    TENDER_PREP: "Đấu thầu – Chuẩn bị HSMT/HSYC",
};

const branchBadge: Record<BranchType, string> = {
    DIRECT_PURCHASE: "Tím",
    QUOTATION: "Xanh",
    TENDER_PREP: "Cam",
};

function statusMeta(status: ApprovalStatus) {
    switch (status) {
        case "DRAFT":
            return { label: "Nháp", icon: <Clock className="h-4 w-4" /> };
        case "IN_PROGRESS":
            return { label: "Đang xử lý", icon: <Clock className="h-4 w-4" /> };
        case "SUBMITTED_VOFFICE":
            return { label: "Đang trình ký", icon: <Send className="h-4 w-4" /> };
        case "APPROVED":
            return { label: "Đã duyệt", icon: <CheckCircle2 className="h-4 w-4" /> };
        case "REJECTED":
            return { label: "Không duyệt", icon: <XCircle className="h-4 w-4" /> };
        case "RETURNED":
            return { label: "Trả lại", icon: <History className="h-4 w-4" /> };
        default:
            return { label: status, icon: <Clock className="h-4 w-4" /> };
    }
}

function money(n?: number) {
    if (typeof n !== "number") return "—";
    return new Intl.NumberFormat("vi-VN").format(n);
}

const mockCases: CaseItem[] = [
    {
        id: "CS-00042",
        prCode: "PR-2025-12-181",
        title: "Mua sắm laptop cho khối Vận hành",
        requesterOrg: "Khối Vận hành",
        branch: "QUOTATION",
        approvalStatus: "IN_PROGRESS",
        deadline: "2026-01-10",
        createdAt: "2025-12-20 09:12",
        createdBy: "Nguyễn Hùng",
        docs: [
            {
                id: "D1",
                type: "TTR",
                title: "Tờ trình lựa chọn NCC",
                version: "v1.0",
                updatedAt: "2025-12-22 14:05",
                updatedBy: "Nguyễn Hùng",
                status: "DRAFT",
                storagePath: "/dms/CS-00042/TTR_v1.0.docx",
            },
            {
                id: "D2",
                type: "BBMBG",
                title: "Biên bản mở báo giá",
                version: "v0.9",
                updatedAt: "2025-12-22 14:06",
                updatedBy: "Nguyễn Hùng",
                status: "DRAFT",
                storagePath: "/dms/CS-00042/BBMBG_v0.9.docx",
            },
        ],
        quotes: [
            {
                id: "Q1",
                vendor: "Công ty A",
                email: "sales@vendor-a.vn",
                status: "RECEIVED",
                receivedAt: "2025-12-22 10:20",
                amount: 412_500_000,
                currency: "VND",
                note: "Bảo hành 24 tháng",
            },
            {
                id: "Q2",
                vendor: "Công ty B",
                email: "quote@vendor-b.vn",
                status: "PENDING",
                currency: "VND",
            },
            {
                id: "Q3",
                vendor: "Công ty C",
                email: "bd@vendor-c.vn",
                status: "RECEIVED",
                receivedAt: "2025-12-23 09:10",
                amount: 428_000_000,
                currency: "VND",
                note: "Giao 7 ngày",
            },
        ],
        audit: [
            {
                id: "A1",
                at: "2025-12-20 09:12",
                actor: "Nguyễn Hùng",
                action: "Tạo hồ sơ Module 02",
                detail: "Khởi tạo từ PR-2025-12-181",
            },
            {
                id: "A2",
                at: "2025-12-21 16:30",
                actor: "Nguyễn Hùng",
                action: "Chọn nhánh quy trình",
                detail: "Chào giá / Lấy báo giá",
            },
            {
                id: "A3",
                at: "2025-12-22 09:00",
                actor: "Hệ thống",
                action: "Gửi email lấy báo giá",
                detail: "Gửi 3 NCC (A/B/C)",
            },
        ],
    },
    {
        id: "CS-00043",
        prCode: "PR-2025-12-191",
        title: "Lập HSYC gói mua dịch vụ bảo trì UPS",
        requesterOrg: "Khối CNTT",
        branch: "TENDER_PREP",
        approvalStatus: "SUBMITTED_VOFFICE",
        deadline: "2026-01-05",
        createdAt: "2025-12-21 11:40",
        createdBy: "Trần Minh",
        docs: [
            {
                id: "D3",
                type: "KHLCNT",
                title: "Kế hoạch lựa chọn nhà thầu",
                version: "v1.0",
                updatedAt: "2025-12-22 08:10",
                updatedBy: "Trần Minh",
                status: "FINAL",
                storagePath: "/dms/CS-00043/KHLCNT_v1.0.pdf",
            },
            {
                id: "D4",
                type: "HSYC",
                title: "Hồ sơ yêu cầu",
                version: "v1.1",
                updatedAt: "2025-12-23 17:20",
                updatedBy: "Trần Minh",
                status: "FINAL",
                storagePath: "/dms/CS-00043/HSYC_v1.1.docx",
            },
        ],
        quotes: [],
        audit: [
            {
                id: "A4",
                at: "2025-12-21 11:40",
                actor: "Trần Minh",
                action: "Tạo hồ sơ Module 02",
                detail: "Khởi tạo từ PR-2025-12-191",
            },
            {
                id: "A5",
                at: "2025-12-23 17:30",
                actor: "Trần Minh",
                action: "Trình ký VOffice",
                detail: "HSYC v1.1 + KHLCNT v1.0",
            },
            {
                id: "A6",
                at: "2025-12-24 09:02",
                actor: "VOffice",
                action: "Đã tiếp nhận hồ sơ trình ký",
                detail: "Mã trình ký: VO-882011",
            },
        ],
    },
    {
        id: "CS-00044",
        prCode: "PR-2025-12-205",
        title: "Đặt hàng vật tư văn phòng quý I",
        requesterOrg: "Khối Hành chính",
        branch: "DIRECT_PURCHASE",
        approvalStatus: "DRAFT",
        deadline: "2026-01-15",
        createdAt: "2025-12-23 10:05",
        createdBy: "Lê An",
        docs: [
            {
                id: "D5",
                type: "PO",
                title: "Đơn đặt hàng",
                version: "v0.1",
                updatedAt: "2025-12-23 10:06",
                updatedBy: "Lê An",
                status: "DRAFT",
                storagePath: "/dms/CS-00044/PO_v0.1.docx",
            },
        ],
        quotes: [],
        audit: [
            {
                id: "A7",
                at: "2025-12-23 10:05",
                actor: "Lê An",
                action: "Tạo hồ sơ Module 02",
                detail: "Khởi tạo từ PR-2025-12-205",
            },
        ],
    },
];

function StepPill({ active, title, subtitle, right }: { active?: boolean; title: string; subtitle: string; right?: React.ReactNode }) {
    return (
        <div
            className={
                "flex items-start justify-between gap-3 rounded-2xl border p-3 transition " +
                (active ? "bg-background shadow-sm" : "bg-muted/30 hover:bg-muted/50")
            }
        >
            <div className="min-w-0">
                <div className="text-sm font-semibold leading-5 truncate">{title}</div>
                <div className="text-xs text-muted-foreground truncate">{subtitle}</div>
            </div>
            <div className="shrink-0">{right}</div>
        </div>
    );
}

function Chip({ label, icon }: { label: string; icon?: React.ReactNode }) {
    return (
        <span className="inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs">
            {icon}
            {label}
        </span>
    );
}

function BranchBadge({ branch }: { branch: BranchType }) {
    return (
        <Badge variant="secondary" className="rounded-full">
            <GitBranch className="mr-2 h-3.5 w-3.5" />
            {branchLabel[branch]}
        </Badge>
    );
}

function StatusBadge({ status }: { status: ApprovalStatus }) {
    const meta = statusMeta(status);
    const variant = status === "APPROVED" ? "default" : status === "REJECTED" ? "destructive" : "secondary";
    return (
        <Badge variant={variant as any} className="rounded-full">
            <span className="mr-2 inline-flex">{meta.icon}</span>
            {meta.label}
        </Badge>
    );
}

function docTypeLabel(t: DocType) {
    switch (t) {
        case "KHLCNT":
            return "KHLCNT";
        case "HSMT":
            return "HSMT";
        case "HSYC":
            return "HSYC";
        case "TTR":
            return "Tờ trình";
        case "BBMBG":
            return "Biên bản mở BG";
        case "PO":
            return "Đơn đặt hàng";
        case "QUOTE":
            return "Báo giá";
        default:
            return t;
    }
}

function requirementChecklist(branch: BranchType) {
    const common = [
        { key: "pr", text: "PR/Chủ trương đã duyệt (Module 01)" },
        { key: "scope", text: "Phạm vi, tiêu chí kỹ thuật, khối lượng" },
        { key: "dms", text: "Tất cả file lưu DMS + có version" },
    ];
    if (branch === "DIRECT_PURCHASE") {
        return [...common, { key: "po", text: "Đơn đặt hàng/HĐNT (draft)" }, { key: "ttr", text: "Tờ trình phê duyệt mua sắm (nếu áp dụng)" }];
    }
    if (branch === "QUOTATION") {
        return [
            ...common,
            { key: "email", text: "Danh sách NCC + email lấy báo giá" },
            { key: "quotes", text: "Tối thiểu 2 báo giá hợp lệ (rule cấu hình)" },
            { key: "bb", text: "Biên bản mở báo giá" },
            { key: "ttr", text: "Tờ trình lựa chọn NCC" },
        ];
    }
    return [
        ...common,
        { key: "khlcnt", text: "KHLCNT" },
        { key: "hsyc", text: "HSYC/HSMT theo template" },
        { key: "voffice", text: "Trình ký VOffice trước khi phát hành" },
    ];
}

function ScorePill({ label, ok }: { label: string; ok: boolean }) {
    return (
        <div className="flex items-center justify-between rounded-xl border p-3">
            <div className="text-sm">{label}</div>
            {ok ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4 text-muted-foreground" />}
        </div>
    );
}

export default function Module2ProcurementUI() {
    const [query, setQuery] = useState("");
    const [cases, setCases] = useState<CaseItem[]>(mockCases);
    const [selectedId, setSelectedId] = useState(cases[0]?.id ?? "");
    const selected = useMemo(() => cases.find((c) => c.id === selectedId) ?? cases[0], [cases, selectedId]);

    const [createOpen, setCreateOpen] = useState(false);
    const [newTitle, setNewTitle] = useState("");
    const [newPR, setNewPR] = useState("");
    const [newOrg, setNewOrg] = useState("");
    const [newBranch, setNewBranch] = useState<BranchType>("QUOTATION");

    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase();
        if (!q) return cases;
        return cases.filter(
            (c) =>
                c.id.toLowerCase().includes(q) ||
                c.prCode.toLowerCase().includes(q) ||
                c.title.toLowerCase().includes(q) ||
                c.requesterOrg.toLowerCase().includes(q),
        );
    }, [cases, query]);

    function mutateSelected(patch: Partial<CaseItem>) {
        setCases((prev) => prev.map((c) => (c.id === selected.id ? { ...c, ...patch } : c)));
    }

    function pushAudit(action: string, detail: string, actor = "Người dùng") {
        setCases((prev) =>
            prev.map((c) => {
                if (c.id !== selected.id) return c;
                const next: CaseItem = {
                    ...c,
                    audit: [
                        {
                            id: "A" + Math.random().toString(16).slice(2),
                            at: new Date().toLocaleString("vi-VN"),
                            actor,
                            action,
                            detail,
                        },
                        ...c.audit,
                    ],
                };
                return next;
            }),
        );
    }

    function addDoc(doc: Omit<DocItem, "id" | "updatedAt" | "updatedBy">) {
        const item: DocItem = {
            id: "D" + Math.random().toString(16).slice(2),
            updatedAt: new Date().toLocaleString("vi-VN"),
            updatedBy: "Người dùng",
            ...doc,
        };
        setCases((prev) => prev.map((c) => (c.id === selected.id ? { ...c, docs: [item, ...c.docs] } : c)));
        pushAudit("Thêm tài liệu", `${docTypeLabel(doc.type)} – ${doc.title}`);
    }

    function sendVOffice() {
        if (selected.approvalStatus === "APPROVED") return;
        mutateSelected({ approvalStatus: "SUBMITTED_VOFFICE" });
        pushAudit("Trình ký VOffice", "Gửi bộ hồ sơ trình ký");
    }

    function approve() {
        mutateSelected({ approvalStatus: "APPROVED" });
        pushAudit("VOffice duyệt", "Hồ sơ được phê duyệt", "VOffice");
    }

    function reject() {
        mutateSelected({ approvalStatus: "REJECTED" });
        pushAudit("VOffice không duyệt", "Hồ sơ bị từ chối", "VOffice");
    }

    function returnBack() {
        mutateSelected({ approvalStatus: "RETURNED" });
        pushAudit("VOffice trả lại", "Yêu cầu bổ sung hồ sơ", "VOffice");
    }

    function switchBranch(branch: BranchType) {
        mutateSelected({ branch });
        pushAudit("Chuyển nhánh quy trình", branchLabel[branch]);
    }

    function createCase() {
        const idNum = 45 + Math.floor(Math.random() * 50);
        const id = `CS-${String(idNum).padStart(5, "0")}`;
        const item: CaseItem = {
            id,
            prCode: newPR || `PR-2025-12-${200 + idNum}`,
            title: newTitle || "Hồ sơ mua sắm mới",
            requesterOrg: newOrg || "Khối/Đơn vị",
            branch: newBranch,
            approvalStatus: "DRAFT",
            deadline: "2026-01-20",
            createdAt: new Date().toLocaleString("vi-VN"),
            createdBy: "Người dùng",
            docs: [],
            quotes: [],
            audit: [
                {
                    id: "A" + Math.random().toString(16).slice(2),
                    at: new Date().toLocaleString("vi-VN"),
                    actor: "Người dùng",
                    action: "Tạo hồ sơ Module 02",
                    detail: `Khởi tạo từ ${newPR || "PR"}`,
                },
            ],
        };
        setCases((prev) => [item, ...prev]);
        setSelectedId(item.id);
        setCreateOpen(false);
        setNewTitle("");
        setNewPR("");
        setNewOrg("");
        setNewBranch("QUOTATION");
    }

    const checklist = useMemo(() => requirementChecklist(selected.branch), [selected.branch]);

    // Demo rule: tối thiểu 2 báo giá received nếu là QUOTATION
    const quotesReceived = selected.quotes.filter((q) => q.status === "RECEIVED").length;
    const ruleQuotesOk = selected.branch !== "QUOTATION" ? true : quotesReceived >= 2;
    const hasAnyDoc = selected.docs.length > 0;

    return (
        <div className="min-h-[calc(100vh-24px)] w-full bg-background p-4">
            <div className="mx-auto max-w-7xl">
                {/* Header */}
                <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                    <div className="min-w-0">
                        <div className="text-sm text-muted-foreground">ĐTMSHH • Module 02</div>
                        <div className="text-2xl font-semibold tracking-tight">Lập/Phê duyệt hồ sơ HSMT/HSYC & Mua sắm không đấu thầu</div>
                        <div className="mt-2 flex flex-wrap items-center gap-2">
                            <Chip label="SSO" icon={<ShieldCheck className="h-4 w-4" />} />
                            <Chip label="VOffice" icon={<Send className="h-4 w-4" />} />
                            <Chip label="DMS" icon={<FolderOpen className="h-4 w-4" />} />
                            <Chip label="Notification" icon={<Mail className="h-4 w-4" />} />
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <Dialog open={createOpen} onOpenChange={setCreateOpen}>
                            <DialogTrigger asChild>
                                <Button className="rounded-2xl">
                                    <Plus className="mr-2 h-4 w-4" /> Tạo hồ sơ Module 02
                                </Button>
                            </DialogTrigger>
                            <DialogContent className="sm:max-w-[560px]">
                                <DialogHeader>
                                    <DialogTitle>Tạo hồ sơ Module 02</DialogTitle>
                                    <DialogDescription>Demo tạo hồ sơ từ PR/Chủ trương (Module 01).</DialogDescription>
                                </DialogHeader>
                                <div className="grid gap-3">
                                    <div className="grid gap-2">
                                        <div className="text-sm font-medium">Mã PR</div>
                                        <Input value={newPR} onChange={(e) => setNewPR(e.target.value)} placeholder="VD: PR-2025-12-220" />
                                    </div>
                                    <div className="grid gap-2">
                                        <div className="text-sm font-medium">Tiêu đề</div>
                                        <Input value={newTitle} onChange={(e) => setNewTitle(e.target.value)} placeholder="VD: Mua sắm thiết bị..." />
                                    </div>
                                    <div className="grid gap-2">
                                        <div className="text-sm font-medium">Đơn vị đề xuất</div>
                                        <Input value={newOrg} onChange={(e) => setNewOrg(e.target.value)} placeholder="VD: Khối CNTT" />
                                    </div>
                                    <div className="grid gap-2">
                                        <div className="text-sm font-medium">Nhánh quy trình</div>
                                        <Select value={newBranch} onValueChange={(v) => setNewBranch(v as BranchType)}>
                                            <SelectTrigger className="rounded-2xl">
                                                <SelectValue placeholder="Chọn nhánh" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="DIRECT_PURCHASE">{branchLabel.DIRECT_PURCHASE}</SelectItem>
                                                <SelectItem value="QUOTATION">{branchLabel.QUOTATION}</SelectItem>
                                                <SelectItem value="TENDER_PREP">{branchLabel.TENDER_PREP}</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>
                                <DialogFooter className="gap-2">
                                    <Button variant="secondary" className="rounded-2xl" onClick={() => setCreateOpen(false)}>
                                        Hủy
                                    </Button>
                                    <Button className="rounded-2xl" onClick={createCase}>
                                        Tạo
                                    </Button>
                                </DialogFooter>
                            </DialogContent>
                        </Dialog>

                        <Button
                            variant="secondary"
                            className="rounded-2xl"
                            onClick={() => navigator.clipboard?.writeText(selected?.id ?? "")}
                            title="Copy mã hồ sơ"
                        >
                            <Copy className="mr-2 h-4 w-4" /> Copy mã
                        </Button>
                    </div>
                </div>

                <Separator className="my-4" />

                <div className="grid gap-4 lg:grid-cols-12">
                    {/* Left: Case list */}
                    <div className="lg:col-span-4">
                        <Card className="rounded-3xl">
                            <CardHeader>
                                <CardTitle className="flex items-center justify-between">
                                    <span>Hồ sơ Module 02</span>
                                    <Badge variant="outline" className="rounded-full">
                                        {filtered.length}
                                    </Badge>
                                </CardTitle>
                                <CardDescription>Tìm kiếm theo mã hồ sơ / PR / tiêu đề / đơn vị.</CardDescription>
                                <div className="relative">
                                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                    <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Tìm..." className="rounded-2xl pl-9" />
                                </div>
                            </CardHeader>
                            <CardContent className="space-y-2">
                                {filtered.map((c) => {
                                    const active = c.id === selectedId;
                                    const meta = statusMeta(c.approvalStatus);
                                    return (
                                        <button
                                            key={c.id}
                                            onClick={() => setSelectedId(c.id)}
                                            className={
                                                "w-full rounded-2xl border p-3 text-left transition " + (active ? "bg-muted/40 shadow-sm" : "hover:bg-muted/30")
                                            }
                                        >
                                            <div className="flex items-start justify-between gap-3">
                                                <div className="min-w-0">
                                                    <div className="text-sm font-semibold truncate">
                                                        {c.id} <span className="text-muted-foreground">•</span> {c.prCode}
                                                    </div>
                                                    <div className="mt-1 text-xs text-muted-foreground line-clamp-2">{c.title}</div>
                                                    <div className="mt-2 flex flex-wrap items-center gap-2">
                                                        <Badge variant="secondary" className="rounded-full">
                                                            {branchBadge[c.branch]}
                                                        </Badge>
                                                        <Badge variant="outline" className="rounded-full">
                                                            {c.requesterOrg}
                                                        </Badge>
                                                    </div>
                                                </div>
                                                <div className="shrink-0">
                                                    <Badge variant="outline" className="rounded-full">
                                                        <span className="mr-2 inline-flex">{meta.icon}</span>
                                                        {meta.label}
                                                    </Badge>
                                                </div>
                                            </div>
                                        </button>
                                    );
                                })}

                                {filtered.length === 0 && (
                                    <div className="rounded-2xl border border-dashed p-6 text-center text-sm text-muted-foreground">
                                        Không có hồ sơ phù hợp.
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>

                    {/* Right: Detail */}
                    <div className="lg:col-span-8">
                        <Card className="rounded-3xl">
                            <CardHeader>
                                <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                                    <div className="min-w-0">
                                        <CardTitle className="flex flex-wrap items-center gap-2">
                                            <span className="truncate">{selected.id}</span>
                                            <StatusBadge status={selected.approvalStatus} />
                                            <BranchBadge branch={selected.branch} />
                                        </CardTitle>
                                        <CardDescription className="mt-2">
                                            {selected.title} • {selected.requesterOrg}
                                        </CardDescription>
                                        <div className="mt-3 flex flex-wrap items-center gap-2">
                                            <Badge variant="outline" className="rounded-full">
                                                PR: {selected.prCode}
                                            </Badge>
                                            <Badge variant="outline" className="rounded-full">
                                                Deadline: {selected.deadline}
                                            </Badge>
                                            <Badge variant="outline" className="rounded-full">
                                                Tạo lúc: {selected.createdAt} • {selected.createdBy}
                                            </Badge>
                                        </div>
                                    </div>

                                    <div className="flex flex-wrap items-center gap-2">
                                        <Select value={selected.branch} onValueChange={(v) => switchBranch(v as BranchType)}>
                                            <SelectTrigger className="w-[270px] rounded-2xl">
                                                <SelectValue placeholder="Chọn nhánh" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="DIRECT_PURCHASE">{branchLabel.DIRECT_PURCHASE}</SelectItem>
                                                <SelectItem value="QUOTATION">{branchLabel.QUOTATION}</SelectItem>
                                                <SelectItem value="TENDER_PREP">{branchLabel.TENDER_PREP}</SelectItem>
                                            </SelectContent>
                                        </Select>

                                        <Button
                                            className="rounded-2xl"
                                            onClick={sendVOffice}
                                            disabled={selected.approvalStatus === "APPROVED"}
                                            title="Trình ký VOffice"
                                        >
                                            <Send className="mr-2 h-4 w-4" /> Trình ký
                                        </Button>

                                        <Button
                                            variant="secondary"
                                            className="rounded-2xl"
                                            onClick={approve}
                                            disabled={selected.approvalStatus !== "SUBMITTED_VOFFICE"}
                                            title="Demo callback duyệt"
                                        >
                                            <CheckCircle2 className="mr-2 h-4 w-4" /> Duyệt
                                        </Button>

                                        <Button
                                            variant="secondary"
                                            className="rounded-2xl"
                                            onClick={returnBack}
                                            disabled={selected.approvalStatus !== "SUBMITTED_VOFFICE"}
                                            title="Demo callback trả lại"
                                        >
                                            <History className="mr-2 h-4 w-4" /> Trả lại
                                        </Button>

                                        <Button
                                            variant="destructive"
                                            className="rounded-2xl"
                                            onClick={reject}
                                            disabled={selected.approvalStatus !== "SUBMITTED_VOFFICE"}
                                            title="Demo callback không duyệt"
                                        >
                                            <XCircle className="mr-2 h-4 w-4" /> Không duyệt
                                        </Button>
                                    </div>
                                </div>
                            </CardHeader>

                            <CardContent>
                                <Tabs defaultValue="overview" className="w-full">
                                    <TabsList className="flex w-full flex-wrap justify-start gap-2 rounded-2xl">
                                        <TabsTrigger value="overview" className="rounded-2xl">
                                            Tổng quan
                                        </TabsTrigger>
                                        <TabsTrigger value="documents" className="rounded-2xl">
                                            Tài liệu
                                        </TabsTrigger>
                                        <TabsTrigger value="quotes" className="rounded-2xl">
                                            Báo giá
                                        </TabsTrigger>
                                        <TabsTrigger value="approval" className="rounded-2xl">
                                            Trình ký
                                        </TabsTrigger>
                                        <TabsTrigger value="audit" className="rounded-2xl">
                                            Audit log
                                        </TabsTrigger>
                                    </TabsList>

                                    {/* OVERVIEW */}
                                    <TabsContent value="overview" className="mt-4 space-y-4">
                                        <div className="grid gap-4 md:grid-cols-2">
                                            <Card className="rounded-3xl">
                                                <CardHeader>
                                                    <CardTitle className="text-base">Luồng xử lý (demo)</CardTitle>
                                                    <CardDescription>Hiển thị các bước chính theo nhánh quy trình.</CardDescription>
                                                </CardHeader>
                                                <CardContent className="space-y-2">
                                                    {selected.branch === "DIRECT_PURCHASE" && (
                                                        <div className="space-y-2">
                                                            <StepPill
                                                                active
                                                                title="1) Lập đơn đặt hàng / HĐNT"
                                                                subtitle="Sinh PO/HĐNT từ template, gắn NCC, điều khoản"
                                                                right={<ChevronRight className="h-4 w-4" />}
                                                            />
                                                            <StepPill
                                                                title="2) Hoàn thiện hồ sơ"
                                                                subtitle="Đính kèm tài liệu bắt buộc, lưu DMS"
                                                                right={<FolderOpen className="h-4 w-4" />}
                                                            />
                                                            <StepPill
                                                                title="3) Trình ký VOffice"
                                                                subtitle="Gửi bộ hồ sơ (PO/HĐNT + tờ trình nếu có)"
                                                                right={<Send className="h-4 w-4" />}
                                                            />
                                                            <StepPill
                                                                title="4) Kết thúc Module 02"
                                                                subtitle="Đã duyệt → chuyển module tiếp theo (tuỳ cấu hình)"
                                                                right={<CheckCircle2 className="h-4 w-4" />}
                                                            />
                                                        </div>
                                                    )}

                                                    {selected.branch === "QUOTATION" && (
                                                        <div className="space-y-2">
                                                            <StepPill
                                                                active
                                                                title="1) Gửi email lấy báo giá"
                                                                subtitle="Chọn NCC, gửi email + hạn phản hồi"
                                                                right={<Mail className="h-4 w-4" />}
                                                            />
                                                            <StepPill
                                                                title="2) Nhận/Upload báo giá"
                                                                subtitle="Upload file báo giá, hệ thống quản lý version"
                                                                right={<Upload className="h-4 w-4" />}
                                                            />
                                                            <StepPill
                                                                title="3) Sinh biên bản mở báo giá"
                                                                subtitle="Tổng hợp báo giá, sinh BBMBG từ template"
                                                                right={<FileText className="h-4 w-4" />}
                                                            />
                                                            <StepPill
                                                                title="4) Sinh tờ trình lựa chọn NCC"
                                                                subtitle="So sánh giá, điều kiện, đề xuất nhà cung cấp"
                                                                right={<FileText className="h-4 w-4" />}
                                                            />
                                                            <StepPill
                                                                title="5) Trình ký VOffice"
                                                                subtitle="Gửi BBMBG + TTR + báo giá lên VOffice"
                                                                right={<Send className="h-4 w-4" />}
                                                            />
                                                        </div>
                                                    )}

                                                    {selected.branch === "TENDER_PREP" && (
                                                        <div className="space-y-2">
                                                            <StepPill
                                                                active
                                                                title="1) Lập KHLCNT"
                                                                subtitle="Khởi tạo kế hoạch, gói thầu, thời gian, ngân sách"
                                                                right={<FileText className="h-4 w-4" />}
                                                            />
                                                            <StepPill
                                                                title="2) Sinh HSMT/HSYC"
                                                                subtitle="Sinh tài liệu theo template, versioning"
                                                                right={<FileText className="h-4 w-4" />}
                                                            />
                                                            <StepPill
                                                                title="3) Trình ký phê duyệt HSMT/HSYC"
                                                                subtitle="VOffice duyệt → mới được phát hành"
                                                                right={<Send className="h-4 w-4" />}
                                                            />
                                                            <StepPill
                                                                title="4) Chuyển Module 03"
                                                                subtitle="Sau duyệt, phát hành hồ sơ & mở thầu (Module 03)"
                                                                right={<ChevronRight className="h-4 w-4" />}
                                                            />
                                                        </div>
                                                    )}
                                                </CardContent>
                                            </Card>

                                            <Card className="rounded-3xl">
                                                <CardHeader>
                                                    <CardTitle className="text-base">Checklist điều kiện</CardTitle>
                                                    <CardDescription>Rule demo để quyết định có cho “Trình ký”.</CardDescription>
                                                </CardHeader>
                                                <CardContent className="space-y-2">
                                                    <ScorePill label="Có PR/Chủ trương đầu vào" ok={true} />
                                                    <ScorePill label="Có ít nhất 1 tài liệu trong DMS" ok={hasAnyDoc} />
                                                    <ScorePill label={`Đủ báo giá hợp lệ (received ≥ 2) – chỉ áp dụng Chào giá`} ok={ruleQuotesOk} />
                                                    <div className="mt-3 rounded-2xl border p-3">
                                                        <div className="text-sm font-semibold">Bắt buộc theo nhánh</div>
                                                        <div className="mt-2 grid gap-2">
                                                            {checklist.map((i) => (
                                                                <div key={i.key} className="flex items-start gap-2 text-sm">
                                                                    <CheckCircle2 className="mt-0.5 h-4 w-4" />
                                                                    <div className="text-muted-foreground">{i.text}</div>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                </CardContent>
                                            </Card>
                                        </div>
                                    </TabsContent>

                                    {/* DOCUMENTS */}
                                    <TabsContent value="documents" className="mt-4 space-y-4">
                                        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                                            <div className="text-sm text-muted-foreground">Quản lý tài liệu (template, upload, versioning) – demo.</div>

                                            <div className="flex flex-wrap items-center gap-2">
                                                <Dialog>
                                                    <DialogTrigger asChild>
                                                        <Button variant="secondary" className="rounded-2xl">
                                                            <FileText className="mr-2 h-4 w-4" /> Sinh từ template
                                                        </Button>
                                                    </DialogTrigger>
                                                    <DialogContent className="sm:max-w-[640px]">
                                                        <DialogHeader>
                                                            <DialogTitle>Sinh tài liệu từ template</DialogTitle>
                                                            <DialogDescription>Demo: chọn loại tài liệu và tạo bản nháp v0.1.</DialogDescription>
                                                        </DialogHeader>
                                                        <GenDocForm
                                                            onCreate={(doc) => addDoc(doc)}
                                                            defaultType={
                                                                selected.branch === "TENDER_PREP"
                                                                    ? "HSYC"
                                                                    : selected.branch === "DIRECT_PURCHASE"
                                                                      ? "PO"
                                                                      : "TTR"
                                                            }
                                                            suggestedTitle={
                                                                selected.branch === "TENDER_PREP"
                                                                    ? "Hồ sơ yêu cầu"
                                                                    : selected.branch === "DIRECT_PURCHASE"
                                                                      ? "Đơn đặt hàng"
                                                                      : "Tờ trình lựa chọn NCC"
                                                            }
                                                            caseId={selected.id}
                                                        />
                                                    </DialogContent>
                                                </Dialog>

                                                <Dialog>
                                                    <DialogTrigger asChild>
                                                        <Button className="rounded-2xl">
                                                            <Upload className="mr-2 h-4 w-4" /> Upload file
                                                        </Button>
                                                    </DialogTrigger>
                                                    <DialogContent className="sm:max-w-[640px]">
                                                        <DialogHeader>
                                                            <DialogTitle>Upload tài liệu</DialogTitle>
                                                            <DialogDescription>Demo: tạo bản nháp tài liệu upload (không upload thật).</DialogDescription>
                                                        </DialogHeader>
                                                        <UploadDocForm onCreate={(doc) => addDoc(doc)} caseId={selected.id} />
                                                    </DialogContent>
                                                </Dialog>
                                            </div>
                                        </div>

                                        <div className="rounded-3xl border">
                                            <div className="grid grid-cols-12 gap-2 border-b p-3 text-xs font-medium text-muted-foreground">
                                                <div className="col-span-2">Loại</div>
                                                <div className="col-span-4">Tiêu đề</div>
                                                <div className="col-span-1">Version</div>
                                                <div className="col-span-2">Cập nhật</div>
                                                <div className="col-span-2">Người cập nhật</div>
                                                <div className="col-span-1 text-right">Trạng thái</div>
                                            </div>
                                            {selected.docs.map((d) => (
                                                <div key={d.id} className="grid grid-cols-12 gap-2 p-3 text-sm hover:bg-muted/30">
                                                    <div className="col-span-2 flex items-center gap-2">
                                                        <FileText className="h-4 w-4" />
                                                        <span className="font-medium">{docTypeLabel(d.type)}</span>
                                                    </div>
                                                    <div className="col-span-4">
                                                        <div className="font-medium line-clamp-1">{d.title}</div>
                                                        <div className="text-xs text-muted-foreground line-clamp-1">{d.storagePath}</div>
                                                    </div>
                                                    <div className="col-span-1">{d.version}</div>
                                                    <div className="col-span-2 text-xs text-muted-foreground">{d.updatedAt}</div>
                                                    <div className="col-span-2 text-xs text-muted-foreground">{d.updatedBy}</div>
                                                    <div className="col-span-1 flex justify-end">
                                                        <Badge variant={d.status === "FINAL" ? "default" : "secondary"} className="rounded-full">
                                                            {d.status}
                                                        </Badge>
                                                    </div>
                                                </div>
                                            ))}
                                            {selected.docs.length === 0 && (
                                                <div className="p-8 text-center text-sm text-muted-foreground">
                                                    Chưa có tài liệu. Hãy “Sinh từ template” hoặc “Upload file”.
                                                </div>
                                            )}
                                        </div>
                                    </TabsContent>

                                    {/* QUOTES */}
                                    <TabsContent value="quotes" className="mt-4 space-y-4">
                                        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                                            <div>
                                                <div className="text-sm font-semibold">Quản lý báo giá</div>
                                                <div className="text-sm text-muted-foreground">
                                                    Chỉ áp dụng nhánh “Chào giá”. Với nhánh khác, tab này chỉ để tham khảo.
                                                </div>
                                            </div>

                                            <div className="flex flex-wrap items-center gap-2">
                                                <Button
                                                    variant="secondary"
                                                    className="rounded-2xl"
                                                    onClick={() => {
                                                        pushAudit("Gửi email lấy báo giá", "Gửi email tới danh sách NCC");
                                                    }}
                                                >
                                                    <Mail className="mr-2 h-4 w-4" /> Gửi email
                                                </Button>
                                                <Dialog>
                                                    <DialogTrigger asChild>
                                                        <Button className="rounded-2xl">
                                                            <Plus className="mr-2 h-4 w-4" /> Thêm NCC
                                                        </Button>
                                                    </DialogTrigger>
                                                    <DialogContent className="sm:max-w-[640px]">
                                                        <DialogHeader>
                                                            <DialogTitle>Thêm nhà cung cấp</DialogTitle>
                                                            <DialogDescription>Demo: thêm NCC vào danh sách lấy báo giá.</DialogDescription>
                                                        </DialogHeader>
                                                        <AddVendorForm
                                                            onAdd={(v) => {
                                                                setCases((prev) =>
                                                                    prev.map((c) => {
                                                                        if (c.id !== selected.id) return c;
                                                                        return {
                                                                            ...c,
                                                                            quotes: [
                                                                                {
                                                                                    id: "Q" + Math.random().toString(16).slice(2),
                                                                                    vendor: v.vendor,
                                                                                    email: v.email,
                                                                                    status: "PENDING",
                                                                                    currency: "VND",
                                                                                    note: v.note,
                                                                                },
                                                                                ...c.quotes,
                                                                            ],
                                                                        };
                                                                    }),
                                                                );
                                                                pushAudit("Thêm NCC", `${v.vendor} – ${v.email}`);
                                                            }}
                                                        />
                                                    </DialogContent>
                                                </Dialog>
                                            </div>
                                        </div>

                                        <div className="grid gap-4 md:grid-cols-3">
                                            <Card className="rounded-3xl md:col-span-2">
                                                <CardHeader>
                                                    <CardTitle className="text-base">Danh sách báo giá</CardTitle>
                                                    <CardDescription>
                                                        Đã nhận: {quotesReceived} / {selected.quotes.length}
                                                    </CardDescription>
                                                </CardHeader>
                                                <CardContent className="space-y-2">
                                                    {selected.quotes.map((q) => (
                                                        <div key={q.id} className="rounded-2xl border p-3 hover:bg-muted/30">
                                                            <div className="flex items-start justify-between gap-3">
                                                                <div className="min-w-0">
                                                                    <div className="font-semibold truncate">{q.vendor}</div>
                                                                    <div className="text-xs text-muted-foreground truncate">{q.email}</div>
                                                                </div>
                                                                <Badge variant={q.status === "RECEIVED" ? "default" : "secondary"} className="rounded-full">
                                                                    {q.status}
                                                                </Badge>
                                                            </div>
                                                            <div className="mt-2 grid grid-cols-2 gap-2 text-sm">
                                                                <div>
                                                                    <div className="text-xs text-muted-foreground">Giá trị</div>
                                                                    <div className="font-medium">
                                                                        {money(q.amount)} {q.currency}
                                                                    </div>
                                                                </div>
                                                                <div>
                                                                    <div className="text-xs text-muted-foreground">Nhận lúc</div>
                                                                    <div className="font-medium">{q.receivedAt ?? "—"}</div>
                                                                </div>
                                                            </div>
                                                            {q.note && <div className="mt-2 text-xs text-muted-foreground">Ghi chú: {q.note}</div>}
                                                            <div className="mt-3 flex flex-wrap gap-2">
                                                                <Button
                                                                    size="sm"
                                                                    className="rounded-2xl"
                                                                    onClick={() => {
                                                                        // demo: tạo doc QUOTE
                                                                        addDoc({
                                                                            type: "QUOTE",
                                                                            title: `Báo giá – ${q.vendor}`,
                                                                            version: "v1.0",
                                                                            status: "FINAL",
                                                                            storagePath: `/dms/${selected.id}/QUOTE_${q.vendor.replaceAll(" ", "_")}_v1.0.pdf`,
                                                                        });
                                                                        setCases((prev) =>
                                                                            prev.map((c) => {
                                                                                if (c.id !== selected.id) return c;
                                                                                return {
                                                                                    ...c,
                                                                                    quotes: c.quotes.map((it) =>
                                                                                        it.id === q.id
                                                                                            ? {
                                                                                                  ...it,
                                                                                                  status: "RECEIVED",
                                                                                                  receivedAt:
                                                                                                      it.receivedAt ?? new Date().toLocaleString("vi-VN"),
                                                                                                  amount:
                                                                                                      it.amount ??
                                                                                                      350_000_000 + Math.floor(Math.random() * 120_000_000),
                                                                                              }
                                                                                            : it,
                                                                                    ),
                                                                                };
                                                                            }),
                                                                        );
                                                                        pushAudit("Nhận báo giá", `Đã nhận báo giá từ ${q.vendor}`);
                                                                    }}
                                                                >
                                                                    <Upload className="mr-2 h-4 w-4" /> Nhận/Upload
                                                                </Button>
                                                                <Button
                                                                    size="sm"
                                                                    variant="secondary"
                                                                    className="rounded-2xl"
                                                                    onClick={() => {
                                                                        pushAudit("Nhắc báo giá", `Nhắc ${q.vendor} phản hồi`);
                                                                    }}
                                                                >
                                                                    <Mail className="mr-2 h-4 w-4" /> Nhắc
                                                                </Button>
                                                            </div>
                                                        </div>
                                                    ))}
                                                    {selected.quotes.length === 0 && (
                                                        <div className="rounded-2xl border border-dashed p-8 text-center text-sm text-muted-foreground">
                                                            Chưa có NCC/báo giá.
                                                        </div>
                                                    )}
                                                </CardContent>
                                            </Card>

                                            <Card className="rounded-3xl">
                                                <CardHeader>
                                                    <CardTitle className="text-base">Kết quả so sánh (demo)</CardTitle>
                                                    <CardDescription>Hệ thống có thể tính “giá thấp nhất” và gợi ý.</CardDescription>
                                                </CardHeader>
                                                <CardContent className="space-y-3">
                                                    <div className="rounded-2xl border p-3">
                                                        <div className="text-xs text-muted-foreground">Rule</div>
                                                        <div className="mt-1 text-sm font-semibold">Received ≥ 2 để sinh BBMBG/TTR</div>
                                                    </div>

                                                    <div className="rounded-2xl border p-3">
                                                        <div className="text-xs text-muted-foreground">Trạng thái rule</div>
                                                        <div className="mt-1 flex items-center gap-2 text-sm font-semibold">
                                                            {ruleQuotesOk ? (
                                                                <>
                                                                    <CheckCircle2 className="h-4 w-4" /> Đạt
                                                                </>
                                                            ) : (
                                                                <>
                                                                    <XCircle className="h-4 w-4" /> Chưa đạt
                                                                </>
                                                            )}
                                                        </div>
                                                    </div>

                                                    <Button
                                                        className="w-full rounded-2xl"
                                                        disabled={!ruleQuotesOk}
                                                        onClick={() => {
                                                            addDoc({
                                                                type: "BBMBG",
                                                                title: "Biên bản mở báo giá",
                                                                version: "v1.0",
                                                                status: "DRAFT",
                                                                storagePath: `/dms/${selected.id}/BBMBG_v1.0.docx`,
                                                            });
                                                            addDoc({
                                                                type: "TTR",
                                                                title: "Tờ trình lựa chọn NCC",
                                                                version: "v1.0",
                                                                status: "DRAFT",
                                                                storagePath: `/dms/${selected.id}/TTR_v1.0.docx`,
                                                            });
                                                        }}
                                                    >
                                                        <FileText className="mr-2 h-4 w-4" /> Sinh BBMBG + TTR
                                                    </Button>

                                                    <div className="text-xs text-muted-foreground">
                                                        * Đây là demo. Thực tế sẽ dùng template + dữ liệu so sánh chi tiết.
                                                    </div>
                                                </CardContent>
                                            </Card>
                                        </div>
                                    </TabsContent>

                                    {/* APPROVAL */}
                                    <TabsContent value="approval" className="mt-4 space-y-4">
                                        <div className="grid gap-4 md:grid-cols-2">
                                            <Card className="rounded-3xl">
                                                <CardHeader>
                                                    <CardTitle className="text-base">Bộ hồ sơ trình ký</CardTitle>
                                                    <CardDescription>Chọn tài liệu đưa lên VOffice (demo).</CardDescription>
                                                </CardHeader>
                                                <CardContent className="space-y-2">
                                                    <div className="rounded-2xl border p-3">
                                                        <div className="text-sm font-semibold">Gợi ý theo nhánh</div>
                                                        <div className="mt-2 grid gap-2 text-sm text-muted-foreground">
                                                            {selected.branch === "DIRECT_PURCHASE" && (
                                                                <div className="flex items-start gap-2">
                                                                    <CheckCircle2 className="mt-0.5 h-4 w-4" />
                                                                    PO/HĐNT + Tờ trình (nếu có) + Phụ lục
                                                                </div>
                                                            )}
                                                            {selected.branch === "QUOTATION" && (
                                                                <div className="flex items-start gap-2">
                                                                    <CheckCircle2 className="mt-0.5 h-4 w-4" />
                                                                    Báo giá + BBMBG + TTR
                                                                </div>
                                                            )}
                                                            {selected.branch === "TENDER_PREP" && (
                                                                <div className="flex items-start gap-2">
                                                                    <CheckCircle2 className="mt-0.5 h-4 w-4" />
                                                                    KHLCNT + HSMT/HSYC + Phụ lục
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>

                                                    <div className="rounded-2xl border p-3">
                                                        <div className="text-sm font-semibold">Tài liệu hiện có</div>
                                                        <div className="mt-2 space-y-2">
                                                            {selected.docs.slice(0, 6).map((d) => (
                                                                <div key={d.id} className="flex items-center justify-between rounded-xl border p-2">
                                                                    <div className="min-w-0">
                                                                        <div className="text-sm font-medium truncate">
                                                                            {docTypeLabel(d.type)} • {d.title}
                                                                        </div>
                                                                        <div className="text-xs text-muted-foreground truncate">
                                                                            {d.version} • {d.status}
                                                                        </div>
                                                                    </div>
                                                                    <Badge variant="outline" className="rounded-full">
                                                                        DMS
                                                                    </Badge>
                                                                </div>
                                                            ))}
                                                            {selected.docs.length === 0 && (
                                                                <div className="text-sm text-muted-foreground">Chưa có tài liệu.</div>
                                                            )}
                                                        </div>
                                                    </div>
                                                </CardContent>
                                            </Card>

                                            <Card className="rounded-3xl">
                                                <CardHeader>
                                                    <CardTitle className="text-base">Theo dõi trạng thái VOffice</CardTitle>
                                                    <CardDescription>Demo trạng thái và hành động callback.</CardDescription>
                                                </CardHeader>
                                                <CardContent className="space-y-3">
                                                    <div className="rounded-2xl border p-3">
                                                        <div className="text-xs text-muted-foreground">Trạng thái hiện tại</div>
                                                        <div className="mt-1 flex items-center gap-2 text-sm font-semibold">
                                                            {statusMeta(selected.approvalStatus).icon}
                                                            {statusMeta(selected.approvalStatus).label}
                                                        </div>
                                                    </div>

                                                    <div className="rounded-2xl border p-3">
                                                        <div className="text-xs text-muted-foreground">Rule mở khóa</div>
                                                        <div className="mt-1 text-sm text-muted-foreground">
                                                            Khi <b>APPROVED</b>: cho phép “Phát hành” (TENDER_PREP) hoặc “Chuyển bước mua sắm tiếp theo”.
                                                        </div>
                                                    </div>

                                                    <div className="flex flex-col gap-2">
                                                        <Button className="rounded-2xl" onClick={sendVOffice}>
                                                            <Send className="mr-2 h-4 w-4" /> Trình ký VOffice
                                                        </Button>
                                                        <Button
                                                            variant="secondary"
                                                            className="rounded-2xl"
                                                            onClick={() => {
                                                                if (selected.approvalStatus !== "APPROVED") {
                                                                    pushAudit("Phát hành hồ sơ", "Chỉ minh họa – yêu cầu đã duyệt");
                                                                }
                                                            }}
                                                            disabled={selected.approvalStatus !== "APPROVED"}
                                                        >
                                                            <CheckCircle2 className="mr-2 h-4 w-4" /> Phát hành (demo)
                                                        </Button>
                                                    </div>

                                                    <div className="rounded-2xl border border-dashed p-3">
                                                        <div className="text-xs text-muted-foreground">Gợi ý kỹ thuật</div>
                                                        <div className="mt-2 space-y-2 text-sm text-muted-foreground">
                                                            <div className="flex items-start gap-2">
                                                                <CheckCircle2 className="mt-0.5 h-4 w-4" />
                                                                Outbox/Retry để đảm bảo gửi trình ký không mất.
                                                            </div>
                                                            <div className="flex items-start gap-2">
                                                                <CheckCircle2 className="mt-0.5 h-4 w-4" />
                                                                Callback VOffice cập nhật trạng thái + audit log.
                                                            </div>
                                                        </div>
                                                    </div>
                                                </CardContent>
                                            </Card>
                                        </div>
                                    </TabsContent>

                                    {/* AUDIT */}
                                    <TabsContent value="audit" className="mt-4 space-y-4">
                                        <Card className="rounded-3xl">
                                            <CardHeader>
                                                <CardTitle className="text-base">Audit log</CardTitle>
                                                <CardDescription>Ghi nhận thao tác người dùng/hệ thống/VOffice.</CardDescription>
                                            </CardHeader>
                                            <CardContent className="space-y-2">
                                                {selected.audit.map((a) => (
                                                    <div key={a.id} className="flex flex-col gap-1 rounded-2xl border p-3 hover:bg-muted/30">
                                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                                            <div className="text-sm font-semibold">{a.action}</div>
                                                            <Badge variant="outline" className="rounded-full">
                                                                {a.at}
                                                            </Badge>
                                                        </div>
                                                        <div className="text-xs text-muted-foreground">
                                                            Actor: <span className="font-medium">{a.actor}</span>
                                                        </div>
                                                        <div className="text-sm text-muted-foreground">{a.detail}</div>
                                                    </div>
                                                ))}
                                            </CardContent>
                                        </Card>
                                    </TabsContent>
                                </Tabs>
                            </CardContent>
                        </Card>
                    </div>
                </div>

                <div className="mt-6 text-xs text-muted-foreground">
                    * UI preview cho Module 02. Nếu bạn muốn bám sát SRS hơn nữa: mình sẽ map lại đúng các màn hình & action cụ thể (Tạo KHLCNT, tạo gói thầu,
                    sinh HSMT/HSYC, upload báo giá, sinh BBMBG/TTR, trình ký VOffice, callback trạng thái...).
                </div>
            </div>
        </div>
    );
}

function GenDocForm({
    onCreate,
    defaultType,
    suggestedTitle,
    caseId,
}: {
    onCreate: (doc: Omit<DocItem, "id" | "updatedAt" | "updatedBy">) => void;
    defaultType: DocType;
    suggestedTitle: string;
    caseId: string;
}) {
    const [type, setType] = useState<DocType>(defaultType);
    const [title, setTitle] = useState(suggestedTitle);
    const [version, setVersion] = useState("v0.1");

    return (
        <div className="mt-2 grid gap-3">
            <div className="grid gap-2">
                <div className="text-sm font-medium">Loại tài liệu</div>
                <Select value={type} onValueChange={(v) => setType(v as DocType)}>
                    <SelectTrigger className="rounded-2xl">
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="KHLCNT">KHLCNT</SelectItem>
                        <SelectItem value="HSMT">HSMT</SelectItem>
                        <SelectItem value="HSYC">HSYC</SelectItem>
                        <SelectItem value="TTR">Tờ trình</SelectItem>
                        <SelectItem value="BBMBG">Biên bản mở báo giá</SelectItem>
                        <SelectItem value="PO">Đơn đặt hàng</SelectItem>
                    </SelectContent>
                </Select>
            </div>

            <div className="grid gap-2">
                <div className="text-sm font-medium">Tiêu đề</div>
                <Input value={title} onChange={(e) => setTitle(e.target.value)} />
            </div>

            <div className="grid gap-2">
                <div className="text-sm font-medium">Version</div>
                <Input value={version} onChange={(e) => setVersion(e.target.value)} />
            </div>

            <div className="rounded-2xl border p-3 text-xs text-muted-foreground">
                DMS path (demo): <b>{`/dms/${caseId}/${type}_${version}.docx`}</b>
            </div>

            <DialogFooter className="gap-2">
                <Button
                    className="rounded-2xl"
                    onClick={() =>
                        onCreate({
                            type,
                            title,
                            version,
                            status: "DRAFT",
                            storagePath: `/dms/${caseId}/${type}_${version}.docx`,
                        })
                    }
                >
                    <FileText className="mr-2 h-4 w-4" /> Tạo bản nháp
                </Button>
            </DialogFooter>
        </div>
    );
}

function UploadDocForm({ onCreate, caseId }: { onCreate: (doc: Omit<DocItem, "id" | "updatedAt" | "updatedBy">) => void; caseId: string }) {
    const [type, setType] = useState<DocType>("QUOTE");
    const [title, setTitle] = useState("Báo giá");
    const [version, setVersion] = useState("v1.0");
    const [note, setNote] = useState("");

    return (
        <div className="mt-2 grid gap-3">
            <div className="grid gap-2">
                <div className="text-sm font-medium">Loại tài liệu</div>
                <Select value={type} onValueChange={(v) => setType(v as DocType)}>
                    <SelectTrigger className="rounded-2xl">
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="QUOTE">Báo giá</SelectItem>
                        <SelectItem value="BBMBG">Biên bản mở báo giá</SelectItem>
                        <SelectItem value="TTR">Tờ trình</SelectItem>
                        <SelectItem value="PO">Đơn đặt hàng</SelectItem>
                        <SelectItem value="KHLCNT">KHLCNT</SelectItem>
                        <SelectItem value="HSMT">HSMT</SelectItem>
                        <SelectItem value="HSYC">HSYC</SelectItem>
                    </SelectContent>
                </Select>
            </div>

            <div className="grid gap-2">
                <div className="text-sm font-medium">Tên file / mô tả</div>
                <Input value={title} onChange={(e) => setTitle(e.target.value)} />
            </div>

            <div className="grid gap-2">
                <div className="text-sm font-medium">Version</div>
                <Input value={version} onChange={(e) => setVersion(e.target.value)} />
            </div>

            <div className="grid gap-2">
                <div className="text-sm font-medium">Ghi chú</div>
                <Textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder="(tuỳ chọn)" />
            </div>

            <div className="rounded-2xl border p-3 text-xs text-muted-foreground">Upload demo: hệ thống sẽ lưu file lên DMS và tạo metadata.</div>

            <DialogFooter className="gap-2">
                <Button
                    className="rounded-2xl"
                    onClick={() =>
                        onCreate({
                            type,
                            title,
                            version,
                            status: "FINAL",
                            storagePath: `/dms/${caseId}/${type}_${version}.pdf`,
                        })
                    }
                >
                    <Upload className="mr-2 h-4 w-4" /> Tạo file upload (demo)
                </Button>
            </DialogFooter>

            {note ? <div className="text-xs text-muted-foreground">Ghi chú: {note}</div> : null}
        </div>
    );
}

function AddVendorForm({ onAdd }: { onAdd: (v: { vendor: string; email: string; note?: string }) => void }) {
    const [vendor, setVendor] = useState("");
    const [email, setEmail] = useState("");
    const [note, setNote] = useState("");

    return (
        <div className="mt-2 grid gap-3">
            <div className="grid gap-2">
                <div className="text-sm font-medium">Tên nhà cung cấp</div>
                <Input value={vendor} onChange={(e) => setVendor(e.target.value)} placeholder="VD: Công ty XYZ" />
            </div>
            <div className="grid gap-2">
                <div className="text-sm font-medium">Email nhận báo giá</div>
                <Input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="sales@xyz.vn" />
            </div>
            <div className="grid gap-2">
                <div className="text-sm font-medium">Ghi chú</div>
                <Textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder="(tuỳ chọn)" />
            </div>
            <DialogFooter className="gap-2">
                <Button
                    className="rounded-2xl"
                    onClick={() => {
                        if (!vendor.trim() || !email.trim()) return;
                        onAdd({ vendor: vendor.trim(), email: email.trim(), note: note.trim() || undefined });
                        setVendor("");
                        setEmail("");
                        setNote("");
                    }}
                >
                    <Plus className="mr-2 h-4 w-4" /> Thêm
                </Button>
            </DialogFooter>
            <div className="text-xs text-muted-foreground">* Demo. Thực tế sẽ lấy từ “Kho nhà cung cấp” master data.</div>
        </div>
    );
}
