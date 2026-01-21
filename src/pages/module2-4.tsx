import React, { useMemo, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CheckCircle2, ClipboardCheck, FileText, HandCoins, PackageCheck, Send, ShoppingCart, Store, Truck, XCircle } from "lucide-react";

/**
 * DTMSHH – Module 02 – DIRECT_PURCHASE flow
 * M2-D: HĐNT / Đặt hàng (PO) – chọn NCC, tạo đơn, nghiệm thu, trình ký
 * (Mock UI để preview, chưa gắn API/DMS/VOffice)
 */

type ApprovalStatus = "DRAFT" | "IN_PROGRESS" | "SUBMITTED_VOFFICE" | "APPROVED" | "RETURNED" | "REJECTED";

type Supplier = {
    id: string;
    name: string;
    taxCode?: string;
    email?: string;
    phone?: string;
    address?: string;
    rating?: number; // 1..5
};

type LineItem = {
    id: string;
    name: string;
    qty: number;
    unit: string;
    unitPrice: number; // VND
};

type DocType = "PO" | "HDNT" | "TTR";

type DocItem = {
    id: string;
    type: DocType;
    title: string;
    version: string;
    status: "DRAFT" | "FINAL";
    path: string;
    updatedAt: string;
};

type Acceptance = {
    id: string;
    date: string;
    result: "PASSED" | "FAILED";
    note?: string;
};

type Audit = { id: string; at: string; actor: string; action: string; detail: string };

function vnd(n: number) {
    return new Intl.NumberFormat("vi-VN").format(n) + " ₫";
}

function statusMeta(status: ApprovalStatus) {
    switch (status) {
        case "DRAFT":
            return { label: "Nháp", variant: "outline" };
        case "IN_PROGRESS":
            return { label: "Đang xử lý", variant: "secondary" };
        case "SUBMITTED_VOFFICE":
            return { label: "Đang trình ký", variant: "secondary" };
        case "APPROVED":
            return { label: "Đã duyệt", variant: "default" };
        case "RETURNED":
            return { label: "Trả lại", variant: "secondary" };
        case "REJECTED":
            return { label: "Không duyệt", variant: "destructive" };
        default:
            return { label: status, variant: "secondary" };
    }
}

const MOCK_SUPPLIERS: Supplier[] = [
    {
        id: "SUP-101",
        name: "Công ty CP Thiết bị Văn phòng X",
        taxCode: "0101122334",
        email: "sales@vendorx.vn",
        phone: "0901 111 222",
        address: "Hà Nội",
        rating: 4.6,
    },
    {
        id: "SUP-203",
        name: "Công ty TNHH Dịch vụ Y",
        taxCode: "0109988221",
        email: "hello@vendory.vn",
        phone: "0902 333 444",
        address: "TP.HCM",
        rating: 4.2,
    },
    {
        id: "SUP-305",
        name: "Công ty CP Giải pháp Z",
        taxCode: "0105566778",
        email: "rfq@vendorz.vn",
        phone: "0903 555 666",
        address: "Đà Nẵng",
        rating: 4.8,
    },
];

