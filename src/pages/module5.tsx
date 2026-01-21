import React, { useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import { FileText, FolderArchive, ArrowLeft, ShieldCheck, Clock, Send, CheckCircle2 } from "lucide-react";

/**
 * DTMSHH - Module 05 (Đóng thầu & Mở thầu)
 * Demo UI for Internal Portal (tổ mở thầu / cán bộ đấu thầu)
 *
 * Note: Đây là demo UI + mock data để preview. Khi tích hợp thật:
 * - Thay mock state bằng API calls
 * - Áp dụng phân quyền theo SSO + role-permission
 * - Kết nối DMS / Notification / (tuỳ chọn) VOffice
 */

type TenderPackageStatus = "CONFIGURING" | "INVITING" | "CLOSED" | "OPENING" | "OPENED";

type VendorSubmissionStatus = "LOCKED" | "INVALID" | "MISSING_DOC";

type Vendor = {
    id: string;
    name: string;
    taxCode?: string;
    submissionAt: string; // ISO
    status: VendorSubmissionStatus;
    bidPrice?: number;
    hasZipReady?: boolean;
};

type TenderPackage = {
    id: string;
    code: string;
    name: string;
    closeAt: string;
    openAt: string;
    status: TenderPackageStatus;
    committee: string[];
    vendors: Vendor[];
};

type OpeningMinutes = {
    id: string;
    version: number;
    issuedAt?: string;
    signed?: boolean;
    signMode?: "E-SIGN" | "UPLOAD_SCAN";
    sentToVendors?: boolean;
    sendLog: { to: string; at: string; status: "SENT" | "FAILED" }[];
};

type Route = { name: "list" } | { name: "session"; packageId: string } | { name: "minutes"; packageId: string };

function formatDateTime(iso: string) {
    const d = new Date(iso);
    return d.toLocaleString();
}

function money(n?: number) {
    if (n == null) return "—";
    return new Intl.NumberFormat(undefined, { maximumFractionDigits: 0 }).format(n) + " VND";
}

function StatusBadge({ status }: { status: TenderPackageStatus }) {
    const label: Record<TenderPackageStatus, string> = {
        CONFIGURING: "Đang cấu hình",
        INVITING: "Đang mời thầu",
        CLOSED: "Đã đóng thầu",
        OPENING: "Đang mở thầu",
        OPENED: "Đã mở thầu",
    };
    const variant: any = status === "OPENED" ? "default" : status === "OPENING" ? "secondary" : status === "CLOSED" ? "outline" : "secondary";
    return (
        <Badge variant={variant} className="rounded-full">
            {label[status]}
        </Badge>
    );
}

function VendorStatusBadge({ status }: { status: VendorSubmissionStatus }) {
    const map: Record<VendorSubmissionStatus, { text: string; variant: any }> = {
        LOCKED: { text: "Hồ sơ hợp lệ (đã khóa)", variant: "secondary" },
        INVALID: { text: "Không hợp lệ", variant: "destructive" },
        MISSING_DOC: { text: "Thiếu tài liệu", variant: "outline" },
    };
    return (
        <Badge variant={map[status].variant} className="rounded-full">
            {map[status].text}
        </Badge>
    );
}

function PageShell({ route, onNavigate, children }: { route: Route; onNavigate: (r: Route) => void; children: React.ReactNode }) {
    const title =
        route.name === "list"
            ? "Module 05 · Danh sách gói chờ mở thầu"
            : route.name === "session"
              ? "Module 05 · Phiên mở thầu"
              : "Module 05 · Biên bản mở thầu";

    return (
        <div className="min-h-screen bg-background">
            <div className="mx-auto max-w-6xl px-4 py-6">
                <div className="flex items-center gap-3">
                    {(route.name === "session" || route.name === "minutes") && (
                        <Button variant="ghost" size="icon" onClick={() => onNavigate({ name: "list" })}>
                            <ArrowLeft className="h-5 w-5" />
                        </Button>
                    )}
                    <div className="flex-1">
                        <div className="text-xl font-semibold">{title}</div>
                        <div className="text-sm text-muted-foreground">Internal Portal (SHB) · Vai trò: Tổ mở thầu / Cán bộ đấu thầu</div>
                    </div>
                    <div className="hidden md:flex items-center gap-2">
                        <Badge variant="outline" className="rounded-full">
                            SSO
                        </Badge>
                        <Badge variant="outline" className="rounded-full">
                            DMS
                        </Badge>
                        <Badge variant="outline" className="rounded-full">
                            Notification
                        </Badge>
                        <Badge variant="outline" className="rounded-full">
                            (Tuỳ chọn) VOffice
                        </Badge>
                    </div>
                </div>

                <Separator className="my-5" />

                <div className="grid grid-cols-1 gap-4 md:grid-cols-[240px_1fr]">
                    <Card className="md:sticky md:top-6 h-fit">
                        <CardHeader className="pb-2">
                            <CardTitle className="text-base">Sitemap · Module 05</CardTitle>
                        </CardHeader>
                        <CardContent className="text-sm">
                            <div className="space-y-2">
                                <NavItem active={route.name === "list"} onClick={() => onNavigate({ name: "list" })}>
                                    1) Danh sách gói chờ mở thầu
                                </NavItem>
                                <NavItem active={route.name === "session"} disabled={route.name === "list"}>
                                    2) Phiên mở thầu
                                </NavItem>
                                <NavItem active={route.name === "minutes"} disabled={route.name === "list"}>
                                    3) Biên bản mở thầu
                                </NavItem>
                            </div>
                            <Separator className="my-4" />
                            <div className="text-muted-foreground">
                                Trạng thái chính: <b>CLOSED → OPENING → OPENED</b>.
                            </div>
                        </CardContent>
                    </Card>

                    <div className="space-y-4">{children}</div>
                </div>
            </div>
        </div>
    );
}

