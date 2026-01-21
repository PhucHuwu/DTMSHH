import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
    AlertCircle,
    BadgeCheck,
    Ban,
    Building2,
    CalendarDays,
    CheckCircle2,
    ChevronLeft,
    Clock3,
    Copy,
    FileText,
    Flag,
    Paperclip,
    Plus,
    Search,
    Send,
    Trash2,
    User,
    Wallet,
    XCircle,
} from "lucide-react";

/**
 * DTMSHH – Module 01 (PR)
 * Preview (gọn, chạy trực tiếp):
 * - PR List Page
 * - PR Create Page
 * - PR Detail Page (tabs)
 *
 * Đây là demo UI/UX. Tích hợp thật (SSO, VOffice, Notification, DMS) sẽ triển khai ở layer API.
 */

// ----------------------
// Types
// ----------------------
const PR_STATUS = {
    DRAFT: "draft",
    SUBMITTED: "submitted",
    IN_APPROVAL: "in_approval",
    APPROVED: "approved",
    REJECTED: "rejected",
    RETURNED: "returned",
    CANCELLED: "cancelled",
} as const;

type PRStatus = (typeof PR_STATUS)[keyof typeof PR_STATUS];

type PRPriority = "low" | "normal" | "high" | "urgent";

type PRItem = {
    assetCode: string;
    qty: number;
    note?: string;
};

type PRAttachment = { name: string; size: string };

type TimelineEvent = {
    at: string; // display
    by: string;
    action: string;
    note?: string;
};

type VOfficeMeta = {
    dossierId?: string;
    status?: "not_created" | "created" | "sent" | "signed" | "failed";
    lastSyncAt?: string;
};

type PR = {
    id: string;
    title: string;
    org: string;
    requester: string;
    createdAt: string; // display
    status: PRStatus;
    priority: PRPriority;
    costCenter: string;
    neededBy: string | null; // ISO
    justification: string;
    items: PRItem[];
    attachments: PRAttachment[];
    priceSnapshot: Record<string, number> | null;
    timeline?: TimelineEvent[];
    voffice?: VOfficeMeta;
};

type PRItemLine = {
    assetCode: string;
    qty: string; // input
    note: string;
};

type PRCreateForm = {
    title: string;
    org: string;
    requester: string;
    priority: PRPriority;
    costCenter: string;
    neededBy: string; // yyyy-mm-dd
    justification: string;
    items: PRItemLine[];
    attachments: PRAttachment[];
};

// ----------------------
// Mock master data
// ----------------------
const ASSET_CATALOG: Array<{ code: string; name: string; category: string; uom: string }> = [
    { code: "TS-IT-001", name: "Laptop tiêu chuẩn", category: "CNTT", uom: "Chiếc" },
    { code: "TS-IT-002", name: "Màn hình 24 inch", category: "CNTT", uom: "Chiếc" },
    { code: "TS-VP-003", name: "Ghế làm việc", category: "Văn phòng", uom: "Chiếc" },
    { code: "TS-VP-004", name: "Máy in văn phòng", category: "Văn phòng", uom: "Chiếc" },
];

// Kho giá (demo)
const PRICE_BOOK: Record<string, number> = {
    "TS-IT-001": 16_500_000,
    "TS-IT-002": 2_600_000,
    "TS-VP-003": 1_450_000,
    "TS-VP-004": 2_100_000,
};

// ----------------------
// UI meta
// ----------------------
const STATUS_META: Record<PRStatus, { label: string; icon: React.ElementType }> = {
    [PR_STATUS.DRAFT]: { label: "Nháp", icon: FileText },
    [PR_STATUS.SUBMITTED]: { label: "Đã gửi", icon: Send },
    [PR_STATUS.IN_APPROVAL]: { label: "Đang trình ký", icon: Clock3 },
    [PR_STATUS.APPROVED]: { label: "Đã duyệt", icon: CheckCircle2 },
    [PR_STATUS.REJECTED]: { label: "Từ chối", icon: XCircle },
    [PR_STATUS.RETURNED]: { label: "Yêu cầu bổ sung", icon: AlertCircle },
    [PR_STATUS.CANCELLED]: { label: "Đã hủy", icon: Ban },
};

const PRIORITY_META: Record<PRPriority, { label: string; variant: "outline" | "secondary" | "destructive" }> = {
    low: { label: "Thấp", variant: "outline" },
    normal: { label: "Bình thường", variant: "outline" },
    high: { label: "Cao", variant: "secondary" },
    urgent: { label: "Khẩn", variant: "destructive" },
};

// ----------------------
// Helpers (pure)
// ----------------------
function formatMoney(v: number) {
    const n = Number(v || 0);
    return n.toLocaleString("vi-VN") + " ₫";
}

function nowDisplay(d = new Date()) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(
        2,
        "0",
    )} ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

