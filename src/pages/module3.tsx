import React, { useMemo, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import {
    LayoutGrid,
    ChevronRight,
    ArrowLeft,
    Search,
    Users,
    FileDown,
    ShieldCheck,
    Bell,
    ClipboardList,
    Clock,
    MessageCircleQuestion,
    History,
    Settings,
    Send,
    Ban,
} from "lucide-react";

type Mode = "INTERNAL" | "VENDOR";

type InviteStatus = "CONFIGURING" | "INVITING" | "CLOSED";

type Invitation = {
    id: string;
    tenderCode: string;
    title: string;
    org: string;
    status: InviteStatus;
    deadline: string;
    createdAt: string;
    vendorsInvited: number;
    vendorsRead: number;
    vendorsDownloaded: number;
};

type VendorRow = {
    id: string;
    name: string;
    email: string;
    eligible: boolean;
    blacklisted: boolean;
    sentAt?: string;
    receivedAt?: string;
    readAt?: string;
    downloadedAt?: string;
};

type DocRow = {
    id: string;
    name: string;
    type: "PDF" | "DOCX" | "XLSX" | "ZIP";
    size: string;
    updatedAt: string;
};

type QAThread = {
    id: string;
    fromVendor: string;
    question: string;
    askedAt: string;
    answer?: string;
    answeredAt?: string;
    isBroadcasted?: boolean;
};

type PageKey = "INTERNAL_LIST" | "INTERNAL_DETAIL" | "VENDOR_LIST" | "VENDOR_DETAIL";

type InternalTab = "OVERVIEW" | "VENDORS" | "PORTAL" | "QA" | "LOG";

type VendorTab = "OVERVIEW" | "DOCS" | "QA" | "NOTI";

function cn(...xs: Array<string | false | undefined | null>) {
    return xs.filter(Boolean).join(" ");
}

function Pill({ label }: { label: string }) {
    return <span className="inline-flex items-center rounded-full border border-black/35 px-3 py-1 text-black text-[12px]">{label}</span>;
}

function StatusBadge({ status }: { status: InviteStatus }) {
    return (
        <Badge variant="outline" className="border-black/35 text-black rounded-full px-3 py-1">
            {status}
        </Badge>
    );
}

function SectionTitle({ icon, title, desc, compact }: { icon: React.ReactNode; title: string; desc?: string; compact: boolean }) {
    return (
        <div className="flex items-start justify-between gap-4">
            <div>
                <div className="flex items-center gap-2">
                    <div className="w-9 h-9 rounded-xl border border-black/30 flex items-center justify-center">{icon}</div>
                    <div>
                        <div className="text-xl font-semibold text-black">{title}</div>
                        {!compact && desc ? <div className="text-black text-[13px] mt-1 leading-5">{desc}</div> : null}
                    </div>
                </div>
            </div>
        </div>
    );
}

function TabButton({ active, children, onClick }: { active: boolean; children: React.ReactNode; onClick: () => void }) {
    return (
        <button
            onClick={onClick}
            className={cn("px-3 py-2 rounded-full border text-sm", active ? "border-black text-black" : "border-black/25 text-black hover:border-black/50")}
        >
            {children}
        </button>
    );
}

function SimpleTable({ headers, rows }: { headers: string[]; rows: React.ReactNode[][] }) {
    return (
        <div className="rounded-2xl border border-black/25 overflow-hidden">
            <div className="grid" style={{ gridTemplateColumns: `repeat(${headers.length}, minmax(0, 1fr))` }}>
                {headers.map((h, idx) => (
                    <div key={idx} className="px-4 py-3 text-[12px] font-semibold text-black border-b border-black/15 bg-white">
                        {h}
                    </div>
                ))}
            </div>
            <div>
                {rows.map((r, ridx) => (
                    <div key={ridx} className="grid" style={{ gridTemplateColumns: `repeat(${headers.length}, minmax(0, 1fr))` }}>
                        {r.map((cell, cidx) => (
                            <div
                                key={cidx}
                                className={cn("px-4 py-3 text-[13px] text-black border-b border-black/10", ridx === rows.length - 1 ? "border-b-0" : "")}
                            >
                                {cell}
                            </div>
                        ))}
                    </div>
                ))}
            </div>
        </div>
    );
}

function InfoCard({ title, value, icon }: { title: string; value: string; icon: React.ReactNode }) {
    return (
        <div className="rounded-2xl border border-black/25 p-4">
            <div className="flex items-start justify-between gap-3">
                <div>
                    <div className="text-[12px] text-black/80">{title}</div>
                    <div className="text-lg font-semibold text-black mt-1">{value}</div>
                </div>
                <div className="w-9 h-9 rounded-xl border border-black/30 flex items-center justify-center">{icon}</div>
            </div>
        </div>
    );
}

function formatVendorState(v: VendorRow) {
    if (v.blacklisted) return "BLACKLIST";
    if (!v.eligible) return "NOT_ELIGIBLE";
    if (v.downloadedAt) return "DOWNLOADED";
    if (v.readAt) return "READ";
    if (v.receivedAt) return "RECEIVED";
    if (v.sentAt) return "SENT";
    return "NEW";
}

function AppShell({
    mode,
    setMode,
    compact,
    setCompact,
    children,
}: {
    mode: Mode;
    setMode: (m: Mode) => void;
    compact: boolean;
    setCompact: (v: boolean) => void;
    children: React.ReactNode;
}) {
    return (
        <div className="min-h-screen bg-white text-black">
            <div className="max-w-7xl mx-auto px-6 py-8">
                <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-2xl border border-black/30 flex items-center justify-center">
                            <LayoutGrid className="w-5 h-5" />
                        </div>
                        <div>
                            <div className="text-2xl font-semibold text-black">Module 03 – Sample Pages</div>
                            <div className="text-black text-[13px] mt-1">Demo UI cho nội bộ SHB và nhà thầu (Vendor Portal).</div>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <Button variant="outline" className="rounded-full border-black/30 text-black" onClick={() => setCompact(!compact)}>
                            {compact ? "Chế độ đầy đủ" : "Chế độ gọn"}
                        </Button>
                        <Button
                            variant="outline"
                            className={cn("rounded-full border-black/30 text-black", mode === "INTERNAL" ? "border-black" : "")}
                            onClick={() => setMode("INTERNAL")}
                        >
                            Nội bộ SHB
                        </Button>
                        <Button
                            variant="outline"
                            className={cn("rounded-full border-black/30 text-black", mode === "VENDOR" ? "border-black" : "")}
                            onClick={() => setMode("VENDOR")}
                        >
                            Nhà thầu
                        </Button>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-6 mt-6">
                    <Card className="rounded-3xl border border-black/25 shadow-none">
                        <CardContent className="p-5">
                            <div className="text-[12px] font-semibold text-black/80">Điều hướng nhanh</div>
                            <div className="mt-3 space-y-3 text-[13px]">
                                <div className="rounded-2xl border border-black/20 p-4">
                                    <div className="font-semibold">Nội bộ SHB</div>
                                    <div className="mt-2 space-y-2">
                                        <div className="flex items-center gap-2">
                                            <ClipboardList className="w-4 h-4" />
                                            <span>Danh sách gói mời thầu</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Users className="w-4 h-4" />
                                            <span>Chi tiết & tabs</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="rounded-2xl border border-black/20 p-4">
                                    <div className="font-semibold">Vendor Portal</div>
                                    <div className="mt-2 space-y-2">
                                        <div className="flex items-center gap-2">
                                            <Bell className="w-4 h-4" />
                                            <span>Danh sách thư mời</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <FileDown className="w-4 h-4" />
                                            <span>Chi tiết + tải hồ sơ</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <Separator className="my-5 bg-black/15" />

                            <div className="rounded-2xl border border-black/20 p-4">
                                <div className="flex items-center gap-2 font-semibold">
                                    <ShieldCheck className="w-4 h-4" />
                                    <span>Tích hợp bắt buộc</span>
                                </div>
                                <div className="mt-3 space-y-2 text-[13px]">
                                    <div>SSO nhân viên SHB</div>
                                    <div>Vendor Portal</div>
                                    <div>File Storage/DMS</div>
                                    <div>Notification</div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <div>{children}</div>
                </div>
            </div>
        </div>
    );
}

function InternalListPage({ compact, invitations, onOpen }: { compact: boolean; invitations: Invitation[]; onOpen: (id: string) => void }) {
    const [q, setQ] = useState("");
    const [status, setStatus] = useState<InviteStatus | "ALL">("ALL");

    const filtered = useMemo(() => {
        const qq = q.trim().toLowerCase();
        return invitations.filter((i) => {
            const okStatus = status === "ALL" ? true : i.status === status;
            const okQ = !qq || i.title.toLowerCase().includes(qq) || i.tenderCode.toLowerCase().includes(qq) || i.org.toLowerCase().includes(qq);
            return okStatus && okQ;
        });
    }, [q, status, invitations]);

    return (
        <Card className="rounded-3xl border border-black/25 shadow-none">
            <CardContent className="p-6">
                <SectionTitle
                    icon={<ClipboardList className="w-5 h-5" />}
                    title="Danh sách gói mời thầu"
                    desc="Xem/tra cứu các gói đã phát hành từ Module 02 và đang trong vòng đời mời thầu."
                    compact={compact}
                />

                <div className="mt-5 flex flex-col md:flex-row gap-3 md:items-center md:justify-between">
                    <div className="flex-1 flex items-center gap-2">
                        <div className="relative w-full max-w-md">
                            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2" />
                            <Input
                                value={q}
                                onChange={(e) => setQ(e.target.value)}
                                placeholder="Tìm theo mã gói, tên gói, đơn vị..."
                                className="pl-9 rounded-2xl border-black/25"
                            />
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="text-[13px]">Trạng thái</span>
                            <select
                                value={status}
                                onChange={(e) => setStatus(e.target.value as any)}
                                className="rounded-2xl border border-black/25 px-3 py-2 text-[13px]"
                            >
                                <option value="ALL">Tất cả</option>
                                <option value="CONFIGURING">CONFIGURING</option>
                                <option value="INVITING">INVITING</option>
                                <option value="CLOSED">CLOSED</option>
                            </select>
                        </div>
                    </div>

                    <Button
                        variant="outline"
                        className="rounded-full border-black/30 text-black"
                        onClick={() => alert("Demo: mở màn cấu hình mời thầu (UC03.01–UC03.05)")}
                    >
                        Tạo cấu hình mời thầu
                    </Button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mt-5">
                    <InfoCard title="Tổng gói" value={String(invitations.length)} icon={<ClipboardList className="w-5 h-5" />} />
                    <InfoCard
                        title="Đang mời thầu"
                        value={String(invitations.filter((i) => i.status === "INVITING").length)}
                        icon={<Send className="w-5 h-5" />}
                    />
                    <InfoCard title="Nhà thầu đã đọc" value={String(invitations.reduce((s, i) => s + i.vendorsRead, 0))} icon={<Users className="w-5 h-5" />} />
                    <InfoCard
                        title="Nhà thầu đã tải"
                        value={String(invitations.reduce((s, i) => s + i.vendorsDownloaded, 0))}
                        icon={<FileDown className="w-5 h-5" />}
                    />
                </div>

                <Separator className="my-6 bg-black/15" />

                <SimpleTable
                    headers={["Mã gói", "Tên gói", "Đơn vị", "Trạng thái", "Hạn đóng thầu", "Mời", "Đọc", "Tải"]}
                    rows={filtered.map((i) => [
                        <button key={i.id} onClick={() => onOpen(i.id)} className="text-left underline underline-offset-4">
                            {i.tenderCode}
                        </button>,
                        <div className="min-w-0">
                            <div className="font-semibold">{i.title}</div>
                            {!compact ? <div className="text-[12px] text-black/80 mt-1">Tạo: {i.createdAt}</div> : null}
                        </div>,
                        i.org,
                        <StatusBadge status={i.status} />,
                        <div className="flex items-center gap-2">
                            <Clock className="w-4 h-4" />
                            <span>{i.deadline}</span>
                        </div>,
                        String(i.vendorsInvited),
                        String(i.vendorsRead),
                        String(i.vendorsDownloaded),
                    ])}
                />

                {!compact ? (
                    <div className="mt-5 rounded-2xl border border-black/25 p-4">
                        <div className="font-semibold">Gợi ý</div>
                        <div className="text-[13px] mt-2 leading-6">
                            Trạng thái “Đã đọc” được ghi nhận theo hành vi xem chi tiết gói trên Vendor Portal. Log tải tài liệu là căn cứ audit (ai tải, khi
                            nào, IP).
                        </div>
                    </div>
                ) : null}
            </CardContent>
        </Card>
    );
}

function InternalDetailPage({
    compact,
    invitation,
    vendors,
    docs,
    qa,
    onBack,
    onUpdateVendor,
    onUpdateQA,
}: {
    compact: boolean;
    invitation: Invitation;
    vendors: VendorRow[];
    docs: DocRow[];
    qa: QAThread[];
    onBack: () => void;
    onUpdateVendor: (next: VendorRow[]) => void;
    onUpdateQA: (next: QAThread[]) => void;
}) {
    const [tab, setTab] = useState<InternalTab>("OVERVIEW");

    const vendorSummary = useMemo(() => {
        const invited = vendors.length;
        const read = vendors.filter((v) => !!v.readAt).length;
        const downloaded = vendors.filter((v) => !!v.downloadedAt).length;
        const blacklisted = vendors.filter((v) => v.blacklisted).length;
        return { invited, read, downloaded, blacklisted };
    }, [vendors]);

    return (
        <Card className="rounded-3xl border border-black/25 shadow-none">
            <CardContent className="p-6">
                <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-[13px]">
                        <button onClick={onBack} className="inline-flex items-center gap-2 rounded-full border border-black/25 px-3 py-2">
                            <ArrowLeft className="w-4 h-4" />
                            Quay lại
                        </button>
                        <span className="text-black/70">Danh sách</span>
                        <ChevronRight className="w-4 h-4" />
                        <span className="text-black">Chi tiết</span>
                    </div>

                    <div className="flex items-center gap-2">
                        <Button variant="outline" className="rounded-full border-black/30 text-black" onClick={() => alert("Demo: gửi lại thư mời")}>
                            <Send className="w-4 h-4 mr-2" />
                            Gửi lại
                        </Button>
                        <Button variant="outline" className="rounded-full border-black/30 text-black" onClick={() => alert("Demo: thu hồi thư mời")}>
                            <Ban className="w-4 h-4 mr-2" />
                            Thu hồi
                        </Button>
                    </div>
                </div>

                <div className="mt-5">
                    <SectionTitle
                        icon={<Users className="w-5 h-5" />}
                        title={`Chi tiết gói mời thầu – ${invitation.tenderCode}`}
                        desc={"Quản lý nhà thầu được mời, cấu hình portal tải hồ sơ, hỏi-đáp/làm rõ và nhật ký audit."}
                        compact={compact}
                    />
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2">
                    <StatusBadge status={invitation.status} />
                    <Pill label={`Hạn: ${invitation.deadline}`} />
                    <Pill label={`Đơn vị: ${invitation.org}`} />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mt-5">
                    <InfoCard title="Nhà thầu được mời" value={String(vendorSummary.invited)} icon={<Users className="w-5 h-5" />} />
                    <InfoCard title="Đã đọc" value={String(vendorSummary.read)} icon={<Search className="w-5 h-5" />} />
                    <InfoCard title="Đã tải" value={String(vendorSummary.downloaded)} icon={<FileDown className="w-5 h-5" />} />
                    <InfoCard title="Blacklist" value={String(vendorSummary.blacklisted)} icon={<ShieldCheck className="w-5 h-5" />} />
                </div>

                <Separator className="my-6 bg-black/15" />

                <div className="flex flex-wrap gap-2">
                    <TabButton active={tab === "OVERVIEW"} onClick={() => setTab("OVERVIEW")}>
                        Tổng quan
                    </TabButton>
                    <TabButton active={tab === "VENDORS"} onClick={() => setTab("VENDORS")}>
                        Nhà thầu
                    </TabButton>
                    <TabButton active={tab === "PORTAL"} onClick={() => setTab("PORTAL")}>
                        Hồ sơ phát hành
                    </TabButton>
                    <TabButton active={tab === "QA"} onClick={() => setTab("QA")}>
                        Hỏi-đáp
                    </TabButton>
                    <TabButton active={tab === "LOG"} onClick={() => setTab("LOG")}>
                        Nhật ký
                    </TabButton>
                </div>

                <div className="mt-5">
                    {tab === "OVERVIEW" ? (
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                            <div className="rounded-2xl border border-black/25 p-4">
                                <div className="font-semibold">Thông tin gói</div>
                                <div className="text-[13px] mt-3 space-y-2">
                                    <div>
                                        <span className="text-black/70">Tên gói:</span> {invitation.title}
                                    </div>
                                    <div>
                                        <span className="text-black/70">Tạo:</span> {invitation.createdAt}
                                    </div>
                                    <div>
                                        <span className="text-black/70">Hạn đóng thầu:</span> {invitation.deadline}
                                    </div>
                                </div>
                            </div>

                            <div className="rounded-2xl border border-black/25 p-4">
                                <div className="font-semibold">Tích hợp liên quan</div>
                                <div className="text-[13px] mt-3 space-y-2">
                                    <div className="flex items-center gap-2">
                                        <Bell className="w-4 h-4" />
                                        <span>Notification (thư mời / nhắc hạn / làm rõ)</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <FileDown className="w-4 h-4" />
                                        <span>DMS/File Storage (HSMT/HSYC, văn bản làm rõ)</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <ShieldCheck className="w-4 h-4" />
                                        <span>Watermark khi nhà thầu tải tài liệu</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ) : null}

                    {tab === "VENDORS" ? (
                        <div className="space-y-4">
                            <div className="rounded-2xl border border-black/25 p-4">
                                <div className="flex items-center justify-between gap-3">
                                    <div>
                                        <div className="font-semibold">Danh sách nhà thầu được mời</div>
                                        {!compact ? <div className="text-[13px] mt-1">Theo dõi trạng thái gửi/nhận/đọc/tải theo từng nhà thầu.</div> : null}
                                    </div>
                                    <Button
                                        variant="outline"
                                        className="rounded-full border-black/30 text-black"
                                        onClick={() => alert("Demo: mở wizard chọn nhà thầu")}
                                    >
                                        Thêm nhà thầu
                                    </Button>
                                </div>
                            </div>

                            <SimpleTable
                                headers={["Nhà thầu", "Email", "Điều kiện", "Blacklist", "Trạng thái", "Hành động"]}
                                rows={vendors.map((v) => [
                                    <div key={v.id}>
                                        <div className="font-semibold">{v.name}</div>
                                        {!compact ? (
                                            <div className="text-[12px] text-black/75 mt-1">
                                                Sent: {v.sentAt ?? "-"} · Read: {v.readAt ?? "-"} · Download: {v.downloadedAt ?? "-"}
                                            </div>
                                        ) : null}
                                    </div>,
                                    v.email,
                                    <Badge variant="outline" className="border-black/35 text-black rounded-full">
                                        {v.eligible ? "ELIGIBLE" : "NOT_ELIGIBLE"}
                                    </Badge>,
                                    <Badge variant="outline" className="border-black/35 text-black rounded-full">
                                        {v.blacklisted ? "YES" : "NO"}
                                    </Badge>,
                                    <Pill label={formatVendorState(v)} />,
                                    <div className="flex items-center gap-2">
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            className="rounded-full border-black/30 text-black"
                                            onClick={() => alert(`Demo: gửi lại cho ${v.name}`)}
                                        >
                                            Gửi lại
                                        </Button>
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            className="rounded-full border-black/30 text-black"
                                            onClick={() => {
                                                const next = vendors.map((x) => (x.id === v.id ? { ...x, blacklisted: !x.blacklisted } : x));
                                                onUpdateVendor(next);
                                            }}
                                        >
                                            Toggle blacklist
                                        </Button>
                                    </div>,
                                ])}
                            />
                        </div>
                    ) : null}

                    {tab === "PORTAL" ? (
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                            <div className="rounded-2xl border border-black/25 p-4">
                                <div className="flex items-center gap-2 font-semibold">
                                    <Settings className="w-4 h-4" />
                                    <span>Cấu hình Portal tải hồ sơ</span>
                                </div>
                                <div className="text-[13px] mt-3 space-y-2">
                                    <div>
                                        <span className="text-black/70">Cho phép tải:</span> Đang bật
                                    </div>
                                    <div>
                                        <span className="text-black/70">Mở tải từ:</span> 2025-12-28 09:00
                                    </div>
                                    <div>
                                        <span className="text-black/70">Đóng tải lúc:</span> {invitation.deadline}
                                    </div>
                                </div>
                                <div className="mt-4 flex items-center gap-2">
                                    <Button
                                        variant="outline"
                                        className="rounded-full border-black/30 text-black"
                                        onClick={() => alert("Demo: lưu cấu hình portal")}
                                    >
                                        Lưu cấu hình
                                    </Button>
                                    <Button
                                        variant="outline"
                                        className="rounded-full border-black/30 text-black"
                                        onClick={() => alert("Demo: xem log tải tài liệu")}
                                    >
                                        Xem log tải
                                    </Button>
                                </div>
                            </div>

                            <div className="rounded-2xl border border-black/25 p-4">
                                <div className="flex items-center gap-2 font-semibold">
                                    <ShieldCheck className="w-4 h-4" />
                                    <span>Chính sách Watermark</span>
                                </div>
                                <div className="text-[13px] mt-3 space-y-2">
                                    <div>
                                        <span className="text-black/70">Bật watermark:</span> Có
                                    </div>
                                    <div>
                                        <span className="text-black/70">Nội dung:</span> Tên nhà thầu + Email + Timestamp
                                    </div>
                                    <div>
                                        <span className="text-black/70">Mục tiêu:</span> Chống rò rỉ, truy vết nguồn
                                    </div>
                                </div>
                            </div>

                            <div className="lg:col-span-2 rounded-2xl border border-black/25 p-4">
                                <div className="font-semibold">Tài liệu phát hành</div>
                                <div className="mt-3">
                                    <SimpleTable
                                        headers={["Tên tài liệu", "Loại", "Kích thước", "Cập nhật", "Hành động"]}
                                        rows={docs.map((d) => [
                                            <div key={d.id} className="font-semibold">
                                                {d.name}
                                            </div>,
                                            d.type,
                                            d.size,
                                            d.updatedAt,
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                className="rounded-full border-black/30 text-black"
                                                onClick={() => alert("Demo: mở tài liệu")}
                                            >
                                                Xem
                                            </Button>,
                                        ])}
                                    />
                                </div>
                            </div>
                        </div>
                    ) : null}

                    {tab === "QA" ? (
                        <div className="space-y-4">
                            <div className="rounded-2xl border border-black/25 p-4">
                                <div className="flex items-start justify-between gap-3">
                                    <div>
                                        <div className="font-semibold">Hỏi-đáp & Làm rõ</div>
                                        {!compact ? (
                                            <div className="text-[13px] mt-1">
                                                Nhà thầu gửi câu hỏi; nội bộ trả lời hoặc phát hành văn bản làm rõ và broadcast.
                                            </div>
                                        ) : null}
                                    </div>
                                    <Button
                                        variant="outline"
                                        className="rounded-full border-black/30 text-black"
                                        onClick={() => {
                                            const next: QAThread[] = [
                                                {
                                                    id: String(Date.now()),
                                                    fromVendor: "Công ty ABC",
                                                    question: "Vui lòng làm rõ tiêu chí đánh giá kỹ thuật (mục 3.2).",
                                                    askedAt: "2025-12-28 10:20",
                                                },
                                                ...qa,
                                            ];
                                            onUpdateQA(next);
                                        }}
                                    >
                                        Thêm câu hỏi mẫu
                                    </Button>
                                </div>
                            </div>

                            <div className="space-y-3">
                                {qa.map((t) => (
                                    <div key={t.id} className="rounded-2xl border border-black/25 p-4">
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="min-w-0">
                                                <div className="font-semibold">{t.fromVendor}</div>
                                                <div className="text-[13px] mt-2">{t.question}</div>
                                                <div className="text-[12px] text-black/75 mt-2">Hỏi lúc: {t.askedAt}</div>
                                            </div>
                                            <div className="shrink-0 flex flex-col items-end gap-2">
                                                <Badge variant="outline" className="border-black/35 text-black rounded-full">
                                                    {t.answer ? "ANSWERED" : "PENDING"}
                                                </Badge>
                                                <Badge variant="outline" className="border-black/35 text-black rounded-full">
                                                    {t.isBroadcasted ? "BROADCASTED" : "NOT_BROADCAST"}
                                                </Badge>
                                            </div>
                                        </div>

                                        <Separator className="my-4 bg-black/15" />

                                        {t.answer ? (
                                            <div>
                                                <div className="font-semibold">Trả lời</div>
                                                <div className="text-[13px] mt-2">{t.answer}</div>
                                                <div className="text-[12px] text-black/75 mt-2">Trả lời lúc: {t.answeredAt}</div>
                                            </div>
                                        ) : (
                                            <div className="flex flex-col md:flex-row gap-3 md:items-center md:justify-between">
                                                <div className="text-[13px]">Chưa có trả lời.</div>
                                                <div className="flex items-center gap-2">
                                                    <Button
                                                        size="sm"
                                                        variant="outline"
                                                        className="rounded-full border-black/30 text-black"
                                                        onClick={() => {
                                                            const next = qa.map((x) =>
                                                                x.id === t.id
                                                                    ? {
                                                                          ...x,
                                                                          answer: "Nội dung làm rõ sẽ được cập nhật trong văn bản chính thức và gửi đồng thời tới tất cả nhà thầu.",
                                                                          answeredAt: "2025-12-28 11:05",
                                                                      }
                                                                    : x,
                                                            );
                                                            onUpdateQA(next);
                                                        }}
                                                    >
                                                        Trả lời mẫu
                                                    </Button>
                                                    <Button
                                                        size="sm"
                                                        variant="outline"
                                                        className="rounded-full border-black/30 text-black"
                                                        onClick={() => {
                                                            const next = qa.map((x) => (x.id === t.id ? { ...x, isBroadcasted: true } : x));
                                                            onUpdateQA(next);
                                                        }}
                                                    >
                                                        Broadcast
                                                    </Button>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    ) : null}

                    {tab === "LOG" ? (
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                            <div className="rounded-2xl border border-black/25 p-4">
                                <div className="flex items-center gap-2 font-semibold">
                                    <History className="w-4 h-4" />
                                    <span>Nhật ký gửi/nhận/đọc</span>
                                </div>
                                <div className="text-[13px] mt-3 space-y-2">
                                    <div>2025-12-28 09:10 · Gửi thư mời · Notification</div>
                                    <div>2025-12-28 09:20 · Nhà thầu nhận · Vendor Portal</div>
                                    <div>2025-12-28 09:55 · Nhà thầu đọc · Vendor Portal</div>
                                </div>
                            </div>
                            <div className="rounded-2xl border border-black/25 p-4">
                                <div className="flex items-center gap-2 font-semibold">
                                    <History className="w-4 h-4" />
                                    <span>Nhật ký tải tài liệu</span>
                                </div>
                                <div className="text-[13px] mt-3 space-y-2">
                                    <div>2025-12-28 10:02 · Tải HSMT.pdf · IP 10.10.1.8</div>
                                    <div>2025-12-28 10:06 · Tải BOQ.xlsx · IP 10.10.1.8</div>
                                </div>
                            </div>
                        </div>
                    ) : null}
                </div>
            </CardContent>
        </Card>
    );
}

function VendorListPage({ compact, invitations, onOpen }: { compact: boolean; invitations: Invitation[]; onOpen: (id: string) => void }) {
    const [q, setQ] = useState("");

    const filtered = useMemo(() => {
        const qq = q.trim().toLowerCase();
        return invitations.filter((i) => {
            if (!qq) return true;
            return i.title.toLowerCase().includes(qq) || i.tenderCode.toLowerCase().includes(qq);
        });
    }, [q, invitations]);

    return (
        <Card className="rounded-3xl border border-black/25 shadow-none">
            <CardContent className="p-6">
                <SectionTitle
                    icon={<Bell className="w-5 h-5" />}
                    title="Danh sách thư mời"
                    desc="Xem các gói thầu mà nhà thầu được mời, theo dõi hạn và tải hồ sơ."
                    compact={compact}
                />

                <div className="mt-5 flex flex-col md:flex-row gap-3 md:items-center md:justify-between">
                    <div className="relative w-full max-w-md">
                        <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2" />
                        <Input
                            value={q}
                            onChange={(e) => setQ(e.target.value)}
                            placeholder="Tìm theo mã gói hoặc tên gói..."
                            className="pl-9 rounded-2xl border-black/25"
                        />
                    </div>
                    <Button variant="outline" className="rounded-full border-black/30 text-black" onClick={() => alert("Demo: xem thông báo")}>
                        Xem thông báo
                    </Button>
                </div>

                <Separator className="my-6 bg-black/15" />

                <SimpleTable
                    headers={["Mã gói", "Tên gói", "Trạng thái", "Hạn đóng thầu", "Hành động"]}
                    rows={filtered.map((i) => [
                        <button key={i.id} onClick={() => onOpen(i.id)} className="text-left underline underline-offset-4">
                            {i.tenderCode}
                        </button>,
                        <div>
                            <div className="font-semibold">{i.title}</div>
                            {!compact ? <div className="text-[12px] text-black/75 mt-1">Đơn vị mời thầu: {i.org}</div> : null}
                        </div>,
                        <StatusBadge status={i.status} />,
                        i.deadline,
                        <Button size="sm" variant="outline" className="rounded-full border-black/30 text-black" onClick={() => onOpen(i.id)}>
                            Xem chi tiết
                        </Button>,
                    ])}
                />

                {!compact ? (
                    <div className="mt-5 rounded-2xl border border-black/25 p-4">
                        <div className="font-semibold">Lưu ý</div>
                        <div className="text-[13px] mt-2 leading-6">
                            Khi tải tài liệu, watermark sẽ được chèn theo thông tin nhà thầu (tên/email/timestamp). Mọi thao tác tải/xem đều được ghi log phục
                            vụ truy vết.
                        </div>
                    </div>
                ) : null}
            </CardContent>
        </Card>
    );
}

function VendorDetailPage({
    compact,
    invitation,
    docs,
    qa,
    onBack,
    onDownload,
    onAsk,
}: {
    compact: boolean;
    invitation: Invitation;
    docs: DocRow[];
    qa: QAThread[];
    onBack: () => void;
    onDownload: (docId: string) => void;
    onAsk: (q: string) => void;
}) {
    const [tab, setTab] = useState<VendorTab>("OVERVIEW");
    const [question, setQuestion] = useState("");

    return (
        <Card className="rounded-3xl border border-black/25 shadow-none">
            <CardContent className="p-6">
                <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-[13px]">
                        <button onClick={onBack} className="inline-flex items-center gap-2 rounded-full border border-black/25 px-3 py-2">
                            <ArrowLeft className="w-4 h-4" />
                            Quay lại
                        </button>
                        <span className="text-black/70">Danh sách thư mời</span>
                        <ChevronRight className="w-4 h-4" />
                        <span className="text-black">Chi tiết</span>
                    </div>
                    <StatusBadge status={invitation.status} />
                </div>

                <div className="mt-5">
                    <SectionTitle
                        icon={<FileDown className="w-5 h-5" />}
                        title={`Chi tiết thư mời – ${invitation.tenderCode}`}
                        desc="Tải hồ sơ mời thầu, gửi câu hỏi làm rõ và theo dõi thông báo."
                        compact={compact}
                    />
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2">
                    <Pill label={`Hạn: ${invitation.deadline}`} />
                    <Pill label={`Đơn vị mời: ${invitation.org}`} />
                </div>

                <Separator className="my-6 bg-black/15" />

                <div className="flex flex-wrap gap-2">
                    <TabButton active={tab === "OVERVIEW"} onClick={() => setTab("OVERVIEW")}>
                        Tổng quan
                    </TabButton>
                    <TabButton active={tab === "DOCS"} onClick={() => setTab("DOCS")}>
                        Tài liệu
                    </TabButton>
                    <TabButton active={tab === "QA"} onClick={() => setTab("QA")}>
                        Hỏi-đáp
                    </TabButton>
                    <TabButton active={tab === "NOTI"} onClick={() => setTab("NOTI")}>
                        Thông báo
                    </TabButton>
                </div>

                <div className="mt-5">
                    {tab === "OVERVIEW" ? (
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                            <div className="rounded-2xl border border-black/25 p-4">
                                <div className="font-semibold">Thông tin gói</div>
                                <div className="text-[13px] mt-3 space-y-2">
                                    <div>
                                        <span className="text-black/70">Tên gói:</span> {invitation.title}
                                    </div>
                                    <div>
                                        <span className="text-black/70">Thời hạn:</span> {invitation.deadline}
                                    </div>
                                </div>
                            </div>
                            <div className="rounded-2xl border border-black/25 p-4">
                                <div className="font-semibold">Quy tắc</div>
                                <div className="text-[13px] mt-3 space-y-2">
                                    <div>Chỉ tải trong thời gian cho phép.</div>
                                    <div>Tải tài liệu sẽ có watermark theo nhà thầu.</div>
                                    <div>Hỏi-đáp được lưu vết và có thể broadcast làm rõ.</div>
                                </div>
                            </div>
                        </div>
                    ) : null}

                    {tab === "DOCS" ? (
                        <div className="space-y-4">
                            <div className="rounded-2xl border border-black/25 p-4">
                                <div className="font-semibold">Danh sách tài liệu phát hành</div>
                                {!compact ? <div className="text-[13px] mt-2">Tải tài liệu sẽ tự động chèn watermark (tên/email/timestamp).</div> : null}
                            </div>

                            <SimpleTable
                                headers={["Tên tài liệu", "Loại", "Kích thước", "Cập nhật", "Tải"]}
                                rows={docs.map((d) => [
                                    <div key={d.id} className="font-semibold">
                                        {d.name}
                                    </div>,
                                    d.type,
                                    d.size,
                                    d.updatedAt,
                                    <Button size="sm" variant="outline" className="rounded-full border-black/30 text-black" onClick={() => onDownload(d.id)}>
                                        <FileDown className="w-4 h-4 mr-2" />
                                        Tải
                                    </Button>,
                                ])}
                            />
                        </div>
                    ) : null}

                    {tab === "QA" ? (
                        <div className="space-y-4">
                            <div className="rounded-2xl border border-black/25 p-4">
                                <div className="flex items-start justify-between gap-3">
                                    <div>
                                        <div className="font-semibold">Gửi câu hỏi làm rõ</div>
                                        {!compact ? (
                                            <div className="text-[13px] mt-1">
                                                Câu hỏi sẽ được ghi nhận và nội bộ sẽ phản hồi hoặc phát hành văn bản làm rõ.
                                            </div>
                                        ) : null}
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Button
                                            variant="outline"
                                            className="rounded-full border-black/30 text-black"
                                            onClick={() => {
                                                const q = question.trim();
                                                if (!q) return;
                                                onAsk(q);
                                                setQuestion("");
                                            }}
                                        >
                                            Gửi
                                        </Button>
                                    </div>
                                </div>

                                <div className="mt-3">
                                    <Input
                                        value={question}
                                        onChange={(e) => setQuestion(e.target.value)}
                                        placeholder="Nhập câu hỏi..."
                                        className="rounded-2xl border-black/25"
                                    />
                                </div>
                            </div>

                            <div className="rounded-2xl border border-black/25 p-4">
                                <div className="flex items-center gap-2 font-semibold">
                                    <MessageCircleQuestion className="w-4 h-4" />
                                    <span>Lịch sử hỏi-đáp</span>
                                </div>
                                <div className="mt-3 space-y-3">
                                    {qa.length === 0 ? (
                                        <div className="text-[13px]">Chưa có câu hỏi.</div>
                                    ) : (
                                        qa.map((t) => (
                                            <div key={t.id} className="rounded-2xl border border-black/20 p-4">
                                                <div className="text-[13px]">
                                                    <span className="font-semibold">Bạn hỏi:</span> {t.question}
                                                </div>
                                                <div className="text-[12px] text-black/75 mt-2">{t.askedAt}</div>
                                                <Separator className="my-3 bg-black/10" />
                                                {t.answer ? (
                                                    <div className="text-[13px]">
                                                        <span className="font-semibold">Trả lời:</span> {t.answer}
                                                    </div>
                                                ) : (
                                                    <div className="text-[13px]">Đang chờ phản hồi.</div>
                                                )}
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>
                        </div>
                    ) : null}

                    {tab === "NOTI" ? (
                        <div className="rounded-2xl border border-black/25 p-4">
                            <div className="font-semibold">Thông báo</div>
                            <div className="text-[13px] mt-3 space-y-2">
                                <div>2025-12-28 09:10 · Nhận thư mời thầu</div>
                                <div>2025-12-28 10:30 · Nhắc hạn đóng thầu (T-2 ngày)</div>
                                <div>2025-12-28 11:10 · Có cập nhật làm rõ</div>
                            </div>
                        </div>
                    ) : null}
                </div>
            </CardContent>
        </Card>
    );
}

export default function Module03SamplePages() {
    const [mode, setMode] = useState<Mode>("INTERNAL");
    const [compact, setCompact] = useState(false);

    const invitations = useMemo<Invitation[]>(
        () => [
            {
                id: "inv-001",
                tenderCode: "G03-2025-001",
                title: "Mua sắm thiết bị mạng cho chi nhánh",
                org: "Khối CNTT",
                status: "INVITING",
                deadline: "2025-12-30 17:00",
                createdAt: "2025-12-28 08:45",
                vendorsInvited: 6,
                vendorsRead: 4,
                vendorsDownloaded: 3,
            },
            {
                id: "inv-002",
                tenderCode: "G03-2025-002",
                title: "Thuê dịch vụ bảo trì hệ thống core",
                org: "Khối Vận hành",
                status: "CONFIGURING",
                deadline: "2026-01-05 17:00",
                createdAt: "2025-12-28 09:20",
                vendorsInvited: 3,
                vendorsRead: 1,
                vendorsDownloaded: 0,
            },
            {
                id: "inv-003",
                tenderCode: "G03-2025-003",
                title: "Mua phần mềm bản quyền bảo mật",
                org: "Khối CNTT",
                status: "CLOSED",
                deadline: "2025-12-27 17:00",
                createdAt: "2025-12-20 10:00",
                vendorsInvited: 5,
                vendorsRead: 5,
                vendorsDownloaded: 5,
            },
        ],
        [],
    );

    const [selectedId, setSelectedId] = useState<string>("inv-001");
    const [page, setPage] = useState<PageKey>("INTERNAL_LIST");

    const [vendorsByInvite, setVendorsByInvite] = useState<Record<string, VendorRow[]>>({
        "inv-001": [
            {
                id: "v1",
                name: "Công ty ABC",
                email: "abc@vendor.vn",
                eligible: true,
                blacklisted: false,
                sentAt: "2025-12-28 09:10",
                receivedAt: "2025-12-28 09:12",
                readAt: "2025-12-28 09:55",
                downloadedAt: "2025-12-28 10:02",
            },
            {
                id: "v2",
                name: "Công ty DEF",
                email: "def@vendor.vn",
                eligible: true,
                blacklisted: false,
                sentAt: "2025-12-28 09:10",
                receivedAt: "2025-12-28 09:13",
                readAt: "2025-12-28 10:05",
            },
            {
                id: "v3",
                name: "Công ty GHI",
                email: "ghi@vendor.vn",
                eligible: false,
                blacklisted: false,
                sentAt: "2025-12-28 09:10",
            },
            {
                id: "v4",
                name: "Công ty JKL",
                email: "jkl@vendor.vn",
                eligible: true,
                blacklisted: true,
                sentAt: "2025-12-28 09:10",
            },
        ],
        "inv-002": [
            {
                id: "v5",
                name: "Công ty MNO",
                email: "mno@vendor.vn",
                eligible: true,
                blacklisted: false,
                sentAt: "2025-12-28 09:30",
            },
        ],
        "inv-003": [],
    });

    const docs = useMemo<DocRow[]>(
        () => [
            {
                id: "d1",
                name: "HSMT.pdf",
                type: "PDF",
                size: "4.2 MB",
                updatedAt: "2025-12-28 08:30",
            },
            {
                id: "d2",
                name: "BOQ.xlsx",
                type: "XLSX",
                size: "820 KB",
                updatedAt: "2025-12-28 08:31",
            },
            {
                id: "d3",
                name: "Yêu_cầu_kỹ_thuật.docx",
                type: "DOCX",
                size: "1.1 MB",
                updatedAt: "2025-12-28 08:32",
            },
        ],
        [],
    );

    const [qaByInvite, setQaByInvite] = useState<Record<string, QAThread[]>>({
        "inv-001": [
            {
                id: "q1",
                fromVendor: "Công ty DEF",
                question: "Xin làm rõ thời gian bảo hành tối thiểu?",
                askedAt: "2025-12-28 10:10",
                answer: "Bảo hành tối thiểu 12 tháng theo HSMT mục 2.4.",
                answeredAt: "2025-12-28 10:45",
                isBroadcasted: true,
            },
        ],
        "inv-002": [],
        "inv-003": [],
    });

    const selectedInvitation = useMemo(() => invitations.find((x) => x.id === selectedId)!, [invitations, selectedId]);

    const selectedVendors = vendorsByInvite[selectedId] ?? [];
    const selectedQA = qaByInvite[selectedId] ?? [];

    const openInternalDetail = (id: string) => {
        setSelectedId(id);
        setPage("INTERNAL_DETAIL");
        setMode("INTERNAL");
    };

    const openVendorDetail = (id: string) => {
        setSelectedId(id);
        setPage("VENDOR_DETAIL");
        setMode("VENDOR");
    };

    const goInternalList = () => {
        setPage("INTERNAL_LIST");
        setMode("INTERNAL");
    };

    const goVendorList = () => {
        setPage("VENDOR_LIST");
        setMode("VENDOR");
    };

    // Auto switch page with mode
    React.useEffect(() => {
        if (mode === "INTERNAL") {
            setPage((p) => (p.startsWith("VENDOR") ? "INTERNAL_LIST" : p));
        } else {
            setPage((p) => (p.startsWith("INTERNAL") ? "VENDOR_LIST" : p));
        }
    }, [mode]);

    return (
        <AppShell mode={mode} setMode={setMode} compact={compact} setCompact={setCompact}>
            {mode === "INTERNAL" ? (
                page === "INTERNAL_LIST" ? (
                    <InternalListPage compact={compact} invitations={invitations} onOpen={openInternalDetail} />
                ) : (
                    <InternalDetailPage
                        compact={compact}
                        invitation={selectedInvitation}
                        vendors={selectedVendors}
                        docs={docs}
                        qa={selectedQA}
                        onBack={goInternalList}
                        onUpdateVendor={(next) => setVendorsByInvite((m) => ({ ...m, [selectedId]: next }))}
                        onUpdateQA={(next) => setQaByInvite((m) => ({ ...m, [selectedId]: next }))}
                    />
                )
            ) : page === "VENDOR_LIST" ? (
                <VendorListPage compact={compact} invitations={invitations.filter((i) => i.status !== "CONFIGURING")} onOpen={openVendorDetail} />
            ) : (
                <VendorDetailPage
                    compact={compact}
                    invitation={selectedInvitation}
                    docs={docs}
                    qa={selectedQA.filter((t) => t.fromVendor === "Bạn" || true)}
                    onBack={goVendorList}
                    onDownload={(docId) => {
                        alert(`Demo: tải ${docId}. Watermark sẽ được chèn theo thông tin nhà thầu.`);
                    }}
                    onAsk={(q) => {
                        const next: QAThread[] = [
                            {
                                id: String(Date.now()),
                                fromVendor: "Bạn",
                                question: q,
                                askedAt: "2025-12-28 11:20",
                            },
                            ...selectedQA,
                        ];
                        setQaByInvite((m) => ({ ...m, [selectedId]: next }));
                    }}
                />
            )}
        </AppShell>
    );
}