function NavItem({ active, disabled, onClick, children }: { active?: boolean; disabled?: boolean; onClick?: () => void; children: React.ReactNode }) {
    return (
        <button
            className={`w-full text-left rounded-xl px-3 py-2 transition ${
                active ? "bg-muted" : "hover:bg-muted/60"
            } ${disabled ? "opacity-50 cursor-not-allowed" : ""}`}
            onClick={disabled ? undefined : onClick}
        >
            {children}
        </button>
    );
}

function buildMockPackages(): TenderPackage[] {
    return [
        {
            id: "p1",
            code: "GT-2025-001",
            name: "Mua sắm laptop cho khối CNTT",
            closeAt: new Date(Date.now() - 1000 * 60 * 60).toISOString(),
            openAt: new Date(Date.now() + 1000 * 60 * 10).toISOString(),
            status: "CLOSED",
            committee: ["Nguyễn Văn A", "Trần Thị B", "Lê Văn C"],
            vendors: [
                {
                    id: "v1",
                    name: "Công ty ABC",
                    taxCode: "0101234567",
                    submissionAt: new Date(Date.now() - 1000 * 60 * 70).toISOString(),
                    status: "LOCKED",
                    bidPrice: 2450000000,
                    hasZipReady: true,
                },
                {
                    id: "v2",
                    name: "Công ty DEF",
                    taxCode: "0107654321",
                    submissionAt: new Date(Date.now() - 1000 * 60 * 62).toISOString(),
                    status: "MISSING_DOC",
                    bidPrice: 2390000000,
                    hasZipReady: true,
                },
                {
                    id: "v3",
                    name: "Công ty GHI",
                    submissionAt: new Date(Date.now() - 1000 * 60 * 58).toISOString(),
                    status: "INVALID",
                    hasZipReady: false,
                },
            ],
        },
        {
            id: "p2",
            code: "GT-2025-002",
            name: "Mua sắm thiết bị mạng chi nhánh",
            closeAt: new Date(Date.now() + 1000 * 60 * 90).toISOString(),
            openAt: new Date(Date.now() + 1000 * 60 * 120).toISOString(),
            status: "INVITING",
            committee: ["Phạm Văn D", "Đỗ Thị E"],
            vendors: [],
        },
        {
            id: "p3",
            code: "GT-2025-003",
            name: "Dịch vụ bảo trì hệ thống",
            closeAt: new Date(Date.now() - 1000 * 60 * 240).toISOString(),
            openAt: new Date(Date.now() - 1000 * 60 * 180).toISOString(),
            status: "OPENED",
            committee: ["Nguyễn Văn A", "Trần Thị B"],
            vendors: [
                {
                    id: "v4",
                    name: "Công ty Service One",
                    submissionAt: new Date(Date.now() - 1000 * 60 * 260).toISOString(),
                    status: "LOCKED",
                    bidPrice: 850000000,
                    hasZipReady: true,
                },
            ],
        },
    ];
}

