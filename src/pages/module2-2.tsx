import React, { useMemo, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Search, Plus, CalendarClock, GitBranch, ClipboardList, ArrowUpRight } from "lucide-react";

/**
 * DTMSHH – Module 02
 * M2-01: Danh sách hồ sơ Module 02
 * (Mock UI để preview, chưa gắn router/API)
 */

type BranchType = "DIRECT_PURCHASE" | "QUOTATION" | "TENDER_PREP";

type ApprovalStatus = "DRAFT" | "IN_PROGRESS" | "SUBMITTED_VOFFICE" | "APPROVED" | "REJECTED" | "RETURNED";

type CaseItem = {
    id: string;
    prCode: string;
    title: string;
    requesterOrg: string;
    branch: BranchType;
    status: ApprovalStatus;
    createdAt: string;
    deadline: string;
    owner: string;
};

const BRANCH_LABEL: Record<BranchType, string> = {
    DIRECT_PURCHASE: "HĐNT / Đặt hàng",
    QUOTATION: "Chào giá / Lấy báo giá",
    TENDER_PREP: "Đấu thầu – Chuẩn bị HSMT/HSYC",
};

const STATUS_LABEL: Record<ApprovalStatus, string> = {
    DRAFT: "Nháp",
    IN_PROGRESS: "Đang xử lý",
    SUBMITTED_VOFFICE: "Đang trình ký",
    APPROVED: "Đã duyệt",
    REJECTED: "Không duyệt",
    RETURNED: "Trả lại",
};

function StatusBadge({ status }: { status: ApprovalStatus }) {
    const variant = status === "APPROVED" ? "default" : status === "REJECTED" ? "destructive" : "secondary";
    return (
        <Badge variant={variant as any} className="rounded-full">
            {STATUS_LABEL[status]}
        </Badge>
    );
}

function BranchBadge({ branch }: { branch: BranchType }) {
    return (
        <Badge variant="outline" className="rounded-full">
            <GitBranch className="mr-2 h-3.5 w-3.5" />
            {BRANCH_LABEL[branch]}
        </Badge>
    );
}

function nowIsoDate() {
    // YYYY-MM-DD
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
}

function daysLeft(deadline: string) {
    const today = new Date(nowIsoDate());
    const dl = new Date(deadline);
    const ms = dl.getTime() - today.getTime();
    return Math.ceil(ms / (1000 * 60 * 60 * 24));
}

const MOCK: CaseItem[] = [
    {
        id: "CS-00042",
        prCode: "PR-2025-12-181",
        title: "Mua sắm laptop cho khối Vận hành",
        requesterOrg: "Khối Vận hành",
        branch: "QUOTATION",
        status: "IN_PROGRESS",
        createdAt: "2025-12-20 09:12",
        deadline: "2026-01-10",
        owner: "Nguyễn Hùng",
    },
    {
        id: "CS-00043",
        prCode: "PR-2025-12-191",
        title: "Lập HSYC gói mua dịch vụ bảo trì UPS",
        requesterOrg: "Khối CNTT",
        branch: "TENDER_PREP",
        status: "SUBMITTED_VOFFICE",
        createdAt: "2025-12-21 11:40",
        deadline: "2026-01-05",
        owner: "Trần Minh",
    },
    {
        id: "CS-00044",
        prCode: "PR-2025-12-205",
        title: "Đặt hàng vật tư văn phòng quý I",
        requesterOrg: "Khối Hành chính",
        branch: "DIRECT_PURCHASE",
        status: "DRAFT",
        createdAt: "2025-12-23 10:05",
        deadline: "2026-01-15",
        owner: "Lê An",
    },
    {
        id: "CS-00045",
        prCode: "PR-2025-12-212",
        title: "Lấy báo giá dịch vụ in ấn tài liệu",
        requesterOrg: "Khối Nhân sự",
        branch: "QUOTATION",
        status: "RETURNED",
        createdAt: "2025-12-24 15:22",
        deadline: "2026-01-07",
        owner: "Phạm Quân",
    },
    {
        id: "CS-00046",
        prCode: "PR-2025-12-219",
        title: "Soạn HSMT gói nâng cấp đường truyền",
        requesterOrg: "Khối CNTT",
        branch: "TENDER_PREP",
        status: "APPROVED",
        createdAt: "2025-12-25 08:50",
        deadline: "2026-01-03",
        owner: "Trần Minh",
    },
];