function toDateInputValue(iso: string | null) {
    if (!iso) return "";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "";
    const pad = (x: number) => String(x).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function toISOFromDateInput(yyyyMmDd: string): string | null {
    if (!yyyyMmDd) return null;
    const d = new Date(yyyyMmDd + "T00:00:00.000Z");
    if (Number.isNaN(d.getTime())) return null;
    return d.toISOString();
}

function sumEstimate(items: PRItem[], snapshotPrice: Record<string, number> | null) {
    return (items || []).reduce((sum, it) => {
        const unit = snapshotPrice?.[it.assetCode] ?? PRICE_BOOK[it.assetCode] ?? 0;
        return sum + unit * Number(it.qty || 0);
    }, 0);
}

function statusBadgeVariant(status: PRStatus) {
    if (status === PR_STATUS.APPROVED) return "default";
    if (status === PR_STATUS.REJECTED) return "destructive";
    if (status === PR_STATUS.IN_APPROVAL) return "secondary";
    if (status === PR_STATUS.CANCELLED) return "secondary";
    return "outline";
}

function computeRuleWarnings(pr: { title: string; items: Array<{ qty: number }> }) {
    const warnings: string[] = [];
    if (!pr.title?.trim()) warnings.push("Thiếu tiêu đề PR.");
    if (!pr.items?.length) warnings.push("PR phải có ít nhất 1 hạng mục.");
    const badQty = (pr.items || []).find((it) => Number(it.qty || 0) <= 0);
    if (badQty) warnings.push("Số lượng hạng mục phải > 0.");
    return warnings;
}

function normalizeItems(lines: PRItemLine[]): PRItem[] {
    return (lines || [])
        .map((l) => ({
            assetCode: String(l.assetCode || "").trim(),
            qty: Number(String(l.qty || "").trim() || 0),
            note: (l.note || "").trim() || undefined,
        }))
        .filter((x) => x.assetCode.length > 0);
}

type ValidationResult = {
    errors: Record<string, string>;
    canSaveDraft: boolean;
    canSubmit: boolean;
};

function validateCreateForm(form: PRCreateForm): ValidationResult {
    const errors: Record<string, string> = {};

    const titleOk = Boolean(form.title?.trim());
    if (!titleOk) errors.title = "Vui lòng nhập tiêu đề PR.";

    const items = normalizeItems(form.items);
    if (!items.length) errors.items = "Vui lòng thêm ít nhất 1 hạng mục.";
    if (items.some((x) => x.qty <= 0)) errors.itemsQty = "Số lượng phải lớn hơn 0.";

    // Draft: cho phép thiếu cost center / needed by / justification
    const canSaveDraft = true;

    // Submit: yêu cầu thêm một vài trường cơ bản
    const submitErrors: Record<string, string> = {};
    if (!titleOk) submitErrors.title = errors.title;
    if (!items.length) submitErrors.items = errors.items;
    if (items.some((x) => x.qty <= 0)) submitErrors.itemsQty = errors.itemsQty;
    if (!form.costCenter?.trim()) submitErrors.costCenter = "Vui lòng nhập Cost Center trước khi gửi trình.";
    if (!form.neededBy?.trim()) submitErrors.neededBy = "Vui lòng chọn Ngày cần trước khi gửi trình.";

    const canSubmit = Object.keys(submitErrors).length === 0;

    return {
        errors,
        canSaveDraft,
        canSubmit,
    };
}

function generatePRId(now: Date) {
    const yyyy = now.getFullYear();
    const rnd = Math.floor(10000 + Math.random() * 90000);
    return `PR-${yyyy}-${rnd}`;
}

function buildPRFromCreateForm(args: { form: PRCreateForm; status: PRStatus; now: Date; id?: string; priceSnapshot?: Record<string, number> | null }): PR {
    const { form, status, now } = args;
    const id = args.id || generatePRId(now);

    const items = normalizeItems(form.items);

    return {
        id,
        title: form.title.trim(),
        org: form.org.trim(),
        requester: form.requester.trim(),
        createdAt: nowDisplay(now),
        status,
        priority: form.priority,
        costCenter: form.costCenter.trim(),
        neededBy: toISOFromDateInput(form.neededBy),
        justification: form.justification || "",
        items,
        attachments: form.attachments || [],
        priceSnapshot: args.priceSnapshot ?? null,
        timeline: [
            {
                at: nowDisplay(now),
                by: form.requester.trim() || "(unknown)",
                action: status === PR_STATUS.DRAFT ? "Tạo PR (nháp)" : "Tạo PR và gửi trình",
            },
        ],
        voffice: {
            status: "not_created",
        },
    };
}

function updatePR(pr: PR, patch: Partial<PR>, event?: Omit<TimelineEvent, "at">) {
    const next: PR = { ...pr, ...patch };
    if (event) {
        const t: TimelineEvent = { at: nowDisplay(new Date()), ...event };
        next.timeline = [t, ...(next.timeline || [])];
    }
    return next;
}

function approvalPolicyHint(total: number) {
    // Demo ngưỡng phê duyệt (placeholder)
    if (total >= 200_000_000) return "Ngưỡng ≥ 200M: cần phê duyệt Ban TGĐ/CFO.";
    if (total >= 50_000_000) return "Ngưỡng ≥ 50M: cần phê duyệt Khối Tài chính/Đầu tư.";
    return "Ngưỡng < 50M: phê duyệt cấp quản lý đơn vị.";
}

function canSubmitFromDetail(pr: PR) {
    if (pr.status !== PR_STATUS.DRAFT && pr.status !== PR_STATUS.RETURNED) return false;
    if (!pr.title?.trim()) return false;
    if (!pr.items?.length) return false;
    if (pr.items.some((it) => it.qty <= 0)) return false;
    if (!pr.costCenter?.trim()) return false;
    if (!pr.neededBy) return false;
    return true;
}

function allowedActions(pr: PR) {
    return {
        canEdit: pr.status === PR_STATUS.DRAFT || pr.status === PR_STATUS.RETURNED,
        canSubmit: canSubmitFromDetail(pr),
        canRecall: pr.status === PR_STATUS.SUBMITTED || pr.status === PR_STATUS.IN_APPROVAL,
        canCancel: pr.status === PR_STATUS.DRAFT || pr.status === PR_STATUS.SUBMITTED || pr.status === PR_STATUS.RETURNED,
        canClone: true,
    };
}

// ----------------------
// Seed data
// ----------------------
function seedPRs(): PR[] {
    return [
        {
            id: "PR-2025-00012",
            title: "Mua laptop phục vụ nhân sự mới",
            org: "CN Hà Nội",
            requester: "Nguyễn Văn A",
            createdAt: "2025-12-20 09:10",
            status: PR_STATUS.IN_APPROVAL,
            priority: "high",
            costCenter: "CC-OP-HN-001",
            neededBy: "2026-01-10T00:00:00.000Z",
            justification: "Bổ sung thiết bị cho nhân sự mới.",
            items: [{ assetCode: "TS-IT-001", qty: 3 }],
            attachments: [
                { name: "To_trinh_chu_truong.pdf", size: "420KB" },
                { name: "Bang_gia_tham_khao.xlsx", size: "88KB" },
            ],
            priceSnapshot: { "TS-IT-001": 16_500_000 },
            timeline: [
                { at: "2025-12-20 09:10", by: "Nguyễn Văn A", action: "Tạo PR và gửi trình" },
                { at: "2025-12-20 09:30", by: "Hệ thống", action: "Tạo hồ sơ VOffice", note: "Dossier: VO-8812" },
                { at: "2025-12-20 10:00", by: "VOffice", action: "Đã gửi trình ký" },
            ],
            voffice: { status: "sent", dossierId: "VO-8812", lastSyncAt: "2025-12-20 10:00" },
        },
        {
            id: "PR-2025-00008",
            title: "Mua 10 màn hình 24 inch",
            org: "Khối CNTT",
            requester: "Trần Thị B",
            createdAt: "2025-12-12 15:40",
            status: PR_STATUS.RETURNED,
            priority: "normal",
            costCenter: "CC-IT-002",
            neededBy: "2026-01-05T00:00:00.000Z",
            justification: "Chuẩn hóa thiết bị cho đội hỗ trợ.",
            items: [{ assetCode: "TS-IT-002", qty: 10, note: "Ưu tiên panel IPS" }],
            attachments: [{ name: "Bien_ban_kiem_ke.pdf", size: "260KB" }],
            priceSnapshot: null,
            timeline: [
                { at: "2025-12-12 15:40", by: "Trần Thị B", action: "Tạo PR và gửi trình" },
                { at: "2025-12-12 16:10", by: "Quản lý đơn vị", action: "Yêu cầu bổ sung", note: "Thiếu báo giá 3 NCC" },
            ],
            voffice: { status: "created", dossierId: "VO-8771", lastSyncAt: "2025-12-12 16:10" },
        },
        {
            id: "PR-2025-00003",
            title: "Mua ghế làm việc cho phòng giao dịch",
            org: "PGD Láng Hạ",
            requester: "Lê Văn C",
            createdAt: "2025-12-03 11:05",
            status: PR_STATUS.APPROVED,
            priority: "low",
            costCenter: "CC-PGD-LH-003",
            neededBy: "2026-01-02T00:00:00.000Z",
            justification: "Thay thế ghế cũ xuống cấp.",
            items: [{ assetCode: "TS-VP-003", qty: 12 }],
            attachments: [{ name: "To_trinh_chu_truong.pdf", size: "310KB" }],
            priceSnapshot: { "TS-VP-003": 1_450_000 },
            timeline: [
                { at: "2025-12-03 11:05", by: "Lê Văn C", action: "Tạo PR và gửi trình" },
                { at: "2025-12-03 12:00", by: "VOffice", action: "Hoàn tất ký" },
                { at: "2025-12-03 12:05", by: "Hệ thống", action: "Cập nhật trạng thái Đã duyệt" },
            ],
            voffice: { status: "signed", dossierId: "VO-8603", lastSyncAt: "2025-12-03 12:05" },
        },
    ];
}

// ----------------------
// Small UI bits
// ----------------------
function StatusBadge({ status }: { status: PRStatus }) {
    const meta = STATUS_META[status] || STATUS_META[PR_STATUS.DRAFT];
    const Icon = meta.icon;
    return (
        <Badge variant={statusBadgeVariant(status) as any} className="gap-1 rounded-full">
            <Icon className="h-3.5 w-3.5" /> {meta.label}
        </Badge>
    );
}

function PriorityBadge({ priority }: { priority: PRPriority }) {
    const meta = PRIORITY_META[priority] || PRIORITY_META.normal;
    return (
        <Badge variant={meta.variant as any} className="rounded-full">
            <Flag className="mr-1 h-3.5 w-3.5" /> {meta.label}
        </Badge>
    );
}

function InfoRow({ label, value }: { label: string; value: React.ReactNode }) {
    return (
        <div className="rounded-2xl border bg-white p-3">
            <div className="text-xs text-neutral-600">{label}</div>
            <div className="mt-1 text-sm font-medium text-neutral-900">{value}</div>
        </div>
    );
}

function TextArea({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder?: string }) {
    return (
        <textarea
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            className="min-h-[96px] w-full rounded-2xl border bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-neutral-900/10"
        />
    );
}

function Field({ label, required, error, children }: { label: string; required?: boolean; error?: string; children: React.ReactNode }) {
    return (
        <div>
            <div className="mb-1 text-xs text-neutral-600">
                {label} {required ? <span className="text-red-600">*</span> : null}
            </div>
            {children}
            {error ? <div className="mt-1 text-xs text-red-600">{error}</div> : null}
        </div>
    );
}

function Stepper({ status }: { status: PRStatus }) {
    const steps: Array<{ key: PRStatus; label: string }> = [
        { key: PR_STATUS.DRAFT, label: "Nháp" },
        { key: PR_STATUS.SUBMITTED, label: "Đã gửi" },
        { key: PR_STATUS.IN_APPROVAL, label: "Trình ký" },
        { key: PR_STATUS.APPROVED, label: "Đã duyệt" },
    ];

    const idx = steps.findIndex((s) => s.key === status);
    const currentIndex = idx >= 0 ? idx : status === PR_STATUS.RETURNED ? 1 : status === PR_STATUS.REJECTED ? 2 : status === PR_STATUS.CANCELLED ? 1 : 0;

    return (
        <div className="grid grid-cols-4 gap-2">
            {steps.map((s, i) => {
                const done = i < currentIndex;
                const active = i === currentIndex;
                return (
                    <div key={s.key} className={"rounded-2xl border bg-white p-3 " + (active ? "ring-2 ring-neutral-900/10" : "")}>
                        <div className="text-xs text-neutral-600">Bước {i + 1}</div>
                        <div className="mt-1 flex items-center justify-between">
                            <div className="text-sm font-semibold">{s.label}</div>
                            <div className={"text-xs " + (done ? "text-green-700" : active ? "text-neutral-900" : "text-neutral-400")}>
                                {done ? "Hoàn tất" : active ? "Hiện tại" : "Chưa"}
                            </div>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}

// ----------------------
// App preview (mini-router)
// ----------------------
export default function Module01_PR_PreviewApp() {
    const ssoUser = {
        id: "u-001",
        name: "Nguyễn Văn A",
        org: "CN Hà Nội",
        role: "Người đề xuất",
    };

    const [view, setView] = useState<"list" | "create" | "detail">("list");
    const [afterCreateNav, setAfterCreateNav] = useState<"detail" | "list">("detail");

    const [prs, setPrs] = useState<PR[]>(() => seedPRs());
    const [selectedId, setSelectedId] = useState<string | null>(null);

    useEffect(() => {
        if (!selectedId && prs.length) setSelectedId(prs[0].id);
    }, [prs, selectedId]);

    const selected = useMemo(() => prs.find((p) => p.id === selectedId) || null, [prs, selectedId]);

    const openDetail = (id: string) => {
        setSelectedId(id);
        setView("detail");
    };

    const upsertPR = (id: string, updater: (old: PR) => PR) => {
        setPrs((prev) => prev.map((p) => (p.id === id ? updater(p) : p)));
    };

    const handleSaveDraft = (form: PRCreateForm) => {
        const now = new Date();
        const newPR = buildPRFromCreateForm({ form, status: PR_STATUS.DRAFT, now });
        setPrs((prev) => [newPR, ...prev]);
        setSelectedId(newPR.id);
        setView(afterCreateNav === "detail" ? "detail" : "list");
    };

    const handleSubmit = (form: PRCreateForm) => {
        const now = new Date();
        // Demo: tạo và chuyển thẳng sang "Đã gửi"
        const newPR = buildPRFromCreateForm({ form, status: PR_STATUS.SUBMITTED, now });
        setPrs((prev) => [newPR, ...prev]);
        setSelectedId(newPR.id);
        setView(afterCreateNav === "detail" ? "detail" : "list");
    };

    return (
        <div className="min-h-screen w-full bg-neutral-50">
            <div className="mx-auto max-w-7xl px-4 py-6">
                {/* Global header */}
                <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                    <div className="space-y-1">
                        <div className="flex items-center gap-2">
                            <BadgeCheck className="h-5 w-5" />
                            <h1 className="text-xl font-semibold">Module 01 – PR (Preview)</h1>
                        </div>
                        <p className="text-sm text-neutral-600">Demo UI: Danh sách • Tạo PR • Chi tiết PR.</p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <Card className="rounded-2xl">
                            <CardContent className="p-3">
                                <div className="flex items-center gap-3">
                                    <div className="h-10 w-10 rounded-2xl bg-neutral-100 flex items-center justify-center">
                                        <User className="h-5 w-5" />
                                    </div>
                                    <div className="leading-tight">
                                        <div className="text-sm font-medium">{ssoUser.name}</div>
                                        <div className="text-xs text-neutral-600 flex items-center gap-1">
                                            <Building2 className="h-3.5 w-3.5" /> {ssoUser.org} • {ssoUser.role}
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="rounded-2xl">
                            <CardContent className="p-3">
                                <div className="text-xs text-neutral-600">Sau khi tạo</div>
                                <Select value={afterCreateNav} onValueChange={(v) => setAfterCreateNav(v as any)}>
                                    <SelectTrigger className="mt-1 h-9 w-[220px] rounded-2xl">
                                        <SelectValue placeholder="Chọn hành vi" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="detail">Mở Chi tiết PR</SelectItem>
                                        <SelectItem value="list">Về Danh sách</SelectItem>
                                    </SelectContent>
                                </Select>
                            </CardContent>
                        </Card>
                    </div>
                </div>

                {view === "list" ? (
                    <PRListPage
                        prs={prs}
                        selectedId={selectedId}
                        onSelect={(id) => setSelectedId(id)}
                        onOpenDetail={openDetail}
                        onCreate={() => setView("create")}
                    />
                ) : view === "create" ? (
                    <PRCreatePage ssoUser={ssoUser} onBack={() => setView("list")} onSaveDraft={handleSaveDraft} onSubmit={handleSubmit} />
                ) : (
                    <PRDetailPage
                        pr={selected}
                        onBack={() => setView("list")}
                        onChange={(id, updater) => upsertPR(id, updater)}
                        onClone={(pr) => {
                            const now = new Date();
                            const clone: PR = {
                                ...pr,
                                id: generatePRId(now),
                                title: pr.title + " (Bản sao)",
                                status: PR_STATUS.DRAFT,
                                createdAt: nowDisplay(now),
                                timeline: [{ at: nowDisplay(now), by: ssoUser.name, action: "Nhân bản PR" }, ...(pr.timeline || [])],
                                voffice: { status: "not_created" },
                            };
                            setPrs((prev) => [clone, ...prev]);
                            setSelectedId(clone.id);
                            setView("detail");
                        }}
                    />
                )}

                <div className="mt-6 text-xs text-neutral-500">
                    Câu hỏi để chốt UX: khi click 1 PR trên danh sách, bạn muốn <span className="font-medium">điều hướng trang Chi tiết</span> (như hiện tại)
                    hay <span className="font-medium">mở Drawer/Panel</span>?
                </div>
            </div>
        </div>
    );
}

// ----------------------
// Page: PR List
// ----------------------
function PRListPage({
    prs,
    selectedId,
    onSelect,
    onOpenDetail,
    onCreate,
}: {
    prs: PR[];
    selectedId: string | null;
    onSelect: (id: string) => void;
    onOpenDetail: (id: string) => void;
    onCreate: () => void;
}) {
    const [q, setQ] = useState("");
    const [statusFilter, setStatusFilter] = useState<string>("all");

    const filtered = useMemo(() => {
        const qq = q.trim().toLowerCase();
        return prs
            .filter((p) => (statusFilter === "all" ? true : p.status === statusFilter))
            .filter((p) => {
                if (!qq) return true;
                return (
                    p.id.toLowerCase().includes(qq) ||
                    p.title.toLowerCase().includes(qq) ||
                    p.org.toLowerCase().includes(qq) ||
                    p.requester.toLowerCase().includes(qq)
                );
            })
            .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
    }, [prs, q, statusFilter]);

    const selected = useMemo(() => {
        return filtered.find((p) => p.id === selectedId) || prs.find((p) => p.id === selectedId) || null;
    }, [filtered, prs, selectedId]);

    return (
        <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-12">
            <Card className="lg:col-span-8 rounded-2xl">
                <CardHeader className="flex-row items-start justify-between space-y-0">
                    <div>
                        <CardTitle className="text-base">Danh sách PR</CardTitle>
                        <CardDescription>Tìm kiếm và lọc trạng thái.</CardDescription>
                    </div>
                    <Button className="rounded-2xl" onClick={onCreate}>
                        <Plus className="mr-2 h-4 w-4" /> Tạo PR
                    </Button>
                </CardHeader>
                <CardContent className="space-y-3">
                    <div className="flex flex-col gap-2 md:flex-row md:items-center">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-2.5 h-4 w-4 text-neutral-500" />
                            <Input
                                value={q}
                                onChange={(e) => setQ(e.target.value)}
                                placeholder="Tìm theo mã PR / tiêu đề / đơn vị / người đề xuất"
                                className="pl-9 rounded-2xl"
                            />
                        </div>
                        <Select value={statusFilter} onValueChange={setStatusFilter}>
                            <SelectTrigger className="w-full md:w-[220px] rounded-2xl">
                                <SelectValue placeholder="Trạng thái" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">Tất cả</SelectItem>
                                {Object.values(PR_STATUS).map((s) => (
                                    <SelectItem key={s} value={s}>
                                        {STATUS_META[s].label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="grid grid-cols-1 gap-2">
                        {filtered.length === 0 ? (
                            <div className="rounded-2xl border bg-white p-4 text-sm text-neutral-600">Không có PR phù hợp bộ lọc.</div>
                        ) : (
                            filtered.map((p) => {
                                const total = sumEstimate(p.items, p.priceSnapshot);
                                const isActive = p.id === selectedId;
                                return (
                                    <motion.div key={p.id} className="rounded-2xl border bg-white p-3">
                                        <button
                                            onClick={() => onSelect(p.id)}
                                            className={"w-full text-left rounded-2xl transition hover:opacity-90 focus:outline-none " + (isActive ? "" : "")}
                                        >
                                            <div className="flex items-start justify-between gap-2">
                                                <div className="space-y-1">
                                                    <div className="text-sm font-semibold">{p.title}</div>
                                                    <div className="text-xs text-neutral-600">
                                                        {p.id} • {p.org} • {p.createdAt}
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <PriorityBadge priority={p.priority} />
                                                    <StatusBadge status={p.status} />
                                                </div>
                                            </div>

                                            <div className="mt-2 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between text-xs text-neutral-600">
                                                <div className="flex items-center gap-1">
                                                    <Wallet className="h-3.5 w-3.5" /> Ước tính:{" "}
                                                    <span className="font-medium text-neutral-900">{formatMoney(total)}</span>
                                                </div>
                                                <div className="flex items-center gap-3">
                                                    <div className="flex items-center gap-1">
                                                        <CalendarDays className="h-3.5 w-3.5" /> Cần:{" "}
                                                        <span className="font-medium text-neutral-900">
                                                            {p.neededBy ? toDateInputValue(p.neededBy) : "(chưa có)"}
                                                        </span>
                                                    </div>
                                                    <div className="flex items-center gap-1">
                                                        <Paperclip className="h-3.5 w-3.5" /> {p.attachments?.length || 0}
                                                    </div>
                                                </div>
                                            </div>
                                        </button>

                                        <div className="mt-2 flex items-center justify-end">
                                            <Button variant="outline" className="rounded-2xl" onClick={() => onOpenDetail(p.id)}>
                                                Mở chi tiết
                                            </Button>
                                        </div>
                                    </motion.div>
                                );
                            })
                        )}
                    </div>
                </CardContent>
            </Card>

            <Card className="lg:col-span-4 rounded-2xl">
                <CardHeader>
                    <CardTitle className="text-base">Xem nhanh</CardTitle>
                    <CardDescription>Demo panel nhanh bên phải.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                    {!selected ? (
                        <div className="rounded-2xl border bg-white p-4 text-sm text-neutral-600">Chọn một PR để xem nhanh.</div>
                    ) : (
                        <>
                            <div className="space-y-1">
                                <div className="text-sm font-semibold">{selected.title}</div>
                                <div className="text-xs text-neutral-600">
                                    {selected.id} • {selected.createdAt}
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <PriorityBadge priority={selected.priority} />
                                <StatusBadge status={selected.status} />
                            </div>
                            <Separator />
                            <div className="grid grid-cols-1 gap-2">
                                <InfoRow label="Đơn vị" value={selected.org} />
                                <InfoRow label="Người đề xuất" value={selected.requester} />
                                <InfoRow label="Cost Center" value={selected.costCenter || "(chưa có)"} />
                                <InfoRow label="Ngày cần" value={selected.neededBy ? toDateInputValue(selected.neededBy) : "(chưa có)"} />
                                <InfoRow label="Ước tính" value={formatMoney(sumEstimate(selected.items, selected.priceSnapshot))} />
                                <InfoRow label="Đính kèm" value={`${selected.attachments?.length || 0} file`} />
                            </div>
                            <Separator />
                            <Button className="w-full rounded-2xl" onClick={() => onOpenDetail(selected.id)}>
                                Mở chi tiết
                            </Button>
                        </>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}

// ----------------------
// Page: PR Create
// ----------------------
function PRCreatePage({
    ssoUser,
    onBack,
    onSaveDraft,
    onSubmit,
}: {
    ssoUser: { name: string; org: string };
    onBack: () => void;
    onSaveDraft: (form: PRCreateForm) => void;
    onSubmit: (form: PRCreateForm) => void;
}) {
    const [form, setForm] = useState<PRCreateForm>(() => ({
        title: "",
        org: ssoUser.org,
        requester: ssoUser.name,
        priority: "normal",
        costCenter: "",
        neededBy: "",
        justification: "",
        items: [{ assetCode: "", qty: "1", note: "" }],
        attachments: [],
    }));

    const validation = useMemo(() => validateCreateForm(form), [form]);
    const normalizedItems = useMemo(() => normalizeItems(form.items), [form.items]);
    const estimate = useMemo(() => sumEstimate(normalizedItems, null), [normalizedItems]);
    const ruleWarnings = useMemo(() => computeRuleWarnings({ title: form.title, items: normalizedItems }), [form.title, normalizedItems]);

    const setField = <K extends keyof PRCreateForm>(key: K, value: PRCreateForm[K]) => {
        setForm((prev) => ({ ...prev, [key]: value }));
    };

    const updateItem = (idx: number, patch: Partial<PRItemLine>) => {
        setForm((prev) => ({
            ...prev,
            items: prev.items.map((it, i) => (i === idx ? { ...it, ...patch } : it)),
        }));
    };

    const addItem = () => {
        setForm((prev) => ({
            ...prev,
            items: [...prev.items, { assetCode: "", qty: "1", note: "" }],
        }));
    };

    const removeItem = (idx: number) => {
        setForm((prev) => ({
            ...prev,
            items: prev.items.filter((_, i) => i !== idx),
        }));
    };

    const addMockAttachment = () => {
        const next = {
            name: `Tai_lieu_${form.attachments.length + 1}.pdf`,
            size: `${120 + Math.floor(Math.random() * 500)}KB`,
        };
        setForm((prev) => ({ ...prev, attachments: [...prev.attachments, next] }));
    };

    const removeAttachment = (idx: number) => {
        setForm((prev) => ({ ...prev, attachments: prev.attachments.filter((_, i) => i !== idx) }));
    };

    return (
        <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-12">
            <Card className="lg:col-span-8 rounded-2xl">
                <CardHeader className="space-y-2">
                    <div className="flex items-center justify-between">
                        <div>
                            <CardTitle className="text-base">Tạo PR</CardTitle>
                            <CardDescription>Nhập thông tin PR, hạng mục và tài liệu đính kèm.</CardDescription>
                        </div>
                        <Button variant="outline" className="rounded-2xl" onClick={onBack}>
                            <ChevronLeft className="mr-2 h-4 w-4" /> Quay lại
                        </Button>
                    </div>
                </CardHeader>
                <CardContent className="space-y-4">
                    {/* Basic info */}
                    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                        <Field label="Tiêu đề PR" required error={validation.errors.title}>
                            <Input
                                value={form.title}
                                onChange={(e) => setField("title", e.target.value)}
                                className="rounded-2xl"
                                placeholder="Ví dụ: Mua laptop phục vụ nhân sự mới"
                            />
                        </Field>

                        <Field label="Ưu tiên" required>
                            <Select value={form.priority} onValueChange={(v) => setField("priority", v as PRPriority)}>
                                <SelectTrigger className="rounded-2xl">
                                    <SelectValue placeholder="Chọn mức ưu tiên" />
                                </SelectTrigger>
                                <SelectContent>
                                    {Object.entries(PRIORITY_META).map(([k, meta]) => (
                                        <SelectItem key={k} value={k}>
                                            {meta.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </Field>

                        <Field label="Đơn vị" required>
                            <Input value={form.org} onChange={(e) => setField("org", e.target.value)} className="rounded-2xl" />
                        </Field>

                        <Field label="Người đề xuất" required>
                            <Input value={form.requester} onChange={(e) => setField("requester", e.target.value)} className="rounded-2xl" />
                        </Field>

                        <Field label="Cost Center" error={validation.canSubmit ? undefined : validation.errors.costCenter}>
                            <Input
                                value={form.costCenter}
                                onChange={(e) => setField("costCenter", e.target.value)}
                                className="rounded-2xl"
                                placeholder="Ví dụ: CC-OP-HN-001"
                            />
                        </Field>

                        <Field label="Ngày cần" error={validation.canSubmit ? undefined : validation.errors.neededBy}>
                            <Input value={form.neededBy} onChange={(e) => setField("neededBy", e.target.value)} className="rounded-2xl" type="date" />
                        </Field>
                    </div>

                    <Field label="Lý do / Thuyết minh">
                        <TextArea
                            value={form.justification}
                            onChange={(v) => setField("justification", v)}
                            placeholder="Mô tả nhu cầu mua sắm, căn cứ, lợi ích, phạm vi..."
                        />
                    </Field>

                    <Separator />

                    {/* Items */}
                    <div className="flex items-center justify-between">
                        <div>
                            <div className="text-sm font-semibold">Hạng mục</div>
                            <div className="text-xs text-neutral-600">Chọn tài sản từ Danh mục tài sản chuẩn và nhập số lượng.</div>
                        </div>
                        <Button variant="outline" className="rounded-2xl" onClick={addItem}>
                            <Plus className="mr-2 h-4 w-4" /> Thêm hạng mục
                        </Button>
                    </div>

                    {validation.errors.items || validation.errors.itemsQty ? (
                        <div className="rounded-2xl border bg-white p-3 text-sm text-red-600">{validation.errors.items || validation.errors.itemsQty}</div>
                    ) : null}

                    <div className="space-y-2">
                        {form.items.map((line, idx) => {
                            const asset = ASSET_CATALOG.find((a) => a.code === line.assetCode) || null;
                            const unitPrice = line.assetCode ? (PRICE_BOOK[line.assetCode] ?? 0) : 0;
                            const qtyNum = Number(String(line.qty || "").trim() || 0);
                            const lineTotal = unitPrice * (Number.isFinite(qtyNum) ? qtyNum : 0);

                            return (
                                <div key={idx} className="rounded-2xl border bg-white p-3">
                                    <div className="grid grid-cols-1 gap-3 md:grid-cols-12 md:items-end">
                                        <div className="md:col-span-5">
                                            <div className="text-xs text-neutral-600">Tài sản</div>
                                            <Select value={line.assetCode} onValueChange={(v) => updateItem(idx, { assetCode: v })}>
                                                <SelectTrigger className="mt-1 rounded-2xl">
                                                    <SelectValue placeholder="Chọn tài sản" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {ASSET_CATALOG.map((a) => (
                                                        <SelectItem key={a.code} value={a.code}>
                                                            {a.code} • {a.name}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                            <div className="mt-1 text-xs text-neutral-500">
                                                {asset ? `${asset.category} • ĐVT: ${asset.uom}` : "Chọn tài sản từ danh mục"}
                                            </div>
                                        </div>

                                        <div className="md:col-span-2">
                                            <div className="text-xs text-neutral-600">Số lượng</div>
                                            <Input
                                                value={line.qty}
                                                onChange={(e) => updateItem(idx, { qty: e.target.value })}
                                                className="mt-1 rounded-2xl"
                                                inputMode="numeric"
                                                placeholder="1"
                                            />
                                        </div>

                                        <div className="md:col-span-4">
                                            <div className="text-xs text-neutral-600">Ghi chú</div>
                                            <Input
                                                value={line.note}
                                                onChange={(e) => updateItem(idx, { note: e.target.value })}
                                                className="mt-1 rounded-2xl"
                                                placeholder="Ví dụ: cấu hình/đặc tính, yêu cầu giao hàng..."
                                            />
                                        </div>

                                        <div className="md:col-span-1 flex md:justify-end">
                                            <Button
                                                variant="outline"
                                                className="rounded-2xl"
                                                onClick={() => removeItem(idx)}
                                                disabled={form.items.length <= 1}
                                                title={form.items.length <= 1 ? "Cần ít nhất 1 hạng mục" : "Xóa"}
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </div>

                                    <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-600">
                                        <div className="flex items-center gap-1">
                                            <Wallet className="h-3.5 w-3.5" /> Đơn giá (kho giá demo):{" "}
                                            <span className="font-medium text-neutral-900">{line.assetCode ? formatMoney(unitPrice) : "—"}</span>
                                        </div>
                                        <div className="flex items-center gap-1">
                                            <Wallet className="h-3.5 w-3.5" /> Thành tiền:{" "}
                                            <span className="font-medium text-neutral-900">{line.assetCode ? formatMoney(lineTotal) : "—"}</span>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    <Separator />

                    {/* Attachments */}
                    <div className="flex items-center justify-between">
                        <div>
                            <div className="text-sm font-semibold">Tài liệu đính kèm</div>
                            <div className="text-xs text-neutral-600">Demo: thêm file giả lập (thực tế tích hợp DMS/File Storage).</div>
                        </div>
                        <Button variant="outline" className="rounded-2xl" onClick={addMockAttachment}>
                            <Paperclip className="mr-2 h-4 w-4" /> Thêm file
                        </Button>
                    </div>

                    {form.attachments.length === 0 ? (
                        <div className="rounded-2xl border bg-white p-4 text-sm text-neutral-600">Chưa có tài liệu đính kèm.</div>
                    ) : (
                        <div className="space-y-2">
                            {form.attachments.map((f, idx) => (
                                <div key={idx} className="rounded-2xl border bg-white p-3 flex items-center justify-between">
                                    <div className="text-sm font-medium flex items-center gap-2">
                                        <Paperclip className="h-4 w-4" />
                                        {f.name}
                                        <span className="text-xs text-neutral-500">({f.size})</span>
                                    </div>
                                    <Button variant="outline" className="rounded-2xl" onClick={() => removeAttachment(idx)}>
                                        <Trash2 className="h-4 w-4" />
                                    </Button>
                                </div>
                            ))}
                        </div>
                    )}

                    <Separator />

                    {/* Actions */}
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-end">
                        <Button variant="outline" className="rounded-2xl" onClick={onBack}>
                            Hủy
                        </Button>
                        <Button className="rounded-2xl" onClick={() => onSaveDraft(form)} disabled={!validation.canSaveDraft}>
                            Lưu nháp
                        </Button>
                        <Button
                            variant={validation.canSubmit ? "default" : "secondary"}
                            className="rounded-2xl"
                            onClick={() => {
                                if (!validation.canSubmit) {
                                    alert("Chưa đủ điều kiện để gửi trình. Hãy kiểm tra các trường bắt buộc.");
                                    return;
                                }
                                onSubmit(form);
                            }}
                            disabled={!validation.canSubmit}
                            title={!validation.canSubmit ? "Cần Cost Center + Ngày cần + ít nhất 1 hạng mục hợp lệ" : ""}
                        >
                            <Send className="mr-2 h-4 w-4" /> Gửi trình
                        </Button>
                    </div>
                </CardContent>
            </Card>

            {/* Right panel */}
            <Card className="lg:col-span-4 rounded-2xl">
                <CardHeader>
                    <CardTitle className="text-base">Tóm tắt</CardTitle>
                    <CardDescription>Kiểm tra nhanh trước khi lưu/gửi trình.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                    <div className="flex items-center gap-2">
                        <PriorityBadge priority={form.priority} />
                        <StatusBadge status={PR_STATUS.DRAFT} />
                    </div>

                    <Separator />

                    <div className="grid grid-cols-1 gap-2">
                        <InfoRow label="Số hạng mục" value={`${normalizedItems.length} mục`} />
                        <InfoRow label="Ước tính" value={formatMoney(estimate)} />
                        <InfoRow label="Đính kèm" value={`${form.attachments.length} file`} />
                        <InfoRow label="Ngày cần" value={form.neededBy ? form.neededBy : "(chưa có)"} />
                    </div>

                    <Separator />

                    <div className="space-y-2">
                        <div className="text-sm font-semibold">Business rules (demo)</div>
                        {ruleWarnings.length === 0 ? (
                            <div className="rounded-2xl border bg-white p-3 text-sm text-neutral-600">Không có cảnh báo.</div>
                        ) : (
                            <div className="rounded-2xl border bg-white p-3 text-sm text-neutral-700">
                                <ul className="list-disc pl-5">
                                    {ruleWarnings.map((w, i) => (
                                        <li key={i}>{w}</li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </div>

                    <Separator />

                    <div className="text-xs text-neutral-500">
                        * Bản thật: hiển thị ngưỡng phê duyệt theo kho giá, kiểm tra ngân sách, mapping sang luồng VOffice.
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}

// ----------------------
// Page: PR Detail
// ----------------------
function PRDetailPage({
    pr,
    onBack,
    onChange,
    onClone,
}: {
    pr: PR | null;
    onBack: () => void;
    onChange: (id: string, updater: (old: PR) => PR) => void;
    onClone: (pr: PR) => void;
}) {
    if (!pr) {
        return (
            <div className="mt-6">
                <Card className="rounded-2xl">
                    <CardHeader>
                        <CardTitle className="text-base">Không tìm thấy PR</CardTitle>
                        <CardDescription>Vui lòng quay lại danh sách.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Button className="rounded-2xl" onClick={onBack}>
                            <ChevronLeft className="mr-2 h-4 w-4" /> Quay lại
                        </Button>
                    </CardContent>
                </Card>
            </div>
        );
    }

    const total = sumEstimate(pr.items, pr.priceSnapshot);
    const actions = allowedActions(pr);

    const setStatus = (next: PRStatus, by = "Hệ thống", note?: string) => {
        onChange(pr.id, (old) => updatePR(old, { status: next }, { by, action: `Chuyển trạng thái: ${STATUS_META[next].label}`, note }));
    };

    const addAttachment = () => {
        const next = { name: `Tai_lieu_${(pr.attachments?.length || 0) + 1}.pdf`, size: `${120 + Math.floor(Math.random() * 500)}KB` };
        onChange(pr.id, (old) =>
            updatePR(old, { attachments: [...(old.attachments || []), next] }, { by: old.requester, action: "Đính kèm tài liệu", note: next.name }),
        );
    };

    const createVOfficeDossier = () => {
        const dossierId = `VO-${Math.floor(1000 + Math.random() * 9000)}`;
        onChange(pr.id, (old) =>
            updatePR(
                old,
                {
                    voffice: {
                        ...(old.voffice || {}),
                        dossierId,
                        status: "created",
                        lastSyncAt: nowDisplay(new Date()),
                    },
                },
                { by: "Hệ thống", action: "Tạo hồ sơ VOffice", note: `Dossier: ${dossierId}` },
            ),
        );
    };

    const sendToVOffice = () => {
        onChange(pr.id, (old) =>
            updatePR(
                old,
                {
                    status: old.status === PR_STATUS.SUBMITTED ? PR_STATUS.IN_APPROVAL : old.status,
                    voffice: { ...(old.voffice || {}), status: "sent", lastSyncAt: nowDisplay(new Date()) },
                },
                { by: "VOffice", action: "Đã gửi trình ký" },
            ),
        );
    };

    const markSigned = () => {
        onChange(pr.id, (old) =>
            updatePR(
                old,
                {
                    status: PR_STATUS.APPROVED,
                    voffice: { ...(old.voffice || {}), status: "signed", lastSyncAt: nowDisplay(new Date()) },
                },
                { by: "VOffice", action: "Hoàn tất ký" },
            ),
        );
    };

    return (
        <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-12">
            <Card className="lg:col-span-8 rounded-2xl">
                <CardHeader className="space-y-2">
                    <div className="flex items-start justify-between gap-3">
                        <div>
                            <div className="flex items-center gap-2">
                                <CardTitle className="text-base">Chi tiết PR</CardTitle>
                                <span className="text-xs text-neutral-500">{pr.id}</span>
                            </div>
                            <CardDescription>{pr.title}</CardDescription>
                        </div>
                        <div className="flex items-center gap-2">
                            <Button variant="outline" className="rounded-2xl" onClick={onBack}>
                                <ChevronLeft className="mr-2 h-4 w-4" /> Danh sách
                            </Button>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <PriorityBadge priority={pr.priority} />
                        <StatusBadge status={pr.status} />
                        <Badge variant="outline" className="rounded-full">
                            Ước tính: {formatMoney(total)}
                        </Badge>
                    </div>

                    <Stepper status={pr.status} />

                    <div className="flex flex-wrap gap-2">
                        <Button
                            className="rounded-2xl"
                            onClick={() => {
                                if (!actions.canSubmit) {
                                    alert("Chưa đủ điều kiện để gửi trình (cần: tiêu đề, cost center, ngày cần, hạng mục hợp lệ).");
                                    return;
                                }
                                setStatus(PR_STATUS.SUBMITTED, pr.requester);
                            }}
                            disabled={!actions.canSubmit}
                        >
                            <Send className="mr-2 h-4 w-4" /> Gửi trình
                        </Button>

                        <Button
                            variant="outline"
                            className="rounded-2xl"
                            onClick={() => setStatus(PR_STATUS.DRAFT, pr.requester, "Thu hồi")}
                            disabled={!actions.canRecall}
                        >
                            Thu hồi
                        </Button>

                        <Button
                            variant="outline"
                            className="rounded-2xl"
                            onClick={() => setStatus(PR_STATUS.CANCELLED, pr.requester)}
                            disabled={!actions.canCancel}
                        >
                            <Ban className="mr-2 h-4 w-4" /> Hủy PR
                        </Button>

                        <Button variant="outline" className="rounded-2xl" onClick={() => onClone(pr)}>
                            <Copy className="mr-2 h-4 w-4" /> Nhân bản
                        </Button>
                    </div>
                </CardHeader>

                <CardContent>
                    <Tabs defaultValue="content">
                        <TabsList className="rounded-2xl">
                            <TabsTrigger value="content">Nội dung</TabsTrigger>
                            <TabsTrigger value="items">Hạng mục</TabsTrigger>
                            <TabsTrigger value="rules">Business rules</TabsTrigger>
                            <TabsTrigger value="files">Tài liệu</TabsTrigger>
                            <TabsTrigger value="approval">Phê duyệt</TabsTrigger>
                            <TabsTrigger value="voffice">VOffice</TabsTrigger>
                            <TabsTrigger value="timeline">Timeline</TabsTrigger>
                        </TabsList>

                        <TabsContent value="content" className="mt-3">
                            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                                <InfoRow label="Đơn vị" value={pr.org} />
                                <InfoRow label="Người đề xuất" value={pr.requester} />
                                <InfoRow label="Cost Center" value={pr.costCenter || "(chưa có)"} />
                                <InfoRow label="Ngày cần" value={pr.neededBy ? toDateInputValue(pr.neededBy) : "(chưa có)"} />
                            </div>
                            <div className="mt-3">
                                <div className="text-sm font-semibold">Thuyết minh</div>
                                <div className="mt-1 rounded-2xl border bg-white p-3 text-sm text-neutral-700">
                                    {pr.justification?.trim() ? pr.justification : "(Chưa có thuyết minh)"}
                                </div>
                            </div>
                        </TabsContent>

                        <TabsContent value="items" className="mt-3">
                            <div className="rounded-2xl border bg-white p-3">
                                <div className="text-sm font-semibold">Danh sách hạng mục</div>
                                <div className="mt-2 space-y-2">
                                    {pr.items.map((it, idx) => {
                                        const asset = ASSET_CATALOG.find((a) => a.code === it.assetCode);
                                        const unit = pr.priceSnapshot?.[it.assetCode] ?? PRICE_BOOK[it.assetCode] ?? 0;
                                        return (
                                            <div key={idx} className="rounded-2xl border bg-neutral-50 p-3">
                                                <div className="flex flex-wrap items-start justify-between gap-2">
                                                    <div>
                                                        <div className="text-sm font-medium">
                                                            {it.assetCode} • {asset?.name || "(không có trong catalog)"}
                                                        </div>
                                                        <div className="text-xs text-neutral-600">
                                                            Số lượng: {it.qty} • ĐVT: {asset?.uom || "—"}
                                                        </div>
                                                        {it.note ? <div className="mt-1 text-xs text-neutral-600">Ghi chú: {it.note}</div> : null}
                                                    </div>
                                                    <div className="text-right text-xs text-neutral-600">
                                                        <div>
                                                            Đơn giá: <span className="font-medium text-neutral-900">{formatMoney(unit)}</span>
                                                        </div>
                                                        <div>
                                                            Thành tiền: <span className="font-medium text-neutral-900">{formatMoney(unit * it.qty)}</span>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        </TabsContent>

                        <TabsContent value="rules" className="mt-3">
                            <div className="rounded-2xl border bg-white p-3">
                                <div className="text-sm font-semibold">Business rules (demo)</div>
                                <div className="mt-2 text-sm text-neutral-700">
                                    <ul className="list-disc pl-5">
                                        <li>{approvalPolicyHint(total)}</li>
                                        <li>PR ở trạng thái Nháp/Yêu cầu bổ sung mới được sửa nội dung.</li>
                                        <li>PR đã hủy không được gửi trình lại.</li>
                                    </ul>
                                </div>
                            </div>
                        </TabsContent>

                        <TabsContent value="files" className="mt-3">
                            <div className="flex items-center justify-between">
                                <div>
                                    <div className="text-sm font-semibold">Tài liệu đính kèm</div>
                                    <div className="text-xs text-neutral-600">Demo: thêm file giả lập. Thực tế tích hợp DMS/File Storage.</div>
                                </div>
                                <Button variant="outline" className="rounded-2xl" onClick={addAttachment}>
                                    <Paperclip className="mr-2 h-4 w-4" /> Thêm file
                                </Button>
                            </div>
                            <div className="mt-2 space-y-2">
                                {(pr.attachments || []).length === 0 ? (
                                    <div className="rounded-2xl border bg-white p-4 text-sm text-neutral-600">Chưa có tài liệu đính kèm.</div>
                                ) : (
                                    pr.attachments.map((f, idx) => (
                                        <div key={idx} className="rounded-2xl border bg-white p-3 flex items-center justify-between">
                                            <div className="text-sm font-medium flex items-center gap-2">
                                                <Paperclip className="h-4 w-4" />
                                                {f.name}
                                                <span className="text-xs text-neutral-500">({f.size})</span>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </TabsContent>

                        <TabsContent value="approval" className="mt-3">
                            <div className="rounded-2xl border bg-white p-3">
                                <div className="text-sm font-semibold">Phê duyệt (demo)</div>
                                <div className="mt-2 text-sm text-neutral-700">
                                    <ApprovalTable status={pr.status} total={total} />
                                </div>
                            </div>
                        </TabsContent>

                        <TabsContent value="voffice" className="mt-3">
                            <div className="rounded-2xl border bg-white p-3">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <div>
                                        <div className="text-sm font-semibold">VOffice</div>
                                        <div className="text-xs text-neutral-600">Demo trạng thái tích hợp trình ký/phê duyệt.</div>
                                    </div>
                                    <div className="flex flex-wrap gap-2">
                                        <Button variant="outline" className="rounded-2xl" onClick={createVOfficeDossier}>
                                            Tạo hồ sơ
                                        </Button>
                                        <Button variant="outline" className="rounded-2xl" onClick={sendToVOffice}>
                                            Gửi trình ký
                                        </Button>
                                        <Button variant="outline" className="rounded-2xl" onClick={markSigned}>
                                            Đánh dấu đã ký
                                        </Button>
                                    </div>
                                </div>

                                <Separator className="my-3" />

                                <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
                                    <InfoRow label="Dossier" value={pr.voffice?.dossierId || "(chưa có)"} />
                                    <InfoRow label="Trạng thái" value={pr.voffice?.status || "(unknown)"} />
                                    <InfoRow label="Sync gần nhất" value={pr.voffice?.lastSyncAt || "(chưa có)"} />
                                    <InfoRow label="Ghi chú" value="Mapping hồ sơ + callback cập nhật trạng thái." />
                                </div>
                            </div>
                        </TabsContent>

                        <TabsContent value="timeline" className="mt-3">
                            <div className="rounded-2xl border bg-white p-3">
                                <div className="text-sm font-semibold">Timeline</div>
                                <div className="mt-2 space-y-2">
                                    {(pr.timeline || []).length === 0 ? (
                                        <div className="rounded-2xl border bg-neutral-50 p-3 text-sm text-neutral-600">Chưa có sự kiện.</div>
                                    ) : (
                                        (pr.timeline || []).map((t, idx) => (
                                            <div key={idx} className="rounded-2xl border bg-neutral-50 p-3">
                                                <div className="flex flex-wrap items-center justify-between gap-2">
                                                    <div className="text-sm font-medium">{t.action}</div>
                                                    <div className="text-xs text-neutral-500">{t.at}</div>
                                                </div>
                                                <div className="mt-1 text-xs text-neutral-600">Bởi: {t.by}</div>
                                                {t.note ? <div className="mt-1 text-xs text-neutral-600">Ghi chú: {t.note}</div> : null}
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>
                        </TabsContent>
                    </Tabs>
                </CardContent>
            </Card>

            <Card className="lg:col-span-4 rounded-2xl">
                <CardHeader>
                    <CardTitle className="text-base">Tóm tắt</CardTitle>
                    <CardDescription>Thông tin nhanh + gợi ý hành động.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                    <div className="flex items-center gap-2">
                        <PriorityBadge priority={pr.priority} />
                        <StatusBadge status={pr.status} />
                    </div>

                    <Separator />

                    <div className="grid grid-cols-1 gap-2">
                        <InfoRow label="Số hạng mục" value={`${pr.items.length} mục`} />
                        <InfoRow label="Ước tính" value={formatMoney(total)} />
                        <InfoRow label="Ngày cần" value={pr.neededBy ? toDateInputValue(pr.neededBy) : "(chưa có)"} />
                        <InfoRow label="Đính kèm" value={`${pr.attachments.length} file`} />
                    </div>

                    <Separator />

                    <div className="rounded-2xl border bg-white p-3 text-sm text-neutral-700">
                        <div className="font-semibold">Gợi ý</div>
                        <div className="mt-1 text-sm">
                            {pr.status === PR_STATUS.DRAFT
                                ? "Hoàn thiện Cost Center + Ngày cần + hạng mục trước khi Gửi trình."
                                : pr.status === PR_STATUS.SUBMITTED
                                  ? "Tạo hồ sơ VOffice và gửi trình ký."
                                  : pr.status === PR_STATUS.IN_APPROVAL
                                    ? "Theo dõi trạng thái ký trên VOffice."
                                    : pr.status === PR_STATUS.APPROVED
                                      ? "Chuyển sang bước tiếp theo (Module 02/03 tuỳ SRS)."
                                      : "Kiểm tra lý do và cập nhật PR nếu cần."}
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}

function ApprovalTable({ status, total }: { status: PRStatus; total: number }) {
    const steps = [
        { name: "Quản lý đơn vị", done: status !== PR_STATUS.DRAFT },
        { name: "Khối Mua sắm", done: status === PR_STATUS.IN_APPROVAL || status === PR_STATUS.APPROVED },
        { name: total >= 50_000_000 ? "Tài chính" : "(bỏ qua)", done: status === PR_STATUS.APPROVED },
        { name: "Ký số VOffice", done: status === PR_STATUS.APPROVED },
    ];

    return (
        <div className="space-y-2">
            {steps.map((s, idx) => (
                <div key={idx} className="rounded-2xl border bg-neutral-50 p-3 flex items-center justify-between">
                    <div className="text-sm font-medium">{s.name}</div>
                    <div className={"text-xs " + (s.done ? "text-green-700" : "text-neutral-500")}>{s.done ? "Hoàn tất" : "Chưa"}</div>
                </div>
            ))}
            <div className="text-xs text-neutral-500">* Demo. Bản thật lấy từ workflow cấu hình + callback VOffice.</div>
        </div>
    );
}

// ----------------------
// Inline tests (only run in test env)
// ----------------------
function runInlineTests() {
    // Test 1: sumEstimate uses price book
    const total1 = sumEstimate([{ assetCode: "TS-IT-002", qty: 2 }], null);
    console.assert(total1 === 2 * PRICE_BOOK["TS-IT-002"], "sumEstimate should use PRICE_BOOK");

    // Test 2: sumEstimate uses snapshot when available
    const total2 = sumEstimate([{ assetCode: "TS-IT-002", qty: 2 }], { "TS-IT-002": 1 });
    console.assert(total2 === 2, "sumEstimate should prefer snapshot price");

    // Test 3: validateCreateForm requires title for submit
    const base: PRCreateForm = {
        title: "",
        org: "Org",
        requester: "User",
        priority: "normal",
        costCenter: "",
        neededBy: "",
        justification: "",
        items: [{ assetCode: "TS-IT-001", qty: "1", note: "" }],
        attachments: [],
    };
    const v1 = validateCreateForm(base);
    console.assert(Boolean(v1.errors.title), "should error missing title");
    console.assert(v1.canSubmit === false, "should not submit when missing required fields");

    // Test 4: validateCreateForm requires costCenter + neededBy for submit
    const v2 = validateCreateForm({ ...base, title: "T" });
    console.assert(v2.canSubmit === false, "should not submit when costCenter/neededBy missing");

    // Test 5: normalizeItems filters empty assetCode
    const n = normalizeItems([{ assetCode: "", qty: "1", note: "" }]);
    console.assert(n.length === 0, "normalizeItems should filter empty assetCode");

    // Test 6: buildPRFromCreateForm maps fields
    const now = new Date("2025-12-28T10:00:00.000Z");
    const pr = buildPRFromCreateForm({ form: { ...base, title: "X", costCenter: "CC", neededBy: "2026-01-01" }, status: PR_STATUS.DRAFT, now, id: "PR-TEST" });
    console.assert(pr.id === "PR-TEST", "buildPRFromCreateForm should use provided id");
    console.assert(pr.title === "X", "buildPRFromCreateForm should map title");
    console.assert(pr.status === PR_STATUS.DRAFT, "buildPRFromCreateForm should map status");

    // Test 7: canSubmitFromDetail basic gate
    const pr2: PR = { ...pr, neededBy: null };
    console.assert(canSubmitFromDetail(pr2) === false, "cannot submit when neededBy missing");
}

if (typeof process !== "undefined" && (process as any)?.env?.NODE_ENV === "test") {
    runInlineTests();
}

export const __test__ = {
    sumEstimate,
    validateCreateForm,
    normalizeItems,
    buildPRFromCreateForm,
    toISOFromDateInput,
    canSubmitFromDetail,
    approvalPolicyHint,
};