export default function Module05Demo() {
    const [route, setRoute] = useState<Route>({ name: "list" });

    const [packages, setPackages] = useState<TenderPackage[]>(() => buildMockPackages());
    const [minutesByPackage, setMinutesByPackage] = useState<Record<string, OpeningMinutes>>(() => ({
        p3: {
            id: "m1",
            version: 2,
            issuedAt: new Date(Date.now() - 1000 * 60 * 170).toISOString(),
            signed: true,
            signMode: "E-SIGN",
            sentToVendors: true,
            sendLog: [{ to: "Công ty Service One", at: new Date(Date.now() - 1000 * 60 * 168).toISOString(), status: "SENT" }],
        },
    }));

    const currentPackage = useMemo(() => {
        if (route.name === "session" || route.name === "minutes") {
            return packages.find((p) => p.id === route.packageId);
        }
        return undefined;
    }, [route, packages]);

    const ensureMinutes = (packageId: string) => {
        setMinutesByPackage((prev) => {
            if (prev[packageId]) return prev;
            return {
                ...prev,
                [packageId]: {
                    id: "m-" + packageId,
                    version: 1,
                    signed: false,
                    sentToVendors: false,
                    sendLog: [],
                },
            };
        });
    };

    const updatePackage = (packageId: string, patch: Partial<TenderPackage>) => {
        setPackages((prev) => prev.map((p) => (p.id === packageId ? { ...p, ...patch } : p)));
    };

    const markMinutes = (packageId: string, patch: Partial<OpeningMinutes>) => {
        setMinutesByPackage((prev) => {
            const cur = prev[packageId] ?? { id: "m-" + packageId, version: 1, signed: false, sentToVendors: false, sendLog: [] };
            return { ...prev, [packageId]: { ...cur, ...patch } };
        });
    };

    return (
        <PageShell route={route} onNavigate={setRoute}>
            {route.name === "list" && (
                <OpeningListPage
                    packages={packages}
                    onOpenSession={(id) => {
                        setRoute({ name: "session", packageId: id });
                    }}
                />
            )}

            {route.name === "session" && currentPackage && (
                <OpeningSessionPage
                    pkg={currentPackage}
                    onGoMinutes={() => {
                        ensureMinutes(currentPackage.id);
                        setRoute({ name: "minutes", packageId: currentPackage.id });
                    }}
                    onStartOpening={() => updatePackage(currentPackage.id, { status: "OPENING" })}
                    onCompleteOpening={() => updatePackage(currentPackage.id, { status: "OPENED" })}
                />
            )}

            {route.name === "minutes" && currentPackage && (
                <OpeningMinutesPage
                    pkg={currentPackage}
                    minutes={minutesByPackage[currentPackage.id]}
                    onBackToSession={() => setRoute({ name: "session", packageId: currentPackage.id })}
                    onGenerate={() =>
                        markMinutes(currentPackage.id, {
                            version: (minutesByPackage[currentPackage.id]?.version ?? 1) + 1,
                        })
                    }
                    onSign={(mode) =>
                        markMinutes(currentPackage.id, {
                            signed: true,
                            signMode: mode,
                        })
                    }
                    onIssue={() =>
                        markMinutes(currentPackage.id, {
                            issuedAt: new Date().toISOString(),
                        })
                    }
                    onSend={() => {
                        const toList = currentPackage.vendors.map((v) => v.name);
                        const now = new Date().toISOString();
                        markMinutes(currentPackage.id, {
                            sentToVendors: true,
                            sendLog: [
                                ...(minutesByPackage[currentPackage.id]?.sendLog ?? []),
                                ...toList.map((to) => ({ to, at: now, status: "SENT" as const })),
                            ],
                        });
                    }}
                />
            )}

            {(route.name === "session" || route.name === "minutes") && !currentPackage && (
                <Card>
                    <CardContent className="py-10 text-center text-muted-foreground">Không tìm thấy gói thầu.</CardContent>
                </Card>
            )}
        </PageShell>
    );
}