export default function M2CasesListPage() {
    const [items, setItems] = useState<CaseItem[]>(MOCK);
    const [q, setQ] = useState("");
    const [branch, setBranch] = useState<BranchType | "ALL">("ALL");
    const [status, setStatus] = useState<ApprovalStatus | "ALL">("ALL");
    const [createOpen, setCreateOpen] = useState(false);

    // Create form (mock)
    const [newPR, setNewPR] = useState("");
    const [newTitle, setNewTitle] = useState("");
    const [newOrg, setNewOrg] = useState("");
    const [newBranch, setNewBranch] = useState<BranchType>("QUOTATION");
    const [newNote, setNewNote] = useState("");

    const filtered = useMemo(() => {
        const keyword = q.trim().toLowerCase();
        return items
            .filter((it) => (branch === "ALL" ? true : it.branch === branch))
            .filter((it) => (status === "ALL" ? true : it.status === status))
            .filter((it) => {
                if (!keyword) return true;
                return (
                    it.id.toLowerCase().includes(keyword) ||
                    it.prCode.toLowerCase().includes(keyword) ||
                    it.title.toLowerCase().includes(keyword) ||
                    it.requesterOrg.toLowerCase().includes(keyword)
                );
            })
            .sort((a, b) => a.deadline.localeCompare(b.deadline));
    }, [items, q, branch, status]);

    const stats = useMemo(() => {
        const total = filtered.length;
        const byStatus = filtered.reduce<Record<string, number>>((acc, it) => {
            acc[it.status] = (acc[it.status] ?? 0) + 1;
            return acc;
        }, {});
        return {
            total,
            approved: byStatus.APPROVED ?? 0,
            waiting: (byStatus.SUBMITTED_VOFFICE ?? 0) + (byStatus.IN_PROGRESS ?? 0),
            attention: (byStatus.RETURNED ?? 0) + (byStatus.REJECTED ?? 0),
        };
    }, [filtered]);

    function createCase() {
        const n = 47 + Math.floor(Math.random() * 30);
        const id = `CS-${String(n).padStart(5, "0")}`;
        const item: CaseItem = {
            id,
            prCode: newPR || `PR-2026-01-${100 + n}`,
            title: newTitle || "Hồ sơ mua sắm mới",
            requesterOrg: newOrg || "Khối/Đơn vị",
            branch: newBranch,
            status: "DRAFT",
            createdAt: new Date().toLocaleString("vi-VN"),
            deadline: "2026-01-20",
            owner: "Người dùng",
        };
        setItems((prev) => [item, ...prev]);
        setCreateOpen(false);
        setNewPR("");
        setNewTitle("");
        setNewOrg("");
        setNewBranch("QUOTATION");
        setNewNote("");
    }

    return (
        <div className="min-h-[calc(100vh-24px)] bg-background p-4">
            <div className="mx-auto max-w-7xl space-y-4">
                {/* Header */}
                <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
                    <div>
                        <div className="text-sm text-muted-foreground">ĐTMSHH • Module 02</div>
                        <div className="mt-1 text-2xl font-semibold tracking-tight">Danh sách hồ sơ Module 02</div>
                        <div className="mt-1 text-sm text-muted-foreground">Theo dõi hồ sơ HSMT/HSYC và mua sắm không đấu thầu theo nhánh quy trình.</div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <Dialog open={createOpen} onOpenChange={setCreateOpen}>
                            <DialogTrigger asChild>
                                <Button className="rounded-2xl">
                                    <Plus className="mr-2 h-4 w-4" /> Tạo hồ sơ
                                </Button>
                            </DialogTrigger>
                            <DialogContent className="sm:max-w-[640px]">
                                <DialogHeader>
                                    <DialogTitle>Tạo hồ sơ Module 02</DialogTitle>
                                    <DialogDescription>Demo tạo hồ sơ từ PR/Chủ trương (Module 01). Chưa gọi API.</DialogDescription>
                                </DialogHeader>

                                <div className="grid gap-3">
                                    <div className="grid gap-2">
                                        <div className="text-sm font-medium">Mã PR</div>
                                        <Input
                                            value={newPR}
                                            onChange={(e) => setNewPR(e.target.value)}
                                            placeholder="VD: PR-2025-12-220"
                                            className="rounded-2xl"
                                        />
                                    </div>

                                    <div className="grid gap-2">
                                        <div className="text-sm font-medium">Tiêu đề</div>
                                        <Input
                                            value={newTitle}
                                            onChange={(e) => setNewTitle(e.target.value)}
                                            placeholder="VD: Mua sắm thiết bị…"
                                            className="rounded-2xl"
                                        />
                                    </div>

                                    <div className="grid gap-2 md:grid-cols-2">
                                        <div className="grid gap-2">
                                            <div className="text-sm font-medium">Đơn vị đề xuất</div>
                                            <Input
                                                value={newOrg}
                                                onChange={(e) => setNewOrg(e.target.value)}
                                                placeholder="VD: Khối CNTT"
                                                className="rounded-2xl"
                                            />
                                        </div>

                                        <div className="grid gap-2">
                                            <div className="text-sm font-medium">Nhánh quy trình</div>
                                            <Select value={newBranch} onValueChange={(v) => setNewBranch(v as BranchType)}>
                                                <SelectTrigger className="rounded-2xl">
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="DIRECT_PURCHASE">{BRANCH_LABEL.DIRECT_PURCHASE}</SelectItem>
                                                    <SelectItem value="QUOTATION">{BRANCH_LABEL.QUOTATION}</SelectItem>
                                                    <SelectItem value="TENDER_PREP">{BRANCH_LABEL.TENDER_PREP}</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </div>

                                    <div className="grid gap-2">
                                        <div className="text-sm font-medium">Ghi chú (tuỳ chọn)</div>
                                        <Textarea
                                            value={newNote}
                                            onChange={(e) => setNewNote(e.target.value)}
                                            placeholder="VD: Ưu tiên hoàn thành trước 05/01…"
                                            className="rounded-2xl"
                                        />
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
                            onClick={() => {
                                // placeholder
                                alert("(Demo) Xuất Excel/CSV sẽ làm ở bước sau");
                            }}
                        >
                            <ClipboardList className="mr-2 h-4 w-4" /> Xuất danh sách
                        </Button>
                    </div>
                </div>

                {/* Filters + Stats */}
                <div className="grid gap-4 lg:grid-cols-12">
                    <Card className="rounded-3xl lg:col-span-8">
                        <CardHeader>
                            <CardTitle className="text-base">Bộ lọc</CardTitle>
                            <CardDescription>Tìm theo mã hồ sơ/PR/tiêu đề/đơn vị, lọc theo nhánh & trạng thái.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            <div className="grid gap-3 md:grid-cols-3">
                                <div className="relative md:col-span-1">
                                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                    <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Tìm…" className="rounded-2xl pl-9" />
                                </div>

                                <Select value={branch} onValueChange={(v) => setBranch(v as any)}>
                                    <SelectTrigger className="rounded-2xl">
                                        <SelectValue placeholder="Nhánh" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="ALL">Tất cả nhánh</SelectItem>
                                        <SelectItem value="DIRECT_PURCHASE">{BRANCH_LABEL.DIRECT_PURCHASE}</SelectItem>
                                        <SelectItem value="QUOTATION">{BRANCH_LABEL.QUOTATION}</SelectItem>
                                        <SelectItem value="TENDER_PREP">{BRANCH_LABEL.TENDER_PREP}</SelectItem>
                                    </SelectContent>
                                </Select>

                                <Select value={status} onValueChange={(v) => setStatus(v as any)}>
                                    <SelectTrigger className="rounded-2xl">
                                        <SelectValue placeholder="Trạng thái" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="ALL">Tất cả trạng thái</SelectItem>
                                        {(["DRAFT", "IN_PROGRESS", "SUBMITTED_VOFFICE", "APPROVED", "RETURNED", "REJECTED"] as ApprovalStatus[]).map((s) => (
                                            <SelectItem key={s} value={s}>
                                                {STATUS_LABEL[s]}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <Separator />

                            <div className="grid gap-3 sm:grid-cols-4">
                                <StatCard label="Tổng" value={stats.total} />
                                <StatCard label="Đang chờ" value={stats.waiting} />
                                <StatCard label="Đã duyệt" value={stats.approved} />
                                <StatCard label="Cần chú ý" value={stats.attention} />
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="rounded-3xl lg:col-span-4">
                        <CardHeader>
                            <CardTitle className="text-base">Quy ước</CardTitle>
                            <CardDescription>Hiển thị nhanh trên danh sách.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-2 text-sm text-muted-foreground">
                            <div className="flex items-center gap-2">
                                <Badge className="rounded-full">Đã duyệt</Badge>
                                <span>→ có thể phát hành/chuyển module tiếp</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <Badge variant="secondary" className="rounded-full">
                                    Đang trình ký
                                </Badge>
                                <span>→ chờ callback VOffice</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <Badge variant="destructive" className="rounded-full">
                                    Không duyệt
                                </Badge>
                                <span>→ xử lý lại hồ sơ</span>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* List */}
                <Card className="rounded-3xl">
                    <CardHeader>
                        <CardTitle className="text-base">Danh sách hồ sơ</CardTitle>
                        <CardDescription>Sắp xếp theo deadline tăng dần (gần hạn lên trước).</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-2">
                        {filtered.map((it) => {
                            const left = daysLeft(it.deadline);
                            const attention = left <= 3 && it.status !== "APPROVED";
                            return (
                                <button
                                    key={it.id}
                                    onClick={() => alert(`(Demo) Mở chi tiết: ${it.id}`)}
                                    className={"w-full rounded-2xl border p-3 text-left transition hover:bg-muted/30 " + (attention ? "border-dashed" : "")}
                                >
                                    <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                                        <div className="min-w-0">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <div className="text-sm font-semibold">{it.id}</div>
                                                <Badge variant="outline" className="rounded-full">
                                                    {it.prCode}
                                                </Badge>
                                                <StatusBadge status={it.status} />
                                            </div>
                                            <div className="mt-1 text-sm text-muted-foreground line-clamp-2">{it.title}</div>
                                            <div className="mt-2 flex flex-wrap items-center gap-2">
                                                <BranchBadge branch={it.branch} />
                                                <Badge variant="outline" className="rounded-full">
                                                    {it.requesterOrg}
                                                </Badge>
                                                <Badge variant="outline" className="rounded-full">
                                                    Owner: {it.owner}
                                                </Badge>
                                            </div>
                                        </div>

                                        <div className="shrink-0">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <Badge variant={attention ? "destructive" : "secondary"} className="rounded-full">
                                                    <CalendarClock className="mr-2 h-3.5 w-3.5" />
                                                    {it.deadline} • {left >= 0 ? `Còn ${left} ngày` : `Quá hạn ${Math.abs(left)} ngày`}
                                                </Badge>
                                                <Badge variant="outline" className="rounded-full">
                                                    <ArrowUpRight className="mr-2 h-3.5 w-3.5" />
                                                    Mở
                                                </Badge>
                                            </div>
                                            <div className="mt-2 text-xs text-muted-foreground">Tạo: {it.createdAt}</div>
                                        </div>
                                    </div>
                                </button>
                            );
                        })}

                        {filtered.length === 0 && (
                            <div className="rounded-2xl border border-dashed p-8 text-center text-sm text-muted-foreground">Không có hồ sơ phù hợp.</div>
                        )}
                    </CardContent>
                </Card>

                <div className="text-xs text-muted-foreground">
                    Tiếp theo mình sẽ làm: <b>M2-03 Case Detail layout</b> (header + tabs), sau đó mới tách theo nhánh.
                </div>
            </div>
        </div>
    );
}

function StatCard({ label, value }: { label: string; value: number }) {
    return (
        <div className="rounded-2xl border p-3">
            <div className="text-xs text-muted-foreground">{label}</div>
            <div className="mt-1 text-xl font-semibold">{value}</div>
        </div>
    );
}