export default function M2DirectPurchaseWorkflowPage() {
    // Header (mock)
    const caseId = "CS-00044";
    const prCode = "PR-2025-12-205";
    const caseTitle = "Đặt mua máy in hóa đơn cho phòng giao dịch";

    const [status, setStatus] = useState<ApprovalStatus>("IN_PROGRESS");
    const meta = useMemo(() => statusMeta(status), [status]);

    const [supplierId, setSupplierId] = useState<string>(MOCK_SUPPLIERS[0].id);
    const supplier = useMemo(() => MOCK_SUPPLIERS.find((s) => s.id === supplierId) ?? null, [supplierId]);

    const [note, setNote] = useState<string>("Ưu tiên giao trong 7 ngày, bảo hành tối thiểu 12 tháng.");

    const [items, setItems] = useState<LineItem[]>([
        {
            id: "LI-01",
            name: "Máy in hóa đơn (thermal printer)",
            qty: 10,
            unit: "cái",
            unitPrice: 2_450_000,
        },
    ]);

    const total = useMemo(() => items.reduce((sum, it) => sum + it.qty * it.unitPrice, 0), [items]);

    const [docs, setDocs] = useState<DocItem[]>([]);
    const [acceptances, setAcceptances] = useState<Acceptance[]>([]);
    const [audit, setAudit] = useState<Audit[]>([
        {
            id: "A0",
            at: "2025-12-24 14:20",
            actor: "Người dùng",
            action: "Tạo hồ sơ",
            detail: `${caseId} • ${prCode}`,
        },
    ]);

    // Quick doc generation
    const [dType, setDType] = useState<DocType>("PO");
    const [dTitle, setDTitle] = useState<string>("Đơn đặt hàng");
    const [dVersion, setDVersion] = useState<string>("v0.1");

    // Add item form
    const [iName, setIName] = useState<string>("");
    const [iQty, setIQTy] = useState<string>("1");
    const [iUnit, setIUnit] = useState<string>("cái");
    const [iPrice, setIPrice] = useState<string>("");

    // Acceptance form
    const [aDate, setADate] = useState<string>("2026-01-03");
    const [aResult, setAResult] = useState<Acceptance["result"]>("PASSED");
    const [aNote, setANote] = useState<string>("");

    function pushAudit(actor: string, action: string, detail: string) {
        setAudit((prev) => [
            {
                id: "A" + Math.random().toString(16).slice(2),
                at: new Date().toLocaleString("vi-VN"),
                actor,
                action,
                detail,
            },
            ...prev,
        ]);
    }

    const gate = useMemo(() => {
        const hasSupplier = !!supplierId;
        const hasItems = items.length > 0 && total > 0;
        const hasPODoc = docs.some((d) => d.type === "PO");
        const hasHDNTDoc = docs.some((d) => d.type === "HDNT");
        const hasFinal = docs.some((d) => d.status === "FINAL");
        const canSubmit = status !== "APPROVED" && hasSupplier && hasItems && (hasPODoc || hasHDNTDoc) && hasFinal;

        return {
            hasSupplier,
            hasItems,
            hasPODoc,
            hasHDNTDoc,
            hasFinal,
            canSubmit,
            canPublish: status === "APPROVED",
            warnings: [
                !hasSupplier ? "Chưa chọn nhà cung cấp" : null,
                !hasItems ? "Chưa có danh mục hàng hóa/dịch vụ" : null,
                !(hasPODoc || hasHDNTDoc) ? "Cần có tài liệu PO hoặc HĐNT" : null,
                !hasFinal ? "Cần chốt ít nhất 1 tài liệu FINAL" : null,
            ].filter(Boolean) as string[],
        };
    }, [supplierId, items, total, docs, status]);

    function addItem() {
        const qty = Number(iQty);
        const price = Number(iPrice.replaceAll(",", ""));
        if (!iName.trim() || !Number.isFinite(qty) || qty <= 0 || !Number.isFinite(price) || price <= 0) {
            alert("Vui lòng nhập: Tên + Số lượng + Đơn giá");
            return;
        }
        const it: LineItem = {
            id: "LI-" + Math.random().toString(16).slice(2),
            name: iName.trim(),
            qty,
            unit: iUnit || "cái",
            unitPrice: price,
        };
        setItems((prev) => [it, ...prev]);
        pushAudit("Người dùng", "Thêm hạng mục", `${it.name} • ${it.qty} ${it.unit}`);
        setIName("");
        setIQTy("1");
        setIPrice("");
    }

    function removeItem(id: string) {
        setItems((prev) => prev.filter((x) => x.id !== id));
        pushAudit("Người dùng", "Xóa hạng mục", id);
    }

    function createDocFromTemplate() {
        if (status === "APPROVED") return;
        const id = "DOC-" + Math.random().toString(16).slice(2);
        const title = dTitle || (dType === "PO" ? "Đơn đặt hàng" : dType === "HDNT" ? "Hợp đồng nguyên tắc" : "Tờ trình");
        const version = dVersion || "v0.1";
        const ext = dType === "PO" ? "pdf" : "docx";
        const doc: DocItem = {
            id,
            type: dType,
            title,
            version,
            status: "DRAFT",
            path: `/dms/${caseId}/${dType}_${version}.${ext}`,
            updatedAt: new Date().toLocaleString("vi-VN"),
        };
        setDocs((prev) => [doc, ...prev]);
        pushAudit("Người dùng", "Sinh tài liệu", `${dType} • ${version}`);
    }

    function markFinal(docId: string) {
        setDocs((prev) => prev.map((d) => (d.id === docId ? { ...d, status: "FINAL", updatedAt: new Date().toLocaleString("vi-VN") } : d)));
        pushAudit("Người dùng", "Chốt tài liệu", `FINAL: ${docId}`);
    }

    function submitVOffice() {
        if (!gate.canSubmit) return;
        setStatus("SUBMITTED_VOFFICE");
        pushAudit("Người dùng", "Trình ký VOffice", `Gửi ${docs.filter((d) => d.status === "FINAL").length} tài liệu (FINAL)`);
    }

    function callbackApprove() {
        setStatus("APPROVED");
        pushAudit("VOffice", "Duyệt", "Hồ sơ được phê duyệt");
    }

    function callbackReturn() {
        setStatus("RETURNED");
        pushAudit("VOffice", "Trả lại", "Yêu cầu bổ sung/điều chỉnh");
    }

    function callbackReject() {
        setStatus("REJECTED");
        pushAudit("VOffice", "Không duyệt", "Hồ sơ bị từ chối");
    }

    function addAcceptance() {
        if (!aDate) {
            alert("Vui lòng nhập ngày nghiệm thu");
            return;
        }
        const ac: Acceptance = {
            id: "AC-" + Math.random().toString(16).slice(2),
            date: aDate,
            result: aResult,
            note: aNote || undefined,
        };
        setAcceptances((prev) => [ac, ...prev]);
        pushAudit("Người dùng", "Ghi nhận nghiệm thu", `${aDate} • ${aResult}${aNote ? " • " + aNote : ""}`);
        setANote("");
    }

    return (
        <div className="min-h-[calc(100vh-24px)] bg-background p-4">
            <div className="mx-auto max-w-7xl space-y-4">
                {/* Header */}
                <Card className="rounded-3xl">
                    <CardHeader>
                        <CardTitle className="flex flex-wrap items-center gap-2">
                            <span>DIRECT_PURCHASE • {caseId}</span>
                            <Badge variant="outline" className="rounded-full">
                                PR: {prCode}
                            </Badge>
                            <Badge variant={meta.variant as any} className="rounded-full">
                                {meta.label}
                            </Badge>
                        </CardTitle>
                        <CardDescription>{caseTitle}</CardDescription>
                    </CardHeader>
                    <CardContent className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                            <Badge variant="outline" className="rounded-full">
                                <Store className="mr-2 h-3.5 w-3.5" /> NCC
                            </Badge>
                            <Badge variant="outline" className="rounded-full">
                                <ShoppingCart className="mr-2 h-3.5 w-3.5" /> Hạng mục
                            </Badge>
                            <Badge variant="outline" className="rounded-full">
                                <FileText className="mr-2 h-3.5 w-3.5" /> PO/HĐNT
                            </Badge>
                            <Badge variant="outline" className="rounded-full">
                                <ClipboardCheck className="mr-2 h-3.5 w-3.5" /> Nghiệm thu
                            </Badge>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            <Button className="rounded-2xl" onClick={submitVOffice} disabled={!gate.canSubmit}>
                                <Send className="mr-2 h-4 w-4" /> Trình ký
                            </Button>
                            <Button
                                variant="secondary"
                                className="rounded-2xl"
                                disabled={status !== "SUBMITTED_VOFFICE"}
                                onClick={callbackApprove}
                                title="Demo callback"
                            >
                                <CheckCircle2 className="mr-2 h-4 w-4" /> Duyệt
                            </Button>
                            <Button
                                variant="secondary"
                                className="rounded-2xl"
                                disabled={status !== "SUBMITTED_VOFFICE"}
                                onClick={callbackReturn}
                                title="Demo callback"
                            >
                                Trả lại
                            </Button>
                            <Button
                                variant="destructive"
                                className="rounded-2xl"
                                disabled={status !== "SUBMITTED_VOFFICE"}
                                onClick={callbackReject}
                                title="Demo callback"
                            >
                                <XCircle className="mr-2 h-4 w-4" /> Không duyệt
                            </Button>
                        </div>
                    </CardContent>
                </Card>

                {/* Tabs */}
                <Card className="rounded-3xl">
                    <CardContent className="pt-6">
                        <Tabs defaultValue="supplier" className="w-full">
                            <TabsList className="flex w-full flex-wrap justify-start gap-2 rounded-2xl">
                                <TabsTrigger value="supplier" className="rounded-2xl">
                                    NCC & Hạng mục
                                </TabsTrigger>
                                <TabsTrigger value="docs" className="rounded-2xl">
                                    PO/HĐNT
                                </TabsTrigger>
                                <TabsTrigger value="delivery" className="rounded-2xl">
                                    Giao hàng & Nghiệm thu
                                </TabsTrigger>
                                <TabsTrigger value="approval" className="rounded-2xl">
                                    Gate & Audit
                                </TabsTrigger>
                            </TabsList>

                            {/* Supplier & Items */}
                            <TabsContent value="supplier" className="mt-4 space-y-4">
                                <div className="grid gap-4 lg:grid-cols-12">
                                    <Card className="rounded-3xl lg:col-span-5">
                                        <CardHeader>
                                            <CardTitle className="text-base">Chọn nhà cung cấp</CardTitle>
                                            <CardDescription>Demo chọn từ “Kho NCC”.</CardDescription>
                                        </CardHeader>
                                        <CardContent className="space-y-3">
                                            <Select
                                                value={supplierId}
                                                onValueChange={(v) => {
                                                    setSupplierId(v);
                                                    pushAudit("Người dùng", "Chọn NCC", v);
                                                }}
                                            >
                                                <SelectTrigger className="rounded-2xl" disabled={status === "APPROVED"}>
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {MOCK_SUPPLIERS.map((s) => (
                                                        <SelectItem key={s.id} value={s.id}>
                                                            {s.name}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>

                                            <div className="rounded-2xl border p-3">
                                                <div className="text-xs text-muted-foreground">Thông tin NCC</div>
                                                <div className="mt-1 text-sm font-semibold flex items-center gap-2">
                                                    <Store className="h-4 w-4" /> {supplier?.name ?? "—"}
                                                </div>
                                                <div className="mt-2 text-xs text-muted-foreground space-y-1">
                                                    <div>MST: {supplier?.taxCode ?? "—"}</div>
                                                    <div>Email: {supplier?.email ?? "—"}</div>
                                                    <div>Điện thoại: {supplier?.phone ?? "—"}</div>
                                                    <div>Địa chỉ: {supplier?.address ?? "—"}</div>
                                                    <div>Rating: {supplier?.rating ?? "—"}</div>
                                                </div>
                                            </div>

                                            <div className="grid gap-2">
                                                <div className="text-sm font-medium">Ghi chú yêu cầu</div>
                                                <Textarea
                                                    className="rounded-2xl"
                                                    value={note}
                                                    onChange={(e) => setNote(e.target.value)}
                                                    disabled={status === "APPROVED"}
                                                />
                                            </div>

                                            <Button
                                                variant="secondary"
                                                className="rounded-2xl"
                                                disabled={status === "APPROVED"}
                                                onClick={() => pushAudit("Người dùng", "Cập nhật ghi chú", note.slice(0, 80) || "(trống)")}
                                            >
                                                Lưu (demo)
                                            </Button>
                                        </CardContent>
                                    </Card>

                                    <Card className="rounded-3xl lg:col-span-7">
                                        <CardHeader>
                                            <CardTitle className="text-base">Danh mục hàng hóa/dịch vụ</CardTitle>
                                            <CardDescription>Nhập hạng mục để tạo PO/HĐNT.</CardDescription>
                                        </CardHeader>
                                        <CardContent className="space-y-3">
                                            <div className="grid gap-3 md:grid-cols-4">
                                                <Input
                                                    className="rounded-2xl md:col-span-2"
                                                    value={iName}
                                                    onChange={(e) => setIName(e.target.value)}
                                                    placeholder="Tên hạng mục"
                                                    disabled={status === "APPROVED"}
                                                />
                                                <Input
                                                    className="rounded-2xl"
                                                    value={iQty}
                                                    onChange={(e) => setIQTy(e.target.value)}
                                                    placeholder="SL"
                                                    disabled={status === "APPROVED"}
                                                />
                                                <Input
                                                    className="rounded-2xl"
                                                    value={iUnit}
                                                    onChange={(e) => setIUnit(e.target.value)}
                                                    placeholder="ĐVT"
                                                    disabled={status === "APPROVED"}
                                                />
                                            </div>
                                            <div className="grid gap-3 md:grid-cols-4">
                                                <Input
                                                    className="rounded-2xl md:col-span-3"
                                                    value={iPrice}
                                                    onChange={(e) => setIPrice(e.target.value)}
                                                    placeholder="Đơn giá (VND)"
                                                    disabled={status === "APPROVED"}
                                                />
                                                <Button className="rounded-2xl" onClick={addItem} disabled={status === "APPROVED"}>
                                                    <ShoppingCart className="mr-2 h-4 w-4" /> Thêm
                                                </Button>
                                            </div>

                                            <Separator />

                                            <div className="grid grid-cols-12 gap-2 border-b pb-2 text-xs font-medium text-muted-foreground">
                                                <div className="col-span-6">Hạng mục</div>
                                                <div className="col-span-2">SL</div>
                                                <div className="col-span-2">Đơn giá</div>
                                                <div className="col-span-2">Thành tiền</div>
                                            </div>

                                            {items.map((it) => (
                                                <div key={it.id} className="grid grid-cols-12 gap-2 rounded-2xl px-2 py-2 hover:bg-muted/30">
                                                    <div className="col-span-6 min-w-0">
                                                        <div className="text-sm font-semibold truncate">{it.name}</div>
                                                        <div className="text-xs text-muted-foreground">{it.id}</div>
                                                    </div>
                                                    <div className="col-span-2 text-sm">
                                                        {it.qty} {it.unit}
                                                    </div>
                                                    <div className="col-span-2 text-sm">{vnd(it.unitPrice)}</div>
                                                    <div className="col-span-2 text-sm font-semibold">{vnd(it.qty * it.unitPrice)}</div>
                                                    <div className="col-span-12 flex gap-2">
                                                        <Button
                                                            size="sm"
                                                            variant="secondary"
                                                            className="rounded-2xl"
                                                            onClick={() => alert("(Demo) mở màn sửa hạng mục")}
                                                        >
                                                            Sửa
                                                        </Button>
                                                        <Button
                                                            size="sm"
                                                            variant="destructive"
                                                            className="rounded-2xl"
                                                            onClick={() => removeItem(it.id)}
                                                            disabled={status === "APPROVED"}
                                                        >
                                                            Xóa
                                                        </Button>
                                                    </div>
                                                </div>
                                            ))}

                                            {items.length === 0 && (
                                                <div className="rounded-2xl border border-dashed p-8 text-center text-sm text-muted-foreground">
                                                    Chưa có hạng mục.
                                                </div>
                                            )}

                                            <Separator />

                                            <div className="flex flex-wrap items-center justify-between gap-2">
                                                <div className="text-sm text-muted-foreground">
                                                    Tổng: <b className="text-foreground">{vnd(total)}</b>
                                                </div>
                                                <Badge className="rounded-full">
                                                    <HandCoins className="mr-2 h-3.5 w-3.5" /> Tổng tiền
                                                </Badge>
                                            </div>
                                        </CardContent>
                                    </Card>
                                </div>
                            </TabsContent>

                            {/* Docs */}
                            <TabsContent value="docs" className="mt-4 space-y-4">
                                <div className="grid gap-4 lg:grid-cols-12">
                                    <Card className="rounded-3xl lg:col-span-5">
                                        <CardHeader>
                                            <CardTitle className="text-base">Sinh PO/HĐNT từ template</CardTitle>
                                            <CardDescription>Demo tạo tài liệu và lưu DMS.</CardDescription>
                                        </CardHeader>
                                        <CardContent className="space-y-3">
                                            <Select value={dType} onValueChange={(v) => setDType(v as DocType)}>
                                                <SelectTrigger className="rounded-2xl" disabled={status === "APPROVED"}>
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="PO">PO (Đơn đặt hàng)</SelectItem>
                                                    <SelectItem value="HDNT">HĐNT (Hợp đồng)</SelectItem>
                                                    <SelectItem value="TTR">Tờ trình</SelectItem>
                                                </SelectContent>
                                            </Select>
                                            <Input
                                                className="rounded-2xl"
                                                value={dTitle}
                                                onChange={(e) => setDTitle(e.target.value)}
                                                placeholder="Tiêu đề"
                                                disabled={status === "APPROVED"}
                                            />
                                            <Input
                                                className="rounded-2xl"
                                                value={dVersion}
                                                onChange={(e) => setDVersion(e.target.value)}
                                                placeholder="Version (vd: v0.1)"
                                                disabled={status === "APPROVED"}
                                            />
                                            <Button className="w-full rounded-2xl" onClick={createDocFromTemplate} disabled={status === "APPROVED"}>
                                                <FileText className="mr-2 h-4 w-4" /> Tạo bản nháp
                                            </Button>

                                            <div className="rounded-2xl border border-dashed p-3 text-sm text-muted-foreground">
                                                Gợi ý: PO/HĐNT cần gắn NCC + danh mục hạng mục + tổng tiền.
                                            </div>
                                        </CardContent>
                                    </Card>

                                    <Card className="rounded-3xl lg:col-span-7">
                                        <CardHeader>
                                            <CardTitle className="text-base">Danh sách tài liệu</CardTitle>
                                            <CardDescription>PO/HĐNT/TTR (mock) trên DMS.</CardDescription>
                                        </CardHeader>
                                        <CardContent className="space-y-2">
                                            <div className="grid grid-cols-12 gap-2 border-b pb-2 text-xs font-medium text-muted-foreground">
                                                <div className="col-span-2">Loại</div>
                                                <div className="col-span-6">Tiêu đề</div>
                                                <div className="col-span-1">Ver</div>
                                                <div className="col-span-1">St</div>
                                                <div className="col-span-2">Cập nhật</div>
                                            </div>

                                            {docs.map((d) => (
                                                <div key={d.id} className="grid grid-cols-12 gap-2 rounded-2xl px-2 py-2 hover:bg-muted/30">
                                                    <div className="col-span-2">
                                                        <Badge variant="outline" className="rounded-full">
                                                            {d.type}
                                                        </Badge>
                                                    </div>
                                                    <div className="col-span-6 min-w-0">
                                                        <div className="text-sm font-semibold truncate">{d.title}</div>
                                                        <div className="text-xs text-muted-foreground truncate">{d.path}</div>
                                                    </div>
                                                    <div className="col-span-1 text-sm">{d.version}</div>
                                                    <div className="col-span-1">
                                                        <Badge className="rounded-full" variant={d.status === "FINAL" ? "default" : "secondary"}>
                                                            {d.status}
                                                        </Badge>
                                                    </div>
                                                    <div className="col-span-2 text-xs text-muted-foreground">{d.updatedAt}</div>
                                                    <div className="col-span-12 flex flex-wrap gap-2">
                                                        <Button
                                                            size="sm"
                                                            variant="secondary"
                                                            className="rounded-2xl"
                                                            onClick={() => alert(`(Demo) Preview file: ${d.path}`)}
                                                        >
                                                            Xem
                                                        </Button>
                                                        <Button
                                                            size="sm"
                                                            className="rounded-2xl"
                                                            onClick={() => markFinal(d.id)}
                                                            disabled={status === "APPROVED" || d.status === "FINAL"}
                                                        >
                                                            <CheckCircle2 className="mr-2 h-4 w-4" /> Chốt FINAL
                                                        </Button>
                                                    </div>
                                                </div>
                                            ))}

                                            {docs.length === 0 && (
                                                <div className="rounded-2xl border border-dashed p-8 text-center text-sm text-muted-foreground">
                                                    Chưa có tài liệu.
                                                </div>
                                            )}
                                        </CardContent>
                                    </Card>
                                </div>
                            </TabsContent>

                            {/* Delivery & Acceptance */}
                            <TabsContent value="delivery" className="mt-4 space-y-4">
                                <div className="grid gap-4 lg:grid-cols-12">
                                    <Card className="rounded-3xl lg:col-span-5">
                                        <CardHeader>
                                            <CardTitle className="text-base">Giao hàng (demo)</CardTitle>
                                            <CardDescription>Gợi ý: tracking trạng thái giao/nhận theo PO.</CardDescription>
                                        </CardHeader>
                                        <CardContent className="space-y-3">
                                            <div className="rounded-2xl border p-3">
                                                <div className="text-xs text-muted-foreground">Trạng thái vận chuyển</div>
                                                <div className="mt-1 flex items-center gap-2 text-sm font-semibold">
                                                    <Truck className="h-4 w-4" /> Đang chờ giao
                                                </div>
                                                <div className="mt-2 text-xs text-muted-foreground">* Thực tế: cập nhật theo phiếu giao hàng / kho.</div>
                                            </div>
                                            <Button
                                                className="w-full rounded-2xl"
                                                variant="secondary"
                                                onClick={() => pushAudit("Người dùng", "Cập nhật giao hàng", "Đã nhận hàng tại kho")}
                                                disabled={status === "APPROVED"}
                                            >
                                                <PackageCheck className="mr-2 h-4 w-4" /> Đã nhận hàng (demo)
                                            </Button>
                                        </CardContent>
                                    </Card>

                                    <Card className="rounded-3xl lg:col-span-7">
                                        <CardHeader>
                                            <CardTitle className="text-base">Nghiệm thu</CardTitle>
                                            <CardDescription>Ghi nhận biên bản nghiệm thu (mock).</CardDescription>
                                        </CardHeader>
                                        <CardContent className="space-y-3">
                                            <div className="grid gap-3 md:grid-cols-4">
                                                <Input
                                                    className="rounded-2xl"
                                                    value={aDate}
                                                    onChange={(e) => setADate(e.target.value)}
                                                    placeholder="YYYY-MM-DD"
                                                    disabled={status === "APPROVED"}
                                                />
                                                <Select value={aResult} onValueChange={(v) => setAResult(v as any)}>
                                                    <SelectTrigger className="rounded-2xl" disabled={status === "APPROVED"}>
                                                        <SelectValue />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="PASSED">PASSED</SelectItem>
                                                        <SelectItem value="FAILED">FAILED</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                                <Input
                                                    className="rounded-2xl md:col-span-2"
                                                    value={aNote}
                                                    onChange={(e) => setANote(e.target.value)}
                                                    placeholder="Ghi chú (tuỳ chọn)"
                                                    disabled={status === "APPROVED"}
                                                />
                                            </div>
                                            <Button className="rounded-2xl" onClick={addAcceptance} disabled={status === "APPROVED"}>
                                                <ClipboardCheck className="mr-2 h-4 w-4" /> Thêm nghiệm thu
                                            </Button>

                                            <Separator />

                                            {acceptances.map((a) => (
                                                <div key={a.id} className="rounded-2xl border p-3 hover:bg-muted/30">
                                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                                        <div className="text-sm font-semibold">{a.date}</div>
                                                        <Badge className="rounded-full" variant={a.result === "PASSED" ? "default" : "destructive"}>
                                                            {a.result}
                                                        </Badge>
                                                    </div>
                                                    {a.note ? <div className="mt-1 text-sm text-muted-foreground">{a.note}</div> : null}
                                                </div>
                                            ))}

                                            {acceptances.length === 0 && (
                                                <div className="rounded-2xl border border-dashed p-8 text-center text-sm text-muted-foreground">
                                                    Chưa có nghiệm thu.
                                                </div>
                                            )}
                                        </CardContent>
                                    </Card>
                                </div>
                            </TabsContent>

                            {/* Gate & Audit */}
                            <TabsContent value="approval" className="mt-4 space-y-4">
                                <div className="grid gap-4 lg:grid-cols-12">
                                    <Card className="rounded-3xl lg:col-span-5">
                                        <CardHeader>
                                            <CardTitle className="text-base">Gate trước khi trình ký</CardTitle>
                                            <CardDescription>Tự động tính từ dữ liệu hiện có.</CardDescription>
                                        </CardHeader>
                                        <CardContent className="space-y-3">
                                            <GateRow label="Đã chọn NCC" ok={gate.hasSupplier} />
                                            <GateRow label="Có hạng mục" ok={gate.hasItems} />
                                            <GateRow label="Có PO" ok={gate.hasPODoc} />
                                            <GateRow label="Có HĐNT" ok={gate.hasHDNTDoc} />
                                            <GateRow label="Có tài liệu FINAL" ok={gate.hasFinal} />

                                            {gate.warnings.length > 0 && (
                                                <div className="rounded-2xl border border-dashed p-3 text-sm text-muted-foreground">
                                                    <div className="font-medium text-foreground">Cần bổ sung</div>
                                                    <ul className="mt-2 list-disc pl-5">
                                                        {gate.warnings.map((w) => (
                                                            <li key={w}>{w}</li>
                                                        ))}
                                                    </ul>
                                                </div>
                                            )}

                                            <Button className="w-full rounded-2xl" disabled={!gate.canSubmit} onClick={submitVOffice}>
                                                <Send className="mr-2 h-4 w-4" /> Trình ký
                                            </Button>

                                            <Button
                                                variant="secondary"
                                                className="w-full rounded-2xl"
                                                disabled={!gate.canPublish}
                                                onClick={() => pushAudit("Người dùng", "Phát hành hồ sơ", "Chuyển Module 03 (demo)")}
                                            >
                                                <CheckCircle2 className="mr-2 h-4 w-4" /> Phát hành (demo)
                                            </Button>

                                            <div className="rounded-2xl border border-dashed p-3 text-sm text-muted-foreground">
                                                Gợi ý: sau nghiệm thu PASSED mới cho phép tạo đề nghị thanh toán.
                                            </div>
                                        </CardContent>
                                    </Card>

                                    <Card className="rounded-3xl lg:col-span-7">
                                        <CardHeader>
                                            <CardTitle className="text-base">Audit log</CardTitle>
                                            <CardDescription>Ghi nhận thao tác người dùng/hệ thống/VOffice.</CardDescription>
                                        </CardHeader>
                                        <CardContent className="space-y-2">
                                            {audit.map((a) => (
                                                <div key={a.id} className="rounded-2xl border p-3 hover:bg-muted/30">
                                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                                        <div className="text-sm font-semibold">{a.action}</div>
                                                        <Badge variant="outline" className="rounded-full">
                                                            {a.at}
                                                        </Badge>
                                                    </div>
                                                    <div className="mt-1 text-xs text-muted-foreground">
                                                        Actor: <span className="font-medium">{a.actor}</span>
                                                    </div>
                                                    <div className="mt-1 text-sm text-muted-foreground">{a.detail}</div>
                                                </div>
                                            ))}
                                        </CardContent>
                                    </Card>
                                </div>
                            </TabsContent>
                        </Tabs>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}

function GateRow({ label, ok }: { label: string; ok: boolean }) {
    return (
        <div className="flex items-center justify-between rounded-xl border p-3">
            <div className="text-sm">{label}</div>
            {ok ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4 text-muted-foreground" />}
        </div>
    );
}