function OpeningListPage({ packages, onOpenSession }: { packages: TenderPackage[]; onOpenSession: (id: string) => void }) {
    const [q, setQ] = useState("");
    const [onlyClosed, setOnlyClosed] = useState(true);

    const filtered = useMemo(() => {
        return packages
            .filter((p) => (onlyClosed ? p.status === "CLOSED" || p.status === "OPENING" || p.status === "OPENED" : true))
            .filter((p) => {
                const s = (p.code + " " + p.name).toLowerCase();
                return s.includes(q.trim().toLowerCase());
            })
            .sort((a, b) => (a.openAt < b.openAt ? -1 : 1));
    }, [packages, q, onlyClosed]);

    return (
        <Card>
            <CardHeader className="pb-3">
                <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                    <div>
                        <CardTitle className="text-base">Gói thầu liên quan đến mở thầu</CardTitle>
                        <div className="text-sm text-muted-foreground">
                            Hệ thống sẽ tự động đóng thầu theo thời điểm; tổ mở thầu chỉ thao tác khi gói đã <b>Đã đóng thầu</b>.
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Tìm theo mã / tên gói…" className="w-[240px]" />
                        <div className="flex items-center gap-2 rounded-xl border px-3 py-2">
                            <Checkbox checked={onlyClosed} onCheckedChange={(v) => setOnlyClosed(Boolean(v))} />
                            <span className="text-sm">Ưu tiên gói đã đóng</span>
                        </div>
                    </div>
                </div>
            </CardHeader>
            <CardContent>
                <div className="grid gap-3">
                    {filtered.map((p) => (
                        <Card key={p.id} className="rounded-2xl">
                            <CardContent className="p-4">
                                <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                                    <div className="min-w-0">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <div className="font-semibold">{p.code}</div>
                                            <StatusBadge status={p.status} />
                                            <Badge variant="outline" className="rounded-full">
                                                {p.vendors.length} NCC nộp
                                            </Badge>
                                        </div>
                                        <div className="mt-1 truncate text-sm text-muted-foreground">{p.name}</div>
                                        <div className="mt-2 flex flex-wrap gap-3 text-sm">
                                            <div className="inline-flex items-center gap-2 text-muted-foreground">
                                                <Clock className="h-4 w-4" /> Đóng thầu: {formatDateTime(p.closeAt)}
                                            </div>
                                            <div className="inline-flex items-center gap-2 text-muted-foreground">
                                                <ShieldCheck className="h-4 w-4" /> Mở thầu: {formatDateTime(p.openAt)}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Button
                                            variant={p.status === "CLOSED" || p.status === "OPENING" || p.status === "OPENED" ? "default" : "secondary"}
                                            onClick={() => onOpenSession(p.id)}
                                        >
                                            Vào phiên mở thầu
                                        </Button>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    ))}

                    {filtered.length === 0 && <div className="py-10 text-center text-muted-foreground">Không có dữ liệu phù hợp.</div>}
                </div>
            </CardContent>
        </Card>
    );
}

