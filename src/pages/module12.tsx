import React, { useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Search, Plus, Upload, Download, AlertTriangle, FileText } from "lucide-react";

/**
 * DTMSHH – Module 12 demo UI
 * - Danh mục tài sản chuẩn (Asset Catalog)
 * - Kho giá (Price Book)
 * - Cảnh báo hiệu lực/thiếu giá
 *
 * This is a UI-only preview (mock data). Hook it to real APIs later.
 */

type AssetStatus = "ACTIVE" | "INACTIVE";

type Asset = {
    asset_code: string;
    name: string;
    category_path: string[]; // tree path
    uom: string;
    status: AssetStatus;
    spec_template: { key: string; sample: string }[];
};

type PriceStatus = "DRAFT" | "ACTIVE" | "EXPIRED";

type PriceLine = {
    id: string;
    asset_code: string;
    asset_name: string;
    vendor: string;
    model: string;
    scope_org: string;
    effective_from: string; // ISO date
    effective_to: string; // ISO date
    unit_price: number;
    source: "QUOTE" | "CONTRACT" | "MARKET";
    status: PriceStatus;
    version: number;
};

const uoms = ["Bộ", "Cái", "Chiếc", "Gói", "Tháng"];
const orgScopes = ["Toàn hệ thống", "Miền Bắc", "Miền Trung", "Miền Nam", "CN Hà Nội", "CN HCM"];

const seedAssets: Asset[] = [
    {
        asset_code: "LAPTOP_STD",
        name: "Laptop tiêu chuẩn",
        category_path: ["CNTT", "Thiết bị đầu cuối"],
        uom: "Chiếc",
        status: "ACTIVE",
        spec_template: [
            { key: "CPU", sample: "Intel i5 / AMD Ryzen 5" },
            { key: "RAM", sample: "16GB" },
            { key: "SSD", sample: "512GB" },
            { key: "Màn hình", sample: "14 inch" },
        ],
    },
    {
        asset_code: "PRINTER_A4",
        name: "Máy in A4",
        category_path: ["Văn phòng", "Thiết bị in ấn"],
        uom: "Cái",
        status: "ACTIVE",
        spec_template: [
            { key: "Loại", sample: "Laser" },
            { key: "Tốc độ", sample: ">= 20 ppm" },
            { key: "In đảo mặt", sample: "Có" },
        ],
    },
    {
        asset_code: "AIRCON_2HP",
        name: "Điều hòa 2HP",
        category_path: ["Cơ điện", "Điều hòa"],
        uom: "Bộ",
        status: "INACTIVE",
        spec_template: [
            { key: "Công suất", sample: "2HP" },
            { key: "Loại", sample: "Inverter" },
            { key: "Gas", sample: "R32" },
        ],
    },
];

const seedPriceLines: PriceLine[] = [
    {
        id: "P001",
        asset_code: "LAPTOP_STD",
        asset_name: "Laptop tiêu chuẩn",
        vendor: "NCC A",
        model: "Model X14",
        scope_org: "Toàn hệ thống",
        effective_from: "2025-10-01",
        effective_to: "2026-03-31",
        unit_price: 18500000,
        source: "CONTRACT",
        status: "ACTIVE",
        version: 3,
    },
    {
        id: "P002",
        asset_code: "LAPTOP_STD",
        asset_name: "Laptop tiêu chuẩn",
        vendor: "NCC B",
        model: "ProBook 440",
        scope_org: "Miền Bắc",
        effective_from: "2025-11-01",
        effective_to: "2026-01-31",
        unit_price: 17900000,
        source: "QUOTE",
        status: "ACTIVE",
        version: 1,
    },
    {
        id: "P003",
        asset_code: "PRINTER_A4",
        asset_name: "Máy in A4",
        vendor: "NCC C",
        model: "LaserJet 1020",
        scope_org: "CN Hà Nội",
        effective_from: "2025-07-01",
        effective_to: "2025-12-15",
        unit_price: 3650000,
        source: "MARKET",
        status: "EXPIRED",
        version: 2,
    },
];

function formatVnd(n: number) {
    try {
        return n.toLocaleString("vi-VN") + " ₫";
    } catch {
        return String(n);
    }
}

function withinDays(dateIso: string, days: number, nowIso: string) {
    const now = new Date(nowIso + "T00:00:00");
    const d = new Date(dateIso + "T00:00:00");
    const diff = d.getTime() - now.getTime();
    return diff >= 0 && diff <= days * 24 * 3600 * 1000;
}

function overlaps(aFrom: string, aTo: string, bFrom: string, bTo: string) {
    const A1 = new Date(aFrom + "T00:00:00").getTime();
    const A2 = new Date(aTo + "T00:00:00").getTime();
    const B1 = new Date(bFrom + "T00:00:00").getTime();
    const B2 = new Date(bTo + "T00:00:00").getTime();
    return Math.max(A1, B1) <= Math.min(A2, B2);
}

function StatusBadge({ status }: { status: string }) {
    const variant = status === "ACTIVE" ? "default" : status === "DRAFT" ? "secondary" : "outline";
    return <Badge variant={variant as any}>{status}</Badge>;
}

