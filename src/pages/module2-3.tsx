import React, { useMemo, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { CheckCircle2, Clock, FileText, FolderOpen, GitBranch, History, Mail, Send, ShieldCheck, Upload, XCircle } from "lucide-react";

/**
 * DTMSHH – Module 02
 * M2-03: Case Detail (layout + tabs)
 * (Mock UI để preview, chưa gắn router/API)
 */

type BranchType = "DIRECT_PURCHASE" | "QUOTATION" | "TENDER_PREP";

type ApprovalStatus = "DRAFT" | "IN_PROGRESS" | "SUBMITTED_VOFFICE" | "APPROVED" | "REJECTED" | "RETURNED";

type DocType = "KHLCNT" | "HSMT" | "HSYC" | "TTR" | "BBMBG" | "PO" | "QUOTE";

type DocItem = {
    id: string;
    type: DocType;
    title: string;
    version: string;
    updatedAt: string;
    status: "DRAFT" | "FINAL";
    storagePath: string;
};

type AuditItem = {
    id: string;
    at: string;
    actor: string;
    action: string;
    detail: string;
};

type CaseDetail = {
    id: string;
    prCode: string;
    title: string;
    requesterOrg: string;
    branch: BranchType;
    status: ApprovalStatus;
    deadline: string;
    createdAt: string;
    createdBy: string;
    docs: DocItem[];
    audit: AuditItem[];
};

const BRANCH_LABEL: Record<BranchType, string> = {
    DIRECT_PURCHASE: "HĐNT / Đặt hàng",
    QUOTATION: "Chào giá / Lấy báo giá",
    TENDER_PREP: "Đấu thầu – Chuẩn bị HSMT/HSYC",
};

function statusMeta(status: ApprovalStatus) {
    switch (status) {
        case "DRAFT":
            return { label: "Nháp", icon: <Clock className="h-4 w-4" />, variant: "secondary" };
        case "IN_PROGRESS":
            return { label: "Đang xử lý", icon: <Clock className="h-4 w-4" />, variant: "secondary" };
        case "SUBMITTED_VOFFICE":
            return { label: "Đang trình ký", icon: <Send className="h-4 w-4" />, variant: "secondary" };
        case "APPROVED":
            return { label: "Đã duyệt", icon: <CheckCircle2 className="h-4 w-4" />, variant: "default" };
        case "RETURNED":
            return { label: "Trả lại", icon: <History className="h-4 w-4" />, variant: "secondary" };
        case "REJECTED":
            return { label: "Không duyệt", icon: <XCircle className="h-4 w-4" />, variant: "destructive" };
        default:
            return { label: status, icon: <Clock className="h-4 w-4" />, variant: "secondary" };
    }
}

function DocTypeLabel(t: DocType) {
    const map: Record<DocType, string> = {
        KHLCNT: "KHLCNT",
        HSMT: "HSMT",
        HSYC: "HSYC",
        TTR: "Tờ trình",
        BBMBG: "BB mở báo giá",
        PO: "Đơn đặt hàng",
        QUOTE: "Báo giá",
    };
    return map[t] ?? t;
}

const MOCK_CASE: CaseDetail = {
    id: "CS-00043",
    prCode: "PR-2025-12-191",
    title: "Lập HSYC gói mua dịch vụ bảo trì UPS",
    requesterOrg: "Khối CNTT",
    branch: "TENDER_PREP",
    status: "SUBMITTED_VOFFICE",
    deadline: "2026-01-05",
    createdAt: "2025-12-21 11:40",
    createdBy: "Trần Minh",
    docs: [
        {
            id: "D1",
            type: "KHLCNT",
            title: "Kế hoạch lựa chọn nhà thầu",
            version: "v1.0",
            updatedAt: "2025-12-22 08:10",
            status: "FINAL",
            storagePath: "/dms/CS-00043/KHLCNT_v1.0.pdf",
        },
        {
            id: "D2",
            type: "HSYC",
            title: "Hồ sơ yêu cầu",
            version: "v1.1",
            updatedAt: "2025-12-23 17:20",
            status: "FINAL",
            storagePath: "/dms/CS-00043/HSYC_v1.1.docx",
        },
    ],
    audit: [
        {
            id: "A1",
            at: "2025-12-23 17:30",
            actor: "Trần Minh",
            action: "Trình ký VOffice",
            detail: "HSYC v1.1 + KHLCNT v1.0",
        },
        {
            id: "A2",
            at: "2025-12-24 09:02",
            actor: "VOffice",
            action: "Đã tiếp nhận hồ sơ",
            detail: "Mã trình ký: VO-882011",
        },
    ],
};

export default function M2CaseDetailPage() {
    const [data, setData] = useState<CaseDetail>(MOCK_CASE);

    const meta = useMemo(() => statusMeta(data.status), [data.status]);

    function pushAudit(actor: string, action: string, detail: string) {
        setData((prev) => ({
            ...prev,
            audit: [
                {
                    id: "A" + Math.random().toString(16).slice(2),
                    at: new Date().toLocaleString("vi-VN"),
                    actor,
                    action,
                    detail,
                },
                ...prev.audit,
            ],
        }));
    }

    function submitVOffice() {
        if (data.status === "APPROVED") return;
        setData((prev) => ({ ...prev, status: "SUBMITTED_VOFFICE" }));
        pushAudit("Người dùng", "Trình ký VOffice", "Gửi bộ hồ sơ trình ký");
    }

    function vofficeApprove() {
        setData((prev) => ({ ...prev, status: "APPROVED" }));
        pushAudit("VOffice", "Duyệt", "Hồ sơ đã được phê duyệt");
    }

    function vofficeReturn() {
        setData((prev) => ({ ...prev, status: "RETURNED" }));
        pushAudit("VOffice", "Trả lại", "Yêu cầu bổ sung hồ sơ");
    }

    function vofficeReject() {
        setData((prev) => ({ ...prev, status: "REJECTED" }));
        pushAudit("VOffice", "Không duyệt", "Hồ sơ bị từ chối");
    }

    function addDoc(doc: Omit<DocItem, "id" | "updatedAt">) {
        setData((prev) => ({
            ...prev,
            docs: [
                {
                    id: "D" + Math.random().toString(16).slice(2),
                    updatedAt: new Date().toLocaleString("vi-VN"),
                    ...doc,
                },
                ...prev.docs,
            ],
        }));
        pushAudit("Người dùng", "Thêm tài liệu", `${DocTypeLabel(doc.type)} • ${doc.title}`);
    }

    const canPublish = data.status === "APPROVED" && data.branch === "TENDER_PREP";

    return (
        <div className="min-h-[calc(100vh-24px)] bg-background p-4">
            <div className="mx-auto max-w-7xl space-y-4">
                {/* Header */}
                <Card className="rounded-3xl">
                    <CardHeader>
                        <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                            <div className="min-w-0">
                                <div className="text-sm text-muted-foreground">ĐTMSHH • Module 02</div>
                                <CardTitle className="mt-1 flex flex-wrap items-center gap-2">
                                    <span className="truncate">{data.id}</span>
                                    <Badge variant={meta.variant as any} className="rounded-full">
                                        <span className="mr-2 inline-flex">{meta.icon}</span>
                                        {meta.label}
                                    </Badge>
                                    <Badge variant="outline" className="rounded-full">
                                        <GitBranch className="mr-2 h-3.5 w-3.5" />
                                        {BRANCH_LABEL[data.branch]}
                                    </Badge>
                                </CardTitle>
                                <CardDescription className="mt-2">
                                    {data.title} • {data.requesterOrg}
                                </CardDescription>
                                <div className="mt-3 flex flex-wrap items-center gap-2">
                                    <Chip label={`PR: ${data.prCode}`} />
                                    <Chip label={`Deadline: ${data.deadline}`} icon={<Clock className="h-4 w-4" />} />
                                    <Chip label={`Tạo: ${data.createdAt} • ${data.createdBy}`} />
                                </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                                <Select
                                    value={data.branch}
                                    onValueChange={(v) => {
                                        const branch = v as BranchType;
                                        setData((prev) => ({ ...prev, branch }));
                                        pushAudit("Người dùng", "Chuyển nhánh", BRANCH_LABEL[branch]);
                                    }}
                                >
                                    <SelectTrigger className="w-[280px] rounded-2xl">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="DIRECT_PURCHASE">{BRANCH_LABEL.DIRECT_PURCHASE}</SelectItem>
                                        <SelectItem value="QUOTATION">{BRANCH_LABEL.QUOTATION}</SelectItem>
                                        <SelectItem value="TENDER_PREP">{BRANCH_LABEL.TENDER_PREP}</SelectItem>
                                    </SelectContent>
                                </Select>

                                <Button className="rounded-2xl" onClick={submitVOffice}>
                                    <Send className="mr-2 h-4 w-4" /> Trình ký
                                </Button>

                                <Button
                                    variant="secondary"
                                    className="rounded-2xl"
                                    disabled={data.status !== "SUBMITTED_VOFFICE"}
                                    onClick={vofficeApprove}
                                    title="Demo callback"
                                >
                                    <CheckCircle2 className="mr-2 h-4 w-4" /> Duyệt
                                </Button>

                                <Button
                                    variant="secondary"
                                    className="rounded-2xl"
                                    disabled={data.status !== "SUBMITTED_VOFFICE"}
                                    onClick={vofficeReturn}
                                    title="Demo callback"
                                >
                                    <History className="mr-2 h-4 w-4" /> Trả lại
                                </Button>

                                <Button
                                    variant="destructive"
                                    className="rounded-2xl"
                                    disabled={data.status !== "SUBMITTED_VOFFICE"}
                                    onClick={vofficeReject}
                                    title="Demo callback"
                                >
                                    <XCircle className="mr-2 h-4 w-4" /> Không duyệt
                                </Button>
                            </div>
                        </div>
                    </CardHeader>
                </Card>

                {/* Tabs */}
                <Card className="rounded-3xl">
                    <CardContent className="pt-6">
                        <Tabs defaultValue="overview" className="w-full">
                            <TabsList className="flex w-full flex-wrap justify-start gap-2 rounded-2xl">
                                <TabsTrigger value="overview" className="rounded-2xl">
                                    Tổng quan
                                </TabsTrigger>
                                <TabsTrigger value="documents" className="rounded-2xl">
                                    Tài liệu & DMS
                                </TabsTrigger>
                                <TabsTrigger value="approval" className="rounded-2xl">
                                    Trình ký
                                </TabsTrigger>
                                <TabsTrigger value="audit" className="rounded-2xl">
                                    Audit
                                </TabsTrigger>
                            </TabsList>

                            {/* OVERVIEW */}
                            <TabsContent value="overview" className="mt-4 space-y-4">
                                <div className="grid gap-4 md:grid-cols-2">
                                    <InfoCard
                                        title="Tích hợp bắt buộc"
                                        desc="Mô phỏng các tích hợp cốt lõi của Module 02."
                                        items={[
                                            { icon: <ShieldCheck className="h-4 w-4" />, text: "SSO: lấy user/org/role" },
                                            { icon: <Send className="h-4 w-4" />, text: "VOffice: trình ký + callback" },
                                            { icon: <FolderOpen className="h-4 w-4" />, text: "DMS: lưu file + version" },
                                            { icon: <Mail className="h-4 w-4" />, text: "Notification/Email: lấy báo giá" },
                                        ]}
                                    />

                                    <Card className="rounded-3xl">
                                        <CardHeader>
                                            <CardTitle className="text-base">Gate trạng thái</CardTitle>
                                            <CardDescription>Một số nút chỉ mở khi “Đã duyệt”.</CardDescription>
                                        </CardHeader>
                                        <CardContent className="space-y-3">
                                            <GateRow label="Cho phép phát hành (nhánh đấu thầu)" ok={canPublish} />
                                            <GateRow label="Cho phép chỉnh sửa nội dung" ok={data.status !== "APPROVED"} />
                                            <GateRow label="Cho phép trình ký" ok={data.docs.length > 0} />
                                            <Button
                                                className="w-full rounded-2xl"
                                                disabled={!canPublish}
                                                onClick={() => pushAudit("Người dùng", "Phát hành hồ sơ", "Chuyển Module 03 (demo)")}
                                            >
                                                <CheckCircle2 className="mr-2 h-4 w-4" /> Phát hành (demo)
                                            </Button>
                                        </CardContent>
                                    </Card>
                                </div>
                            </TabsContent>

                            {/* DOCUMENTS */}
                            <TabsContent value="documents" className="mt-4 space-y-4">
                                <div className="grid gap-4 lg:grid-cols-12">
                                    <Card className="rounded-3xl lg:col-span-8">
                                        <CardHeader>
                                            <CardTitle className="text-base">Danh sách tài liệu</CardTitle>
                                            <CardDescription>Mỗi file có metadata: type, version, path (DMS).</CardDescription>
                                        </CardHeader>
                                        <CardContent className="space-y-2">
                                            <div className="grid grid-cols-12 gap-2 border-b pb-2 text-xs font-medium text-muted-foreground">
                                                <div className="col-span-2">Loại</div>
                                                <div className="col-span-6">Tiêu đề</div>
                                                <div className="col-span-1">Ver</div>
                                                <div className="col-span-3">Cập nhật</div>
                                            </div>
                                            {data.docs.map((d) => (
                                                <div key={d.id} className="grid grid-cols-12 gap-2 py-2 text-sm hover:bg-muted/30 rounded-xl px-2">
                                                    <div className="col-span-2 flex items-center gap-2">
                                                        <FileText className="h-4 w-4" />
                                                        <span className="font-medium">{DocTypeLabel(d.type)}</span>
                                                    </div>
                                                    <div className="col-span-6">
                                                        <div className="font-medium line-clamp-1">{d.title}</div>
                                                        <div className="text-xs text-muted-foreground line-clamp-1">{d.storagePath}</div>
                                                    </div>
                                                    <div className="col-span-1">{d.version}</div>
                                                    <div className="col-span-3 text-xs text-muted-foreground">{d.updatedAt}</div>
                                                </div>
                                            ))}
                                            {data.docs.length === 0 && (
                                                <div className="rounded-2xl border border-dashed p-8 text-center text-sm text-muted-foreground">
                                                    Chưa có tài liệu.
                                                </div>
                                            )}
                                        </CardContent>
                                    </Card>

                                    <Card className="rounded-3xl lg:col-span-4">
                                        <CardHeader>
                                            <CardTitle className="text-base">Thao tác tài liệu (demo)</CardTitle>
                                            <CardDescription>Sinh template hoặc upload file để lưu DMS.</CardDescription>
                                        </CardHeader>
                                        <CardContent className="space-y-3">
                                            <TemplateQuickAdd caseId={data.id} onAdd={(doc) => addDoc(doc)} locked={data.status === "APPROVED"} />
                                            <Separator />
                                            <UploadQuickAdd caseId={data.id} onAdd={(doc) => addDoc(doc)} locked={data.status === "APPROVED"} />
                                            <div className="text-xs text-muted-foreground">* Thực tế sẽ gắn File Storage/DMS + quyền truy cập.</div>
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
                                            <CardDescription>(Demo) Chọn tài liệu cần đưa lên VOffice.</CardDescription>
                                        </CardHeader>
                                        <CardContent className="space-y-2">
                                            <div className="rounded-2xl border p-3">
                                                <div className="text-sm font-semibold">Gợi ý theo nhánh</div>
                                                <div className="mt-2 text-sm text-muted-foreground">
                                                    {data.branch === "TENDER_PREP" && "KHLCNT + HSMT/HSYC + phụ lục"}
                                                    {data.branch === "QUOTATION" && "Báo giá + BBMBG + TTR"}
                                                    {data.branch === "DIRECT_PURCHASE" && "PO/HĐNT + tờ trình (nếu có)"}
                                                </div>
                                            </div>
                                            <div className="rounded-2xl border p-3">
                                                <div className="text-sm font-semibold">Tài liệu hiện có</div>
                                                <div className="mt-2 space-y-2">
                                                    {data.docs.slice(0, 6).map((d) => (
                                                        <div key={d.id} className="flex items-center justify-between rounded-xl border p-2">
                                                            <div className="min-w-0">
                                                                <div className="text-sm font-medium truncate">
                                                                    {DocTypeLabel(d.type)} • {d.title}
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
                                                    {data.docs.length === 0 && <div className="text-sm text-muted-foreground">Chưa có tài liệu.</div>}
                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>

                                    <Card className="rounded-3xl">
                                        <CardHeader>
                                            <CardTitle className="text-base">Theo dõi VOffice</CardTitle>
                                            <CardDescription>Demo trạng thái + hành động callback.</CardDescription>
                                        </CardHeader>
                                        <CardContent className="space-y-3">
                                            <div className="rounded-2xl border p-3">
                                                <div className="text-xs text-muted-foreground">Trạng thái hiện tại</div>
                                                <div className="mt-1 flex items-center gap-2 text-sm font-semibold">
                                                    {meta.icon} {meta.label}
                                                </div>
                                            </div>

                                            <Button className="w-full rounded-2xl" onClick={submitVOffice}>
                                                <Send className="mr-2 h-4 w-4" /> Trình ký VOffice
                                            </Button>

                                            <div className="rounded-2xl border border-dashed p-3">
                                                <div className="text-xs text-muted-foreground">Gợi ý kỹ thuật</div>
                                                <div className="mt-2 space-y-2 text-sm text-muted-foreground">
                                                    <div className="flex items-start gap-2">
                                                        <CheckCircle2 className="mt-0.5 h-4 w-4" />
                                                        Callback cập nhật trạng thái + audit.
                                                    </div>
                                                    <div className="flex items-start gap-2">
                                                        <CheckCircle2 className="mt-0.5 h-4 w-4" />
                                                        Outbox/Retry để đảm bảo gửi trình ký không mất.
                                                    </div>
                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>
                                </div>
                            </TabsContent>

                            {/* AUDIT */}
                            <TabsContent value="audit" className="mt-4">
                                <Card className="rounded-3xl">
                                    <CardHeader>
                                        <CardTitle className="text-base">Audit log</CardTitle>
                                        <CardDescription>Ghi nhận thao tác người dùng/hệ thống/VOffice.</CardDescription>
                                    </CardHeader>
                                    <CardContent className="space-y-2">
                                        {data.audit.map((a) => (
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
                            </TabsContent>
                        </Tabs>
                    </CardContent>
                </Card>

                <div className="text-xs text-muted-foreground">
                    Tiếp theo: tách trang theo nhánh (DIRECT_PURCHASE / QUOTATION / TENDER_PREP) hoặc làm router từ list → detail.
                </div>
            </div>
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

function GateRow({ label, ok }: { label: string; ok: boolean }) {
    return (
        <div className="flex items-center justify-between rounded-xl border p-3">
            <div className="text-sm">{label}</div>
            {ok ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4 text-muted-foreground" />}
        </div>
    );
}

function InfoCard({ title, desc, items }: { title: string; desc: string; items: { icon: React.ReactNode; text: string }[] }) {
    return (
        <Card className="rounded-3xl">
            <CardHeader>
                <CardTitle className="text-base">{title}</CardTitle>
                <CardDescription>{desc}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
                {items.map((it, idx) => (
                    <div key={idx} className="flex items-start gap-2 text-sm text-muted-foreground">
                        <span className="mt-0.5">{it.icon}</span>
                        <span>{it.text}</span>
                    </div>
                ))}
            </CardContent>
        </Card>
    );
}

function TemplateQuickAdd({ caseId, onAdd, locked }: { caseId: string; onAdd: (doc: Omit<DocItem, "id" | "updatedAt">) => void; locked: boolean }) {
    const [type, setType] = useState<DocType>("HSYC");
    const [title, setTitle] = useState("Hồ sơ yêu cầu");
    const [version, setVersion] = useState("v0.1");

    return (
        <div className="space-y-3">
            <div className="text-sm font-semibold">Sinh từ template</div>
            <Select value={type} onValueChange={(v) => setType(v as DocType)}>
                <SelectTrigger className="rounded-2xl" disabled={locked}>
                    <SelectValue />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="KHLCNT">KHLCNT</SelectItem>
                    <SelectItem value="HSMT">HSMT</SelectItem>
                    <SelectItem value="HSYC">HSYC</SelectItem>
                    <SelectItem value="TTR">Tờ trình</SelectItem>
                    <SelectItem value="BBMBG">BB mở báo giá</SelectItem>
                    <SelectItem value="PO">Đơn đặt hàng</SelectItem>
                </SelectContent>
            </Select>
            <Input className="rounded-2xl" disabled={locked} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Tiêu đề" />
            <Input className="rounded-2xl" disabled={locked} value={version} onChange={(e) => setVersion(e.target.value)} placeholder="Version" />
            <Button
                className="w-full rounded-2xl"
                disabled={locked}
                onClick={() =>
                    onAdd({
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
        </div>
    );
}

function UploadQuickAdd({ caseId, onAdd, locked }: { caseId: string; onAdd: (doc: Omit<DocItem, "id" | "updatedAt">) => void; locked: boolean }) {
    const [title, setTitle] = useState("Báo giá");
    const [note, setNote] = useState("");

    return (
        <div className="space-y-3">
            <div className="text-sm font-semibold">Upload file (demo)</div>
            <Input className="rounded-2xl" disabled={locked} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Tên file / mô tả" />
            <Textarea className="rounded-2xl" disabled={locked} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Ghi chú (tuỳ chọn)" />
            <Button
                variant="secondary"
                className="w-full rounded-2xl"
                disabled={locked}
                onClick={() =>
                    onAdd({
                        type: "QUOTE",
                        title: title || "Báo giá",
                        version: "v1.0",
                        status: "FINAL",
                        storagePath: `/dms/${caseId}/QUOTE_v1.0.pdf`,
                    })
                }
            >
                <Upload className="mr-2 h-4 w-4" /> Tạo file upload
            </Button>
            {note ? <div className="text-xs text-muted-foreground">Ghi chú: {note}</div> : null}
        </div>
    );
}