function OpeningSessionPage({
    pkg,
    onGoMinutes,
    onStartOpening,
    onCompleteOpening,
}: {
    pkg: TenderPackage;
    onGoMinutes: () => void;
    onStartOpening: () => void;
    onCompleteOpening: () => void;
}) {
    const canStart = pkg.status === "CLOSED";
    const canComplete = pkg.status === "OPENING";

    const validVendors = pkg.vendors.filter((v) => v.status === "LOCKED");

    return (
        <div className="space-y-4">
            <Card>
                <CardHeader className="pb-3">
                    <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                        <div>
                            <CardTitle className="text-base">Phiên mở thầu · {pkg.code}</CardTitle>
                            <div className="text-sm text-muted-foreground">{pkg.name}</div>
                        </div>
                        <div className="flex items-center gap-2">
                            <StatusBadge status={pkg.status} />
                            <Button variant="outline" onClick={onGoMinutes}>
                                <FileText className="mr-2 h-4 w-4" /> Biên bản mở thầu
                            </Button>
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="space-y-3">
                    <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                        <Info label="Đóng thầu" value={formatDateTime(pkg.closeAt)} />
                        <Info label="Mở thầu (theo cấu hình)" value={formatDateTime(pkg.openAt)} />
                        <Info label="Tổ mở thầu" value={pkg.committee.join(", ") || "—"} />
                    </div>

                    <Separator />

                    <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                        <div className="text-sm text-muted-foreground">
                            Danh sách HSDT (bản hiệu lực cuối) – hiển thị theo cấu hình, dữ liệu sau đóng thầu phải ở trạng thái <b>LOCKED</b>.
                        </div>
                        <div className="flex items-center gap-2">
                            <Dialog>
                                <DialogTrigger asChild>
                                    <Button disabled={!canStart}>
                                        <CheckCircle2 className="mr-2 h-4 w-4" /> Xác nhận mở thầu
                                    </Button>
                                </DialogTrigger>
                                <DialogContent className="sm:max-w-[520px]">
                                    <DialogHeader>
                                        <DialogTitle>Xác nhận bắt đầu mở thầu</DialogTitle>
                                    </DialogHeader>
                                    <div className="text-sm text-muted-foreground">
                                        Hành động này sẽ ghi nhận log người mở thầu và thời điểm mở. Sau khi mở thầu, hệ thống sẽ hiển thị danh sách hồ sơ hợp
                                        lệ và cho phép sinh biên bản mở thầu.
                                    </div>
                                    <DialogFooter>
                                        <Button onClick={onStartOpening}>Bắt đầu</Button>
                                    </DialogFooter>
                                </DialogContent>
                            </Dialog>

                            <Button variant="secondary" disabled={!canComplete} onClick={onCompleteOpening}>
                                Hoàn tất mở thầu
                            </Button>
                        </div>
                    </div>

                    <ScrollArea className="h-[360px] rounded-2xl border">
                        <div className="p-3 space-y-2">
                            {pkg.vendors.length === 0 && <div className="py-10 text-center text-muted-foreground">Chưa có NCC nộp hồ sơ.</div>}

                            {pkg.vendors.map((v) => (
                                <div key={v.id} className="rounded-2xl border p-3">
                                    <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                                        <div className="min-w-0">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <div className="font-semibold">{v.name}</div>
                                                {v.taxCode && (
                                                    <Badge variant="outline" className="rounded-full">
                                                        MST: {v.taxCode}
                                                    </Badge>
                                                )}
                                                <VendorStatusBadge status={v.status} />
                                            </div>
                                            <div className="mt-1 text-sm text-muted-foreground">
                                                Timestamp nộp: <b>{formatDateTime(v.submissionAt)}</b> · Giá dự thầu: <b>{money(v.bidPrice)}</b>
                                            </div>
                                        </div>
                                        <div className="flex flex-wrap items-center gap-2">
                                            <Button variant="outline" disabled={!v.hasZipReady}>
                                                <FolderArchive className="mr-2 h-4 w-4" /> Xuất ZIP
                                            </Button>
                                            <Button variant="secondary">Xem checklist</Button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </ScrollArea>

                    <Separator />

                    <Card className="rounded-2xl">
                        <CardContent className="p-4">
                            <div className="text-sm">
                                <b>Tóm tắt nhanh</b>
                                <div className="mt-2 grid grid-cols-1 gap-2 md:grid-cols-3">
                                    <SummaryChip label="Tổng NCC nộp" value={pkg.vendors.length} />
                                    <SummaryChip label="Hợp lệ (LOCKED)" value={validVendors.length} />
                                    <SummaryChip label="Thiếu/lỗi" value={pkg.vendors.length - validVendors.length} />
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </CardContent>
            </Card>

            <Card>
                <CardHeader className="pb-3">
                    <CardTitle className="text-base">Drill-down phục vụ Module 06</CardTitle>
                </CardHeader>
                <CardContent className="text-sm text-muted-foreground">
                    Sau khi trạng thái chuyển sang <b>OPENED</b>, dữ liệu trích xuất (opening extract) sẽ là đầu vào để khởi tạo phiên chấm thầu tại Module 06.
                </CardContent>
            </Card>
        </div>
    );
}

function OpeningMinutesPage({
    pkg,
    minutes,
    onBackToSession,
    onGenerate,
    onSign,
    onIssue,
    onSend,
}: {
    pkg: TenderPackage;
    minutes?: OpeningMinutes;
    onBackToSession: () => void;
    onGenerate: () => void;
    onSign: (mode: "E-SIGN" | "UPLOAD_SCAN") => void;
    onIssue: () => void;
    onSend: () => void;
}) {
    const m = minutes ?? { id: "m-" + pkg.id, version: 1, signed: false, sentToVendors: false, sendLog: [] };

    return (
        <Card>
            <CardHeader className="pb-3">
                <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                    <div>
                        <CardTitle className="text-base">Biên bản mở thầu · {pkg.code}</CardTitle>
                        <div className="text-sm text-muted-foreground">Quản lý phiên bản · Lưu vào DMS · (Tuỳ chọn) trình ký VOffice</div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                        <Button variant="ghost" onClick={onBackToSession}>
                            <ArrowLeft className="mr-2 h-4 w-4" /> Quay lại phiên mở thầu
                        </Button>
                        <Badge variant="outline" className="rounded-full">
                            Version: v{m.version}
                        </Badge>
                        <Badge variant={m.signed ? "default" : "secondary"} className="rounded-full">
                            {m.signed ? "Đã ký" : "Chưa ký"}
                        </Badge>
                        <Badge variant={m.issuedAt ? "default" : "secondary"} className="rounded-full">
                            {m.issuedAt ? "Đã phát hành" : "Chưa phát hành"}
                        </Badge>
                    </div>
                </div>
            </CardHeader>

            <CardContent className="space-y-4">
                <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                    <Info label="Thời điểm đóng thầu" value={formatDateTime(pkg.closeAt)} />
                    <Info label="Thời điểm mở thầu" value={formatDateTime(pkg.openAt)} />
                    <Info label="Tổ mở thầu" value={pkg.committee.join(", ") || "—"} />
                </div>

                <Separator />

                <Tabs defaultValue="preview">
                    <TabsList className="rounded-2xl">
                        <TabsTrigger value="preview">Preview biên bản</TabsTrigger>
                        <TabsTrigger value="sendlog">Lịch sử gửi</TabsTrigger>
                        <TabsTrigger value="config">Cấu hình trích xuất</TabsTrigger>
                    </TabsList>

                    <TabsContent value="preview" className="mt-4">
                        <Card className="rounded-2xl">
                            <CardContent className="p-4 space-y-3">
                                <div className="text-sm text-muted-foreground">
                                    (Demo) Nội dung sẽ được sinh từ template Word/PDF theo dữ liệu phiên mở thầu.
                                </div>
                                <div className="rounded-2xl border p-4">
                                    <div className="text-lg font-semibold">BIÊN BẢN MỞ THẦU</div>
                                    <div className="mt-1 text-sm text-muted-foreground">
                                        Mã gói: {pkg.code} · {pkg.name}
                                    </div>
                                    <Separator className="my-3" />
                                    <div className="text-sm">
                                        <div>
                                            <b>1. Thời gian</b>: {formatDateTime(pkg.openAt)}
                                        </div>
                                        <div className="mt-2">
                                            <b>2. Thành phần tổ mở thầu</b>: {pkg.committee.join(", ")}
                                        </div>
                                        <div className="mt-2">
                                            <b>3. Danh sách NCC nộp hồ sơ</b>:
                                        </div>
                                        <ul className="mt-2 list-disc pl-6">
                                            {pkg.vendors.map((v) => (
                                                <li key={v.id}>
                                                    {v.name} — Timestamp: {formatDateTime(v.submissionAt)} — Giá: {money(v.bidPrice)}
                                                </li>
                                            ))}
                                        </ul>
                                        <div className="mt-3">
                                            <b>4. Kết luận</b>: Biên bản được lập và lưu trữ theo quy định; dữ liệu chuyển sang Module 06.
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="sendlog" className="mt-4">
                        <Card className="rounded-2xl">
                            <CardContent className="p-4">
                                {m.sendLog.length === 0 ? (
                                    <div className="py-10 text-center text-muted-foreground">Chưa có lịch sử gửi.</div>
                                ) : (
                                    <div className="space-y-2">
                                        {m.sendLog.map((x, idx) => (
                                            <div key={idx} className="flex items-center justify-between rounded-2xl border p-3">
                                                <div className="min-w-0">
                                                    <div className="font-medium truncate">{x.to}</div>
                                                    <div className="text-sm text-muted-foreground">{formatDateTime(x.at)}</div>
                                                </div>
                                                <Badge variant={x.status === "SENT" ? "default" : "destructive"} className="rounded-full">
                                                    {x.status}
                                                </Badge>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="config" className="mt-4">
                        <Card className="rounded-2xl">
                            <CardContent className="p-4 space-y-3">
                                <div className="text-sm text-muted-foreground">
                                    (Gợi ý) Cấu hình các trường dữ liệu được phép hiển thị khi mở thầu và được trích xuất để chuyển Module 06.
                                </div>
                                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                                    <div className="rounded-2xl border p-3">
                                        <div className="font-medium">Trường hiển thị</div>
                                        <div className="mt-2 space-y-2 text-sm">
                                            <div className="flex items-center gap-2">
                                                <Checkbox defaultChecked /> Tên NCC
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <Checkbox defaultChecked /> Timestamp nộp
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <Checkbox defaultChecked /> Tài liệu chính
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <Checkbox /> Giá dự thầu (nếu cấu hình)
                                            </div>
                                        </div>
                                    </div>
                                    <div className="rounded-2xl border p-3">
                                        <div className="font-medium">Template biên bản</div>
                                        <div className="mt-2 text-sm text-muted-foreground">Template theo loại gói/thủ tục; quản lý version trong DMS.</div>
                                        <div className="mt-3 flex gap-2">
                                            <Button variant="secondary">Chọn template</Button>
                                            <Button variant="outline">Xem lịch sử</Button>
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>
                </Tabs>

                <Separator />

                <div className="flex flex-wrap items-center gap-2">
                    <Button onClick={onGenerate}>
                        <FileText className="mr-2 h-4 w-4" /> Sinh lại biên bản
                    </Button>

                    <Dialog>
                        <DialogTrigger asChild>
                            <Button variant="secondary" disabled={m.signed}>
                                <ShieldCheck className="mr-2 h-4 w-4" /> Ký / Upload scan
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="sm:max-w-[520px]">
                            <DialogHeader>
                                <DialogTitle>Ký biên bản</DialogTitle>
                            </DialogHeader>
                            <div className="text-sm text-muted-foreground">
                                Tuỳ chính sách SHB: ký điện tử hoặc upload bản scan ký tay. (Tuỳ chọn) trình ký qua VOffice.
                            </div>
                            <DialogFooter>
                                <Button variant="outline" onClick={() => onSign("UPLOAD_SCAN")}>
                                    Upload scan
                                </Button>
                                <Button onClick={() => onSign("E-SIGN")}>Ký điện tử</Button>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>

                    <Button variant="outline" onClick={onIssue} disabled={!m.signed || !!m.issuedAt}>
                        Phát hành
                    </Button>

                    <Button variant="default" onClick={onSend} disabled={!m.issuedAt}>
                        <Send className="mr-2 h-4 w-4" /> Gửi NCC
                    </Button>

                    <Button variant="ghost" className="ml-auto">
                        Download PDF
                    </Button>
                </div>

                {m.issuedAt && (
                    <div className="rounded-2xl border p-3 text-sm">
                        <b>Đã phát hành:</b> {formatDateTime(m.issuedAt)} · <b>Đã gửi NCC:</b> {m.sentToVendors ? "Có" : "Chưa"}
                    </div>
                )}
            </CardContent>
        </Card>
    );
}

function Info({ label, value }: { label: string; value: string }) {
    return (
        <div className="rounded-2xl border p-3">
            <div className="text-xs text-muted-foreground">{label}</div>
            <div className="mt-1 font-medium">{value}</div>
        </div>
    );
}

function SummaryChip({ label, value }: { label: string; value: number }) {
    return (
        <div className="rounded-2xl bg-muted px-3 py-2">
            <div className="text-xs text-muted-foreground">{label}</div>
            <div className="text-lg font-semibold">{value}</div>
        </div>
    );
}