function Shell({ title, children }: { title: string; children: React.ReactNode }) {
    return (
        <Card className="rounded-2xl shadow-sm">
            <CardHeader className="pb-2">
                <div className="flex items-center justify-between gap-3">
                    <CardTitle className="text-xl">{title}</CardTitle>
                    <div className="flex items-center gap-2">
                        <Badge variant="outline">ĐTMSHH</Badge>
                        <Badge variant="secondary">Module 12</Badge>
                    </div>
                </div>
            </CardHeader>
            <CardContent>{children}</CardContent>
        </Card>
    );
}

function AssetTree({ assets, selected, onSelect }: { assets: Asset[]; selected?: string; onSelect: (code: string) => void }) {
    const tree = useMemo(() => {
        const root: Record<string, any> = {};
        for (const a of assets) {
            let cur = root;
            for (const p of a.category_path) {
                cur[p] = cur[p] || { __children: {}, __assets: [] as Asset[] };
                cur = cur[p].__children;
            }
            const key = a.category_path[a.category_path.length - 1] || "Khác";
            // push at parent level (we don't keep a dedicated leaf object)
        }
        // Build a category map for rendering
        const catMap = new Map<string, Asset[]>();
        for (const a of assets) {
            const catKey = a.category_path.join(" / ") || "(Chưa phân loại)";
            catMap.set(catKey, [...(catMap.get(catKey) || []), a]);
        }
        return Array.from(catMap.entries()).sort((a, b) => a[0].localeCompare(b[0]));
    }, [assets]);

    return (
        <div className="space-y-3">
            <div className="text-sm font-medium">Cây danh mục</div>
            <div className="rounded-2xl border p-3 max-h-[420px] overflow-auto">
                {tree.map(([cat, list]) => (
                    <div key={cat} className="mb-3">
                        <div className="text-sm font-semibold">{cat}</div>
                        <div className="mt-1 space-y-1">
                            {list.map((a) => (
                                <button
                                    key={a.asset_code}
                                    onClick={() => onSelect(a.asset_code)}
                                    className={
                                        "w-full text-left rounded-xl px-3 py-2 text-sm border hover:bg-muted transition " +
                                        (selected === a.asset_code ? "bg-muted" : "bg-background")
                                    }
                                >
                                    <div className="flex items-center justify-between gap-2">
                                        <div className="truncate">
                                            <span className="font-medium">{a.asset_code}</span>
                                            <span className="text-muted-foreground"> — {a.name}</span>
                                        </div>
                                        <StatusBadge status={a.status} />
                                    </div>
                                </button>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

function AssetDetail({ asset, onChange, onSave }: { asset: Asset; onChange: (a: Asset) => void; onSave: () => void }) {
    return (
        <div className="space-y-4">
            <div className="flex items-start justify-between gap-3">
                <div>
                    <div className="text-sm text-muted-foreground">Chi tiết tài sản</div>
                    <div className="text-lg font-semibold mt-1">{asset.name}</div>
                </div>
                <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm" onClick={onSave}>
                        Lưu
                    </Button>
                    <Button size="sm">Công bố</Button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="space-y-2">
                    <Label>Mã tài sản</Label>
                    <Input value={asset.asset_code} onChange={(e) => onChange({ ...asset, asset_code: e.target.value })} />
                </div>
                <div className="space-y-2">
                    <Label>Trạng thái</Label>
                    <Select value={asset.status} onValueChange={(v) => onChange({ ...asset, status: v as AssetStatus })}>
                        <SelectTrigger>
                            <SelectValue placeholder="Chọn" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="ACTIVE">ACTIVE</SelectItem>
                            <SelectItem value="INACTIVE">INACTIVE</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
                <div className="space-y-2 md:col-span-2">
                    <Label>Tên tài sản</Label>
                    <Input value={asset.name} onChange={(e) => onChange({ ...asset, name: e.target.value })} />
                </div>
                <div className="space-y-2">
                    <Label>Đơn vị tính</Label>
                    <Select value={asset.uom} onValueChange={(v) => onChange({ ...asset, uom: v })}>
                        <SelectTrigger>
                            <SelectValue placeholder="Chọn" />
                        </SelectTrigger>
                        <SelectContent>
                            {uoms.map((x) => (
                                <SelectItem key={x} value={x}>
                                    {x}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
                <div className="space-y-2">
                    <Label>Nhóm danh mục</Label>
                    <Input
                        value={asset.category_path.join(" / ")}
                        onChange={(e) =>
                            onChange({
                                ...asset,
                                category_path: e.target.value
                                    .split("/")
                                    .map((s) => s.trim())
                                    .filter(Boolean),
                            })
                        }
                        placeholder="VD: CNTT / Thiết bị đầu cuối"
                    />
                </div>
            </div>

            <Separator />

            <div className="flex items-center justify-between">
                <div>
                    <div className="font-semibold">Thông số kỹ thuật mẫu</div>
                    <div className="text-sm text-muted-foreground">Dùng để gợi ý khi lập PR/HSMT/đàm phán.</div>
                </div>
                <Button variant="outline" size="sm" onClick={() => onChange({ ...asset, spec_template: [...asset.spec_template, { key: "", sample: "" }] })}>
                    <Plus className="h-4 w-4 mr-2" /> Thêm dòng
                </Button>
            </div>

            <div className="rounded-2xl border overflow-hidden">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead className="w-[240px]">Thuộc tính</TableHead>
                            <TableHead>Giá trị mẫu</TableHead>
                            <TableHead className="w-[90px]"></TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {asset.spec_template.map((r, idx) => (
                            <TableRow key={idx}>
                                <TableCell>
                                    <Input
                                        value={r.key}
                                        onChange={(e) => {
                                            const next = [...asset.spec_template];
                                            next[idx] = { ...next[idx], key: e.target.value };
                                            onChange({ ...asset, spec_template: next });
                                        }}
                                        placeholder="VD: CPU"
                                    />
                                </TableCell>
                                <TableCell>
                                    <Input
                                        value={r.sample}
                                        onChange={(e) => {
                                            const next = [...asset.spec_template];
                                            next[idx] = { ...next[idx], sample: e.target.value };
                                            onChange({ ...asset, spec_template: next });
                                        }}
                                        placeholder="VD: Intel i5"
                                    />
                                </TableCell>
                                <TableCell>
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => {
                                            const next = asset.spec_template.filter((_, i) => i !== idx);
                                            onChange({ ...asset, spec_template: next });
                                        }}
                                    >
                                        Xóa
                                    </Button>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>

            <div className="rounded-2xl border p-3">
                <div className="text-sm font-medium mb-1">Ghi chú/Audit (demo)</div>
                <Textarea placeholder="Mọi điều chỉnh nên ghi nguồn/ghi chú; hệ thống lưu audit trail." />
            </div>
        </div>
    );
}

function AssetCatalogPage({ assets, setAssets }: { assets: Asset[]; setAssets: React.Dispatch<React.SetStateAction<Asset[]>> }) {
    const [q, setQ] = useState("");
    const [selected, setSelected] = useState<string>(assets[0]?.asset_code || "");
    const [editing, setEditing] = useState<Asset | null>(null);

    const filtered = useMemo(() => {
        const t = q.trim().toLowerCase();
        if (!t) return assets;
        return assets.filter((a) => [a.asset_code, a.name, a.category_path.join(" "), a.uom, a.status].some((x) => x.toLowerCase().includes(t)));
    }, [assets, q]);

    const current = useMemo(() => assets.find((a) => a.asset_code === selected) || assets[0], [assets, selected]);

    return (
        <Shell title="Danh mục tài sản chuẩn">
            <div className="flex flex-col lg:flex-row gap-4">
                <div className="lg:w-[380px]">
                    <div className="flex items-center gap-2 mb-3">
                        <div className="relative flex-1">
                            <Search className="h-4 w-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
                            <Input className="pl-9" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Tìm mã/tên/nhóm..." />
                        </div>
                        <Dialog>
                            <DialogTrigger asChild>
                                <Button variant="outline">
                                    <Upload className="h-4 w-4 mr-2" /> Import
                                </Button>
                            </DialogTrigger>
                            <DialogContent className="rounded-2xl">
                                <DialogHeader>
                                    <DialogTitle>Import danh mục tài sản (Excel)</DialogTitle>
                                </DialogHeader>
                                <div className="text-sm text-muted-foreground">
                                    Demo UI: chọn file Excel, hệ thống sẽ kiểm tra dữ liệu theo dòng và trả về danh sách lỗi.
                                </div>
                                <div className="flex items-center gap-2">
                                    <Input type="file" />
                                    <Button>Tải lên</Button>
                                </div>
                                <div className="rounded-xl border p-3 text-sm">
                                    <div className="font-medium mb-1">Mẹo</div>
                                    <div>• Cột bắt buộc: asset_code, name, category_path, uom</div>
                                    <div>• Trùng mã: hệ thống chặn và gợi ý mã khác</div>
                                </div>
                            </DialogContent>
                        </Dialog>
                        <Button>
                            <Plus className="h-4 w-4 mr-2" /> Tạo mới
                        </Button>
                    </div>
                    <div className="flex items-center gap-2 mb-3">
                        <Button variant="outline" className="w-full">
                            <Download className="h-4 w-4 mr-2" /> Export
                        </Button>
                    </div>
                    <AssetTree
                        assets={filtered}
                        selected={selected}
                        onSelect={(code) => {
                            setSelected(code);
                            setEditing(null);
                        }}
                    />
                </div>

                <div className="flex-1">
                    {current ? (
                        <div className="space-y-3">
                            <div className="flex items-center justify-between gap-2">
                                <div className="flex items-center gap-2">
                                    <Badge variant="outline">{current.asset_code}</Badge>
                                    <StatusBadge status={current.status} />
                                    <Badge variant="secondary">v1 (demo)</Badge>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Button variant="outline" onClick={() => setEditing({ ...current })} disabled={!!editing}>
                                        Sửa
                                    </Button>
                                    <Button variant="destructive" disabled>
                                        Ngừng hiệu lực
                                    </Button>
                                </div>
                            </div>

                            <div className="rounded-2xl border p-4">
                                {editing ? (
                                    <AssetDetail
                                        asset={editing}
                                        onChange={setEditing}
                                        onSave={() => {
                                            setAssets((prev) => prev.map((x) => (x.asset_code === current.asset_code ? editing : x)));
                                            setSelected(editing.asset_code);
                                            setEditing(null);
                                        }}
                                    />
                                ) : (
                                    <div className="space-y-3">
                                        <div className="text-xl font-semibold">{current.name}</div>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                                            <div className="rounded-xl border p-3">
                                                <div className="text-muted-foreground">Nhóm danh mục</div>
                                                <div className="font-medium mt-1">{current.category_path.join(" / ")}</div>
                                            </div>
                                            <div className="rounded-xl border p-3">
                                                <div className="text-muted-foreground">Đơn vị tính</div>
                                                <div className="font-medium mt-1">{current.uom}</div>
                                            </div>
                                        </div>
                                        <div className="rounded-xl border p-3">
                                            <div className="text-muted-foreground">Thông số mẫu</div>
                                            <div className="mt-2 flex flex-wrap gap-2">
                                                {current.spec_template.map((s, i) => (
                                                    <Badge key={i} variant="outline">
                                                        {s.key || "(trống)"}: {s.sample || "-"}
                                                    </Badge>
                                                ))}
                                            </div>
                                        </div>
                                        <div className="rounded-xl border p-3">
                                            <div className="text-muted-foreground">Liên quan (demo)</div>
                                            <div className="mt-2 flex flex-wrap gap-2">
                                                <Badge variant="secondary">Gợi ý cho PR</Badge>
                                                <Badge variant="secondary">Dùng trong HSMT/HSYC</Badge>
                                                <Badge variant="secondary">Tra cứu khi đàm phán</Badge>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    ) : (
                        <div className="text-sm text-muted-foreground">Chưa có dữ liệu tài sản.</div>
                    )}
                </div>
            </div>
        </Shell>
    );
}

function PriceBookPage({
    assets,
    priceLines,
    setPriceLines,
}: {
    assets: Asset[];
    priceLines: PriceLine[];
    setPriceLines: React.Dispatch<React.SetStateAction<PriceLine[]>>;
}) {
    const [tab, setTab] = useState<"LIST" | "CREATE" | "LOOKUP">("LIST");
    const [q, setQ] = useState("");
    const [draft, setDraft] = useState<PriceLine>(() => ({
        id: "P" + Math.floor(Math.random() * 9000 + 1000),
        asset_code: assets[0]?.asset_code || "",
        asset_name: assets[0]?.name || "",
        vendor: "",
        model: "",
        scope_org: "Toàn hệ thống",
        effective_from: "2026-01-01",
        effective_to: "2026-03-31",
        unit_price: 0,
        source: "QUOTE",
        status: "DRAFT",
        version: 1,
    }));

    const filtered = useMemo(() => {
        const t = q.trim().toLowerCase();
        if (!t) return priceLines;
        return priceLines.filter((p) => [p.asset_code, p.asset_name, p.vendor, p.model, p.scope_org, p.source, p.status].join(" ").toLowerCase().includes(t));
    }, [priceLines, q]);

    const overlapWarnings = useMemo(() => {
        const list = priceLines.filter(
            (p) =>
                p.asset_code === draft.asset_code &&
                p.vendor.trim().toLowerCase() === (draft.vendor || "").trim().toLowerCase() &&
                p.model.trim().toLowerCase() === (draft.model || "").trim().toLowerCase() &&
                p.scope_org === draft.scope_org,
        );
        const warnings = list.filter((p) => overlaps(p.effective_from, p.effective_to, draft.effective_from, draft.effective_to));
        return warnings;
    }, [priceLines, draft]);

    const lookupBest = useMemo(() => {
        // very simplified: pick ACTIVE line with latest effective_from
        const actives = priceLines.filter((p) => p.asset_code === draft.asset_code && p.status === "ACTIVE");
        const sorted = [...actives].sort((a, b) => (a.effective_from < b.effective_from ? 1 : -1));
        return sorted[0];
    }, [priceLines, draft.asset_code]);

    return (
        <Shell title="Kho giá (Price Book)">
            <Tabs value={tab} onValueChange={(v) => setTab(v as any)}>
                <TabsList className="rounded-2xl">
                    <TabsTrigger value="LIST">Danh sách</TabsTrigger>
                    <TabsTrigger value="CREATE">Thêm dòng giá</TabsTrigger>
                    <TabsTrigger value="LOOKUP">Tra cứu giá tham chiếu</TabsTrigger>
                </TabsList>

                <TabsContent value="LIST" className="mt-4">
                    <div className="flex flex-col md:flex-row md:items-center gap-2 mb-3">
                        <div className="relative flex-1">
                            <Search className="h-4 w-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
                            <Input className="pl-9" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Tìm theo tài sản/NCC/model/phạm vi..." />
                        </div>
                        <div className="flex items-center gap-2">
                            <Dialog>
                                <DialogTrigger asChild>
                                    <Button variant="outline">
                                        <Upload className="h-4 w-4 mr-2" /> Import
                                    </Button>
                                </DialogTrigger>
                                <DialogContent className="rounded-2xl">
                                    <DialogHeader>
                                        <DialogTitle>Import kho giá (Excel)</DialogTitle>
                                    </DialogHeader>
                                    <div className="text-sm text-muted-foreground">Demo UI: hệ thống kiểm tra chồng lấn hiệu lực và báo lỗi theo dòng.</div>
                                    <div className="flex items-center gap-2">
                                        <Input type="file" />
                                        <Button>Tải lên</Button>
                                    </div>
                                </DialogContent>
                            </Dialog>
                            <Button variant="outline">
                                <Download className="h-4 w-4 mr-2" /> Export
                            </Button>
                            <Button onClick={() => setTab("CREATE")}>
                                <Plus className="h-4 w-4 mr-2" /> Thêm
                            </Button>
                        </div>
                    </div>

                    <div className="rounded-2xl border overflow-hidden">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Mã TS</TableHead>
                                    <TableHead>Tên tài sản</TableHead>
                                    <TableHead>NCC / Model</TableHead>
                                    <TableHead>Phạm vi</TableHead>
                                    <TableHead>Hiệu lực</TableHead>
                                    <TableHead>Đơn giá</TableHead>
                                    <TableHead>Nguồn</TableHead>
                                    <TableHead>Trạng thái</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filtered.map((p) => (
                                    <TableRow key={p.id} className="hover:bg-muted/40">
                                        <TableCell className="font-medium">{p.asset_code}</TableCell>
                                        <TableCell>{p.asset_name}</TableCell>
                                        <TableCell>
                                            <div className="font-medium">{p.vendor}</div>
                                            <div className="text-xs text-muted-foreground">{p.model}</div>
                                        </TableCell>
                                        <TableCell>{p.scope_org}</TableCell>
                                        <TableCell>
                                            <div className="text-sm">
                                                {p.effective_from} → {p.effective_to}
                                            </div>
                                            <div className="text-xs text-muted-foreground">v{p.version}</div>
                                        </TableCell>
                                        <TableCell className="font-semibold">{formatVnd(p.unit_price)}</TableCell>
                                        <TableCell>
                                            <Badge variant="outline">{p.source}</Badge>
                                        </TableCell>
                                        <TableCell>
                                            <StatusBadge status={p.status} />
                                        </TableCell>
                                    </TableRow>
                                ))}
                                {filtered.length === 0 && (
                                    <TableRow>
                                        <TableCell colSpan={8} className="text-center text-sm text-muted-foreground py-8">
                                            Không có dữ liệu.
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </div>
                </TabsContent>

                <TabsContent value="CREATE" className="mt-4">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                        <div className="lg:col-span-2 rounded-2xl border p-4 space-y-4">
                            <div className="flex items-center justify-between">
                                <div>
                                    <div className="text-sm text-muted-foreground">Thêm/cập nhật dòng giá</div>
                                    <div className="text-lg font-semibold mt-1">Giá theo model/NCC/thời điểm</div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Button variant="outline" onClick={() => setTab("LIST")}>
                                        Hủy
                                    </Button>
                                    <Button
                                        onClick={() => {
                                            // save draft
                                            setPriceLines((prev) => [
                                                { ...draft, asset_name: assets.find((a) => a.asset_code === draft.asset_code)?.name || draft.asset_name },
                                                ...prev,
                                            ]);
                                            setDraft((d) => ({
                                                ...d,
                                                id: "P" + Math.floor(Math.random() * 9000 + 1000),
                                                vendor: "",
                                                model: "",
                                                unit_price: 0,
                                                status: "DRAFT",
                                                version: 1,
                                            }));
                                            setTab("LIST");
                                        }}
                                    >
                                        Lưu nháp
                                    </Button>
                                    <Button
                                        variant="secondary"
                                        onClick={() => {
                                            // simulate approval then active
                                            setPriceLines((prev) => [
                                                {
                                                    ...draft,
                                                    status: "ACTIVE",
                                                    version: draft.version + 1,
                                                    asset_name: assets.find((a) => a.asset_code === draft.asset_code)?.name || draft.asset_name,
                                                },
                                                ...prev,
                                            ]);
                                            setTab("LIST");
                                        }}
                                    >
                                        Trình phê duyệt
                                    </Button>
                                </div>
                            </div>

                            {overlapWarnings.length > 0 && (
                                <div className="rounded-2xl border p-3 bg-muted/30">
                                    <div className="flex items-start gap-2">
                                        <AlertTriangle className="h-5 w-5 mt-0.5" />
                                        <div>
                                            <div className="font-semibold">Cảnh báo chồng lấn hiệu lực</div>
                                            <div className="text-sm text-muted-foreground mt-1">
                                                Có {overlapWarnings.length} dòng giá đang chồng lấn (cùng tài sản + NCC + model + phạm vi).
                                            </div>
                                            <div className="mt-2 space-y-1 text-sm">
                                                {overlapWarnings.slice(0, 3).map((p) => (
                                                    <div key={p.id} className="flex items-center justify-between gap-2">
                                                        <div className="truncate">
                                                            <span className="font-medium">{p.vendor}</span> / {p.model} — {p.effective_from} → {p.effective_to}
                                                        </div>
                                                        <StatusBadge status={p.status} />
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                <div className="space-y-2">
                                    <Label>Tài sản</Label>
                                    <Select
                                        value={draft.asset_code}
                                        onValueChange={(v) => {
                                            const a = assets.find((x) => x.asset_code === v);
                                            setDraft((d) => ({ ...d, asset_code: v, asset_name: a?.name || d.asset_name }));
                                        }}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Chọn tài sản" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {assets
                                                .filter((a) => a.status === "ACTIVE")
                                                .map((a) => (
                                                    <SelectItem key={a.asset_code} value={a.asset_code}>
                                                        {a.asset_code} — {a.name}
                                                    </SelectItem>
                                                ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-2">
                                    <Label>Phạm vi áp dụng</Label>
                                    <Select value={draft.scope_org} onValueChange={(v) => setDraft((d) => ({ ...d, scope_org: v }))}>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Chọn" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {orgScopes.map((x) => (
                                                <SelectItem key={x} value={x}>
                                                    {x}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-2">
                                    <Label>Nhà cung cấp (NCC)</Label>
                                    <Input value={draft.vendor} onChange={(e) => setDraft((d) => ({ ...d, vendor: e.target.value }))} placeholder="VD: NCC A" />
                                </div>
                                <div className="space-y-2">
                                    <Label>Model</Label>
                                    <Input
                                        value={draft.model}
                                        onChange={(e) => setDraft((d) => ({ ...d, model: e.target.value }))}
                                        placeholder="VD: Model X14"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label>Hiệu lực từ</Label>
                                    <Input
                                        type="date"
                                        value={draft.effective_from}
                                        onChange={(e) => setDraft((d) => ({ ...d, effective_from: e.target.value }))}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label>Hiệu lực đến</Label>
                                    <Input type="date" value={draft.effective_to} onChange={(e) => setDraft((d) => ({ ...d, effective_to: e.target.value }))} />
                                </div>
                                <div className="space-y-2">
                                    <Label>Đơn giá (VND)</Label>
                                    <Input
                                        type="number"
                                        value={draft.unit_price}
                                        onChange={(e) => setDraft((d) => ({ ...d, unit_price: Number(e.target.value || 0) }))}
                                        placeholder="0"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label>Nguồn giá</Label>
                                    <Select value={draft.source} onValueChange={(v) => setDraft((d) => ({ ...d, source: v as any }))}>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Chọn" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="QUOTE">Báo giá (QUOTE)</SelectItem>
                                            <SelectItem value="CONTRACT">Hợp đồng (CONTRACT)</SelectItem>
                                            <SelectItem value="MARKET">Thị trường (MARKET)</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>

                            <div className="rounded-2xl border p-3">
                                <div className="text-sm font-medium mb-1">Ghi chú & nguồn tham chiếu</div>
                                <Textarea placeholder="VD: Trích từ hợp đồng số..., báo giá ngày..., link file đính kèm trên DMS..." />
                            </div>
                        </div>

                        <div className="rounded-2xl border p-4 space-y-3">
                            <div className="font-semibold">OCR/AI bóc tách báo giá (nâng cao)</div>
                            <div className="text-sm text-muted-foreground">Dùng OCR/AI bóc tách file báo giá để tạo dòng giá nháp cho người dùng kiểm tra.</div>
                            <Dialog>
                                <DialogTrigger asChild>
                                    <Button variant="outline" className="w-full">
                                        <FileText className="h-4 w-4 mr-2" /> Tải báo giá lên
                                    </Button>
                                </DialogTrigger>
                                <DialogContent className="rounded-2xl">
                                    <DialogHeader>
                                        <DialogTitle>OCR/AI – Bóc tách báo giá</DialogTitle>
                                    </DialogHeader>
                                    <div className="text-sm text-muted-foreground">Demo UI: upload PDF/JPG, hệ thống gợi ý danh sách dòng giá.</div>
                                    <Input type="file" />
                                    <Button>Tạo bản nháp</Button>
                                </DialogContent>
                            </Dialog>
                            <Separator />
                            <div className="text-sm">
                                <div className="font-medium mb-1">Gợi ý kiểm soát</div>
                                <div>• Kiểm tra chồng lấn hiệu lực trước khi công bố</div>
                                <div>• Nếu có phê duyệt: trạng thái DRAFT → ACTIVE</div>
                                <div>• Lưu version/audit trail cho mọi chỉnh sửa</div>
                            </div>
                        </div>
                    </div>
                </TabsContent>

                <TabsContent value="LOOKUP" className="mt-4">
                    <div className="rounded-2xl border p-4">
                        <div className="flex flex-col md:flex-row md:items-center gap-3">
                            <div className="flex-1 space-y-2">
                                <Label>Chọn tài sản để tra cứu giá tham chiếu</Label>
                                <Select
                                    value={draft.asset_code}
                                    onValueChange={(v) => {
                                        const a = assets.find((x) => x.asset_code === v);
                                        setDraft((d) => ({ ...d, asset_code: v, asset_name: a?.name || d.asset_name }));
                                    }}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Chọn tài sản" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {assets
                                            .filter((a) => a.status === "ACTIVE")
                                            .map((a) => (
                                                <SelectItem key={a.asset_code} value={a.asset_code}>
                                                    {a.asset_code} — {a.name}
                                                </SelectItem>
                                            ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="w-full md:w-[280px] space-y-2">
                                <Label>Phạm vi áp dụng</Label>
                                <Select value={draft.scope_org} onValueChange={(v) => setDraft((d) => ({ ...d, scope_org: v }))}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Chọn" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {orgScopes.map((x) => (
                                            <SelectItem key={x} value={x}>
                                                {x}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        <Separator className="my-4" />

                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                            <div className="lg:col-span-2 rounded-2xl border p-4">
                                <div className="font-semibold">Kết quả tra cứu (demo)</div>
                                <div className="text-sm text-muted-foreground mt-1">Ưu tiên dòng giá ACTIVE theo hiệu lực mới nhất.</div>

                                {lookupBest ? (
                                    <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3">
                                        <div className="rounded-xl border p-3">
                                            <div className="text-muted-foreground">Tài sản</div>
                                            <div className="font-medium mt-1">
                                                {lookupBest.asset_code} — {lookupBest.asset_name}
                                            </div>
                                        </div>
                                        <div className="rounded-xl border p-3">
                                            <div className="text-muted-foreground">Đơn giá tham chiếu</div>
                                            <div className="font-semibold mt-1 text-lg">{formatVnd(lookupBest.unit_price)}</div>
                                        </div>
                                        <div className="rounded-xl border p-3">
                                            <div className="text-muted-foreground">NCC / Model</div>
                                            <div className="font-medium mt-1">
                                                {lookupBest.vendor} / {lookupBest.model}
                                            </div>
                                        </div>
                                        <div className="rounded-xl border p-3">
                                            <div className="text-muted-foreground">Hiệu lực</div>
                                            <div className="font-medium mt-1">
                                                {lookupBest.effective_from} → {lookupBest.effective_to}
                                            </div>
                                        </div>
                                        <div className="rounded-xl border p-3 md:col-span-2">
                                            <div className="text-muted-foreground">Nguồn giá</div>
                                            <div className="mt-2 flex gap-2 items-center">
                                                <Badge variant="outline">{lookupBest.source}</Badge>
                                                <StatusBadge status={lookupBest.status} />
                                                <Badge variant="secondary">v{lookupBest.version}</Badge>
                                            </div>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="mt-4 text-sm text-muted-foreground">Chưa có giá ACTIVE phù hợp.</div>
                                )}

                                <div className="mt-4 flex flex-wrap gap-2">
                                    <Button>Áp dụng vào PR</Button>
                                    <Button variant="outline">Áp dụng vào Dự toán</Button>
                                    <Button variant="outline">Áp dụng vào Đàm phán</Button>
                                </div>

                                <div className="mt-3 text-xs text-muted-foreground">
                                    Lưu ý: PR/Dự toán chỉ dùng giá tham chiếu; mọi điều chỉnh cần ghi nguồn/ghi chú và lưu audit.
                                </div>
                            </div>

                            <div className="rounded-2xl border p-4">
                                <div className="font-semibold">Danh sách giá liên quan</div>
                                <div className="text-sm text-muted-foreground mt-1">Hiển thị các dòng theo tài sản đã chọn.</div>
                                <div className="mt-3 space-y-2 max-h-[360px] overflow-auto">
                                    {priceLines
                                        .filter((p) => p.asset_code === draft.asset_code)
                                        .slice(0, 20)
                                        .map((p) => (
                                            <div key={p.id} className="rounded-xl border p-3">
                                                <div className="flex items-center justify-between gap-2">
                                                    <div className="font-medium truncate">
                                                        {p.vendor} / {p.model}
                                                    </div>
                                                    <StatusBadge status={p.status} />
                                                </div>
                                                <div className="text-sm mt-1 font-semibold">{formatVnd(p.unit_price)}</div>
                                                <div className="text-xs text-muted-foreground mt-1">
                                                    {p.scope_org} • {p.effective_from} → {p.effective_to}
                                                </div>
                                            </div>
                                        ))}
                                    {priceLines.filter((p) => p.asset_code === draft.asset_code).length === 0 && (
                                        <div className="text-sm text-muted-foreground">Chưa có dòng giá.</div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </TabsContent>
            </Tabs>
        </Shell>
    );
}

function AlertsPage({ priceLines }: { priceLines: PriceLine[] }) {
    const today = "2025-12-28"; // fixed for demo
    const expiring = useMemo(() => priceLines.filter((p) => p.status === "ACTIVE" && withinDays(p.effective_to, 30, today)), [priceLines]);

    const assetsHavingActive = useMemo(() => {
        const m = new Map<string, boolean>();
        for (const p of priceLines) {
            if (p.status === "ACTIVE") m.set(p.asset_code, true);
        }
        return m;
    }, [priceLines]);

    // demo “thiếu giá” list: assets not present in active price lines
    const missing = useMemo(() => {
        // in real impl, compute from “popular assets” or assets used in PR recently
        const popular = ["LAPTOP_STD", "PRINTER_A4", "ROUTER_WIFI6"]; // include one missing
        return popular.filter((code) => !assetsHavingActive.get(code));
    }, [assetsHavingActive]);

    return (
        <Shell title="Cảnh báo (giá sắp hết hiệu lực / thiếu giá)">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                <div className="rounded-2xl border p-4">
                    <div className="text-sm text-muted-foreground">Hôm nay (demo)</div>
                    <div className="text-2xl font-semibold mt-1">{today}</div>
                    <div className="mt-3 flex flex-wrap gap-2">
                        <Badge variant="secondary">Job nhắc hạn</Badge>
                        <Badge variant="secondary">Notification</Badge>
                        <Badge variant="secondary">Dashboard</Badge>
                    </div>
                    <div className="mt-3 text-sm text-muted-foreground">
                        Mục tiêu: cảnh báo khi giá hết hạn/sắp hết hạn hoặc thiếu giá cho tài sản phổ biến.
                    </div>
                </div>

                <div className="lg:col-span-2 rounded-2xl border p-4">
                    <div className="flex items-center justify-between">
                        <div className="font-semibold">Giá sắp hết hiệu lực (≤ 30 ngày)</div>
                        <Badge variant="outline">{expiring.length} dòng</Badge>
                    </div>
                    <div className="mt-3 rounded-2xl border overflow-hidden">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Tài sản</TableHead>
                                    <TableHead>NCC/Model</TableHead>
                                    <TableHead>Hiệu lực đến</TableHead>
                                    <TableHead>Đơn giá</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {expiring.map((p) => (
                                    <TableRow key={p.id}>
                                        <TableCell>
                                            <div className="font-medium">{p.asset_code}</div>
                                            <div className="text-xs text-muted-foreground">{p.asset_name}</div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="font-medium">{p.vendor}</div>
                                            <div className="text-xs text-muted-foreground">{p.model}</div>
                                        </TableCell>
                                        <TableCell className="font-medium">{p.effective_to}</TableCell>
                                        <TableCell className="font-semibold">{formatVnd(p.unit_price)}</TableCell>
                                    </TableRow>
                                ))}
                                {expiring.length === 0 && (
                                    <TableRow>
                                        <TableCell colSpan={4} className="text-center text-sm text-muted-foreground py-8">
                                            Không có dòng giá sắp hết hạn.
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </div>
                </div>

                <div className="lg:col-span-3 rounded-2xl border p-4">
                    <div className="flex items-center justify-between">
                        <div className="font-semibold">Thiếu giá cho tài sản (demo)</div>
                        <Badge variant="outline">{missing.length} mã</Badge>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2">
                        {missing.map((code) => (
                            <Badge key={code} variant="destructive">
                                {code}
                            </Badge>
                        ))}
                        {missing.length === 0 && <div className="text-sm text-muted-foreground">Không có thiếu giá.</div>}
                    </div>
                    <div className="mt-3 text-sm text-muted-foreground">
                        Gợi ý xử lý: tạo dòng giá mới, import kho giá, hoặc gắn nguồn giá (báo giá/hợp đồng/thị trường) và trình phê duyệt.
                    </div>
                </div>
            </div>
        </Shell>
    );
}

export default function DTMSHH_Module12_Preview() {
    const [route, setRoute] = useState<"assets" | "price" | "alerts">("assets");
    const [assets, setAssets] = useState<Asset[]>(seedAssets);
    const [priceLines, setPriceLines] = useState<PriceLine[]>(seedPriceLines);

    return (
        <div className="min-h-screen bg-background p-4">
            <div className="max-w-7xl mx-auto">
                <div className="flex flex-col lg:flex-row gap-4">
                    <div className="lg:w-[280px]">
                        <Card className="rounded-2xl shadow-sm">
                            <CardHeader className="pb-2">
                                <CardTitle className="text-base">Sitemap (Module 12)</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-2">
                                <button
                                    onClick={() => setRoute("assets")}
                                    className={
                                        "w-full text-left rounded-xl px-3 py-2 border transition " + (route === "assets" ? "bg-muted" : "hover:bg-muted/40")
                                    }
                                >
                                    Danh mục tài sản chuẩn
                                </button>
                                <button
                                    onClick={() => setRoute("price")}
                                    className={
                                        "w-full text-left rounded-xl px-3 py-2 border transition " + (route === "price" ? "bg-muted" : "hover:bg-muted/40")
                                    }
                                >
                                    Kho giá (Price Book)
                                </button>
                                <button
                                    onClick={() => setRoute("alerts")}
                                    className={
                                        "w-full text-left rounded-xl px-3 py-2 border transition " + (route === "alerts" ? "bg-muted" : "hover:bg-muted/40")
                                    }
                                >
                                    Cảnh báo hiệu lực/thiếu giá
                                </button>
                                <Separator className="my-2" />
                                <div className="text-xs text-muted-foreground">
                                    Demo UI dựa trên mô tả Module 12 (master data) và kho giá theo hiệu lực/version.
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    <div className="flex-1">
                        {route === "assets" && <AssetCatalogPage assets={assets} setAssets={setAssets} />}
                        {route === "price" && <PriceBookPage assets={assets} priceLines={priceLines} setPriceLines={setPriceLines} />}
                        {route === "alerts" && <AlertsPage priceLines={priceLines} />}
                    </div>
                </div>
            </div>
        </div>
    );
}
