import React, { useEffect, useMemo, useRef, useState } from "react";

// DTMSHH - Module 08 (LCNT Approval & Issuance)
// Single-file demo UI for preview purpose (no external router; uses window.location.hash).

type Role = "INTERNAL" | "VENDOR";

type AwardStatus = "DRAFT" | "IN_APPROVAL" | "APPROVED" | "RETURNED" | "REJECTED" | "ISSUED";

type VOfficeStatus = "NOT_SENT" | "SENT" | "IN_REVIEW" | "APPROVED" | "RETURNED" | "REJECTED";

type DocType = "EVALUATION_REPORT" | "NEGOTIATION_MINUTES" | "PROPOSAL" | "SUBMISSION_NOTE" | "DRAFT_DECISION" | "SIGNED_DECISION" | "NOTICE";

type Attachment = {
    id: string;
    name: string;
    type: DocType;
    createdAt: string;
    version?: number;
};

type Package = {
    id: string;
    code: string;
    name: string;
    category: string;
    budget: number;
};

type AwardApprovalRequest = {
    id: string;
    packageId: string;
    proposalId: string;
    status: AwardStatus;
    version: number;
    createdAt: string;
    updatedAt: string;
    createdBy: string;
    vofficeRef?: string;
    vofficeStatus: VOfficeStatus;
    decisionNo?: string;
    issuedAt?: string;
    winnerVendorName?: string;
    notes?: string;
    attachments: Attachment[];
};

type VendorNotice = {
    id: string;
    packageCode: string;
    packageName: string;
    decisionNo: string;
    issuedAt: string;
    isRead: boolean;
    hasAcknowledged: boolean;
    attachmentId: string;
};

function nowIso() {
    const d = new Date();
    const pad = (n: number) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function money(n: number) {
    return n.toLocaleString("vi-VN");
}

function uid(prefix = "id") {
    return `${prefix}_${Math.random().toString(16).slice(2)}_${Date.now().toString(16)}`;
}

function cx(...s: Array<string | false | null | undefined>) {
    return s.filter(Boolean).join(" ");
}

function getHashPath() {
    const raw = window.location.hash || "#/";
    return raw.replace(/^#/, "");
}

function setHashPath(path: string) {
    window.location.hash = `#${path.startsWith("/") ? path : `/${path}`}`;
}

function PageShell(props: { role: Role; onRoleChange: (r: Role) => void; title: string; subtitle?: string; left: React.ReactNode; children: React.ReactNode }) {
    return (
        <div className="min-h-screen bg-white text-black">
            <div className="sticky top-0 z-20 border-b bg-white">
                <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
                    <div>
                        <div className="text-lg font-semibold">DTMSHH • Module 08</div>
                        <div className="text-sm text-black/70">
                            {props.title}
                            {props.subtitle ? ` • ${props.subtitle}` : ""}
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <span className="text-sm text-black/70">Vai trò:</span>
                        <button
                            className={cx("rounded-md border px-3 py-1 text-sm", props.role === "INTERNAL" && "bg-black/5")}
                            onClick={() => props.onRoleChange("INTERNAL")}
                        >
                            Nội bộ SHB
                        </button>
                        <button
                            className={cx("rounded-md border px-3 py-1 text-sm", props.role === "VENDOR" && "bg-black/5")}
                            onClick={() => props.onRoleChange("VENDOR")}
                        >
                            Nhà thầu
                        </button>
                    </div>
                </div>
            </div>

            <div className="mx-auto grid max-w-6xl grid-cols-12 gap-4 px-4 py-4">
                <aside className="col-span-12 md:col-span-3">{props.left}</aside>
                <main className="col-span-12 md:col-span-9">{props.children}</main>
            </div>

            <div className="mx-auto max-w-6xl px-4 pb-10 text-xs text-black/60">
                Demo UI preview (mock data, mock actions). Nội dung có thể điều chỉnh theo design token/UX của SHB.
            </div>
        </div>
    );
}

function Card(props: { title: string; right?: React.ReactNode; children: React.ReactNode }) {
    return (
        <div className="rounded-xl border bg-white shadow-sm">
            <div className="flex items-start justify-between gap-3 border-b px-4 py-3">
                <div className="font-semibold">{props.title}</div>
                {props.right}
            </div>
            <div className="px-4 py-3">{props.children}</div>
        </div>
    );
}

function StatusBadge({ status }: { status: AwardStatus }) {
    const label: Record<AwardStatus, string> = {
        DRAFT: "Nháp",
        IN_APPROVAL: "Đang trình VOffice",
        APPROVED: "Đã duyệt",
        RETURNED: "Trả lại / yêu cầu bổ sung",
        REJECTED: "Từ chối",
        ISSUED: "Đã ban hành",
    };
    return <span className="inline-flex items-center rounded-full border bg-black/5 px-2 py-1 text-xs">{label[status]}</span>;
}

function VOfficeBadge({ s }: { s: VOfficeStatus }) {
    const label: Record<VOfficeStatus, string> = {
        NOT_SENT: "Chưa gửi",
        SENT: "Đã gửi",
        IN_REVIEW: "Đang duyệt",
        APPROVED: "Đã duyệt",
        RETURNED: "Trả lại",
        REJECTED: "Từ chối",
    };
    return <span className="inline-flex items-center rounded-full border bg-white px-2 py-1 text-xs">VOffice: {label[s]}</span>;
}

function Button(props: { children: React.ReactNode; onClick?: () => void; variant?: "primary" | "default" | "danger"; disabled?: boolean; title?: string }) {
    const v = props.variant ?? "default";
    return (
        <button
            title={props.title}
            disabled={props.disabled}
            onClick={props.onClick}
            className={cx(
                "rounded-md border px-3 py-2 text-sm",
                v === "primary" && "bg-black text-white border-black",
                v === "default" && "bg-white",
                v === "danger" && "bg-white border-black",
                props.disabled && "opacity-50 cursor-not-allowed",
            )}
        >
            {props.children}
        </button>
    );
}

function Input(props: { value: string; onChange: (v: string) => void; placeholder?: string }) {
    return (
        <input
            value={props.value}
            onChange={(e) => props.onChange(e.target.value)}
            placeholder={props.placeholder}
            className="w-full rounded-md border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-black/10"
        />
    );
}

function Select<T extends string>(props: { value: T; onChange: (v: T) => void; options: Array<{ value: T; label: string }> }) {
    return (
        <select
            value={props.value}
            onChange={(e) => props.onChange(e.target.value as T)}
            className="w-full rounded-md border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-black/10"
        >
            {props.options.map((o) => (
                <option key={o.value} value={o.value}>
                    {o.label}
                </option>
            ))}
        </select>
    );
}

function Table(props: { columns: string[]; children: React.ReactNode }) {
    return (
        <div className="overflow-x-auto rounded-xl border">
            <table className="w-full text-left text-sm">
                <thead className="bg-black/5">
                    <tr>
                        {props.columns.map((c) => (
                            <th key={c} className="px-3 py-2 font-semibold">
                                {c}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>{props.children}</tbody>
            </table>
        </div>
    );
}

function RowActions(props: { children: React.ReactNode }) {
    return <div className="flex flex-wrap items-center gap-2">{props.children}</div>;
}

function Separator() {
    return <div className="my-3 h-px bg-black/10" />;
}

function NavGroup(props: { title: string; items: Array<{ label: string; path: string }> }) {
    const current = getHashPath();
    return (
        <div className="mb-3">
            <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-black/60">{props.title}</div>
            <div className="rounded-xl border bg-white">
                {props.items.map((it, idx) => (
                    <button
                        key={it.path}
                        onClick={() => setHashPath(it.path)}
                        className={cx("w-full px-3 py-2 text-left text-sm", idx !== 0 && "border-t", current === it.path && "bg-black/5")}
                    >
                        {it.label}
                    </button>
                ))}
            </div>
        </div>
    );
}

function useHashRouter() {
    const [path, setPath] = useState(getHashPath());
    useEffect(() => {
        const onHash = () => setPath(getHashPath());
        window.addEventListener("hashchange", onHash);
        return () => window.removeEventListener("hashchange", onHash);
    }, []);
    return path;
}

function parsePath(path: string) {
    // simple matcher
    const parts = path.split("/").filter(Boolean);
    return parts;
}

function safeDateValue(s?: string) {
    if (!s) return "";
    const d = new Date(s.replace(" ", "T"));
    if (Number.isNaN(d.getTime())) return "";
    const pad = (n: number) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function App() {
    const path = useHashRouter();
    const [role, setRole] = useState<Role>("INTERNAL");

    const [packages] = useState<Package[]>([
        {
            id: "PKG_001",
            code: "GTH_2025_001",
            name: "Mua sắm thiết bị mạng chi nhánh",
            category: "CNTT",
            budget: 5400000000,
        },
        {
            id: "PKG_002",
            code: "GTH_2025_002",
            name: "Dịch vụ bảo trì hệ thống máy chủ",
            category: "Dịch vụ",
            budget: 2100000000,
        },
        {
            id: "PKG_003",
            code: "GTH_2025_003",
            name: "Mua sắm laptop nhân sự",
            category: "Tài sản",
            budget: 980000000,
        },
        {
            id: "PKG_004",
            code: "GTH_2025_004",
            name: "Dịch vụ tư vấn triển khai",
            category: "Tư vấn",
            budget: 3300000000,
        },
    ]);

    const [requests, setRequests] = useState<AwardApprovalRequest[]>([
        {
            id: "AR_1001",
            packageId: "PKG_001",
            proposalId: "AP_7001",
            status: "DRAFT",
            version: 1,
            createdAt: "2025-12-20 09:15",
            updatedAt: "2025-12-26 16:10",
            createdBy: "cb_dauthau_01",
            vofficeStatus: "NOT_SENT",
            winnerVendorName: "Công ty A",
            attachments: [
                { id: "DOC_1", name: "Báo cáo đánh giá HSDT.pdf", type: "EVALUATION_REPORT", createdAt: "2025-12-20 10:00" },
                { id: "DOC_2", name: "Biên bản đàm phán.pdf", type: "NEGOTIATION_MINUTES", createdAt: "2025-12-21 15:20" },
                { id: "DOC_3", name: "Tờ trình kết quả LCNT.docx", type: "SUBMISSION_NOTE", createdAt: "2025-12-26 15:55" },
            ],
        },
        {
            id: "AR_1002",
            packageId: "PKG_002",
            proposalId: "AP_7002",
            status: "IN_APPROVAL",
            version: 1,
            createdAt: "2025-12-18 11:40",
            updatedAt: "2025-12-27 10:05",
            createdBy: "cb_dauthau_02",
            vofficeRef: "VOF_889912",
            vofficeStatus: "IN_REVIEW",
            winnerVendorName: "Công ty B",
            attachments: [
                { id: "DOC_4", name: "Báo cáo đánh giá HSDT.pdf", type: "EVALUATION_REPORT", createdAt: "2025-12-18 13:00" },
                { id: "DOC_5", name: "Dự thảo quyết định LCNT.docx", type: "DRAFT_DECISION", createdAt: "2025-12-19 09:30" },
            ],
        },
        {
            id: "AR_1003",
            packageId: "PKG_003",
            proposalId: "AP_7003",
            status: "APPROVED",
            version: 1,
            createdAt: "2025-12-10 14:12",
            updatedAt: "2025-12-27 09:00",
            createdBy: "cb_dauthau_01",
            vofficeRef: "VOF_889900",
            vofficeStatus: "APPROVED",
            winnerVendorName: "Công ty C",
            attachments: [
                { id: "DOC_6", name: "Báo cáo đánh giá HSDT.pdf", type: "EVALUATION_REPORT", createdAt: "2025-12-10 15:10" },
                { id: "DOC_7", name: "Dự thảo quyết định LCNT.docx", type: "DRAFT_DECISION", createdAt: "2025-12-11 09:15" },
            ],
        },
        {
            id: "AR_1004",
            packageId: "PKG_004",
            proposalId: "AP_7004",
            status: "ISSUED",
            version: 1,
            createdAt: "2025-12-01 08:30",
            updatedAt: "2025-12-22 17:45",
            createdBy: "cb_dauthau_03",
            vofficeRef: "VOF_889777",
            vofficeStatus: "APPROVED",
            decisionNo: "QĐ-123/2025/SHB",
            issuedAt: "2025-12-22 17:30",
            winnerVendorName: "Công ty D",
            attachments: [
                { id: "DOC_8", name: "Quyết định LCNT (đã ký).pdf", type: "SIGNED_DECISION", createdAt: "2025-12-22 17:30", version: 1 },
                { id: "DOC_9", name: "Thông báo trúng thầu.pdf", type: "NOTICE", createdAt: "2025-12-22 17:40", version: 1 },
            ],
        },
    ]);

    const [vendorNotices, setVendorNotices] = useState<VendorNotice[]>([
        {
            id: "NT_01",
            packageCode: "GTH_2025_004",
            packageName: "Dịch vụ tư vấn triển khai",
            decisionNo: "QĐ-123/2025/SHB",
            issuedAt: "2025-12-22 17:30",
            isRead: false,
            hasAcknowledged: false,
            attachmentId: "DOC_8",
        },
    ]);

    const [audit, setAudit] = useState<Array<{ at: string; actor: string; action: string; target: string }>>([
        { at: "2025-12-22 17:45", actor: "cb_dauthau_03", action: "ISSUE_DECISION", target: "AR_1004" },
        { at: "2025-12-27 10:05", actor: "system", action: "SYNC_VOFFICE_STATUS", target: "AR_1002" },
    ]);

    // Ensure default landing
    useEffect(() => {
        if (!window.location.hash) setHashPath("/internal/awards");
    }, []);

    // When role changes, route to its home
    useEffect(() => {
        const parts = parsePath(path);
        if (role === "INTERNAL") {
            if (parts[0] !== "internal") setHashPath("/internal/awards");
        } else {
            if (parts[0] !== "vendor") setHashPath("/vendor/notices");
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [role]);

    const leftNav = useMemo(() => {
        if (role === "INTERNAL") {
            return (
                <div className="space-y-3">
                    <NavGroup
                        title="Trình duyệt & ban hành"
                        items={[
                            { label: "Danh sách hồ sơ LCNT", path: "/internal/awards" },
                            { label: "Nhật ký kiểm toán", path: "/internal/audit" },
                            { label: "Hướng dẫn & quy tắc", path: "/internal/help" },
                        ]}
                    />
                    <Card title="Gợi ý thao tác">
                        <div className="text-sm text-black/70">
                            <div className="mb-2">Luồng chuẩn:</div>
                            <ol className="list-decimal pl-5">
                                <li>Tổng hợp hồ sơ LCNT từ Module 07</li>
                                <li>Trình ký VOffice</li>
                                <li>Đồng bộ kết quả phê duyệt</li>
                                <li>Ban hành quyết định + thông báo</li>
                                <li>Khóa sửa, chỉ tạo phiên bản mới khi điều chỉnh</li>
                            </ol>
                        </div>
                    </Card>
                </div>
            );
        }

        return (
            <div className="space-y-3">
                <NavGroup
                    title="Kết quả lựa chọn nhà thầu"
                    items={[
                        { label: "Thông báo kết quả", path: "/vendor/notices" },
                        { label: "Hồ sơ của tôi", path: "/vendor/profile" },
                    ]}
                />
                <Card title="Lưu ý">
                    <div className="text-sm text-black/70">Bạn có thể tải quyết định/biểu mẫu và xác nhận đã nhận thông báo trên portal.</div>
                </Card>
            </div>
        );
    }, [role, path]);

    function findPkg(packageId: string) {
        return packages.find((p) => p.id === packageId);
    }

    function upsertAudit(actor: string, action: string, target: string) {
        setAudit((prev) => [{ at: nowIso(), actor, action, target }, ...prev]);
    }

    // Internal actions
    function submitToVOffice(reqId: string) {
        setRequests((prev) =>
            prev.map((r) => {
                if (r.id !== reqId) return r;
                if (r.status !== "DRAFT" && r.status !== "RETURNED") return r;
                return {
                    ...r,
                    status: "IN_APPROVAL",
                    vofficeRef: r.vofficeRef ?? `VOF_${Math.floor(800000 + Math.random() * 199999)}`,
                    vofficeStatus: "SENT",
                    updatedAt: nowIso(),
                };
            }),
        );
        upsertAudit("cb_dauthau_01", "SUBMIT_VOFFICE", reqId);
    }

    function refreshVOffice(reqId: string) {
        // mock: if IN_APPROVAL -> switch to APPROVED or RETURNED
        setRequests((prev) =>
            prev.map((r) => {
                if (r.id !== reqId) return r;
                if (r.status !== "IN_APPROVAL") return r;
                const coin = Math.random();
                if (coin < 0.6) {
                    return { ...r, status: "APPROVED", vofficeStatus: "APPROVED", updatedAt: nowIso() };
                }
                if (coin < 0.9) {
                    return {
                        ...r,
                        status: "RETURNED",
                        vofficeStatus: "RETURNED",
                        notes: "VOffice yêu cầu bổ sung: đính kèm đủ tờ trình + dự thảo quyết định.",
                        updatedAt: nowIso(),
                    };
                }
                return { ...r, status: "REJECTED", vofficeStatus: "REJECTED", updatedAt: nowIso() };
            }),
        );
        upsertAudit("system", "SYNC_VOFFICE_STATUS", reqId);
    }

    function goIssue(reqId: string) {
        setHashPath(`/internal/awards/${reqId}/issue`);
    }

    function issueDecision(reqId: string, decisionNo: string, issuedAt: string) {
        const issuedAtFull = issuedAt ? `${issuedAt} 09:00` : nowIso();

        let decisionAttachmentId = "";
        setRequests((prev) =>
            prev.map((r) => {
                if (r.id !== reqId) return r;
                decisionAttachmentId = uid("DOC");
                const newAttachments: Attachment[] = [
                    ...r.attachments,
                    {
                        id: decisionAttachmentId,
                        name: `Quyết định LCNT (đã ký) - v${r.version}.pdf`,
                        type: "SIGNED_DECISION",
                        createdAt: nowIso(),
                        version: r.version,
                    },
                    {
                        id: uid("DOC"),
                        name: `Thông báo trúng thầu - v${r.version}.pdf`,
                        type: "NOTICE",
                        createdAt: nowIso(),
                        version: r.version,
                    },
                ];
                return {
                    ...r,
                    status: "ISSUED",
                    decisionNo,
                    issuedAt: issuedAtFull,
                    updatedAt: nowIso(),
                    attachments: newAttachments,
                };
            }),
        );

        // vendor notification (mock: create/update 1 notice)
        const req = requests.find((x) => x.id === reqId);
        const pkg = req ? findPkg(req.packageId) : undefined;
        if (pkg) {
            setVendorNotices((prev) => {
                const existing = prev.find((n) => n.packageCode === pkg.code && n.decisionNo === decisionNo);
                if (existing) {
                    return prev.map((n) =>
                        n.id === existing.id ? { ...n, issuedAt: issuedAtFull, isRead: false, hasAcknowledged: false, attachmentId: decisionAttachmentId } : n,
                    );
                }
                return [
                    {
                        id: uid("NT"),
                        packageCode: pkg.code,
                        packageName: pkg.name,
                        decisionNo,
                        issuedAt: issuedAtFull,
                        isRead: false,
                        hasAcknowledged: false,
                        attachmentId: decisionAttachmentId,
                    },
                    ...prev,
                ];
            });
        }

        upsertAudit("cb_dauthau_01", "ISSUE_DECISION", reqId);
    }

    function createNewVersionFromIssued(reqId: string) {
        const current = requests.find((r) => r.id === reqId);
        if (!current || current.status !== "ISSUED") return;

        const newId = uid("AR");
        setRequests((prev) => [
            {
                ...current,
                id: newId,
                status: "DRAFT",
                version: current.version + 1,
                decisionNo: undefined,
                issuedAt: undefined,
                vofficeRef: undefined,
                vofficeStatus: "NOT_SENT",
                createdAt: nowIso(),
                updatedAt: nowIso(),
                notes: "Tạo phiên bản mới để điều chỉnh theo quy định.",
                attachments: current.attachments.filter((a) => a.type !== "SIGNED_DECISION" && a.type !== "NOTICE"),
            },
            ...prev,
        ]);

        upsertAudit("cb_dauthau_01", "CREATE_VERSION", `${reqId} -> ${newId}`);
        setHashPath(`/internal/awards/${newId}`);
    }

    // Vendor actions
    function openNotice(id: string) {
        setVendorNotices((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
        setHashPath(`/vendor/notices/${id}`);
    }

    function acknowledgeNotice(id: string) {
        setVendorNotices((prev) => prev.map((n) => (n.id === id ? { ...n, hasAcknowledged: true } : n)));
        upsertAudit("vendor_user", "ACK_NOTICE", id);
    }

    // Pages
    const parts = parsePath(path);
    const isInternal = parts[0] === "internal";
    const isVendor = parts[0] === "vendor";

    const title = isInternal ? "Nội bộ SHB" : isVendor ? "Nhà thầu" : "";

    let content: React.ReactNode = null;
    let subtitle = "";

    if (isInternal) {
        if (parts[1] === "awards" && parts.length === 2) {
            subtitle = "Danh sách hồ sơ LCNT";
            content = (
                <InternalAwardList
                    requests={requests}
                    findPkg={findPkg}
                    onOpen={(id) => setHashPath(`/internal/awards/${id}`)}
                    onCreateFromModule7={() => {
                        // mock create
                        const id = uid("AR");
                        const newReq: AwardApprovalRequest = {
                            id,
                            packageId: "PKG_001",
                            proposalId: uid("AP"),
                            status: "DRAFT",
                            version: 1,
                            createdAt: nowIso(),
                            updatedAt: nowIso(),
                            createdBy: "cb_dauthau_01",
                            vofficeStatus: "NOT_SENT",
                            winnerVendorName: "Công ty A",
                            attachments: [
                                { id: uid("DOC"), name: "Báo cáo đánh giá HSDT.pdf", type: "EVALUATION_REPORT", createdAt: nowIso() },
                                { id: uid("DOC"), name: "Biên bản đàm phán.pdf", type: "NEGOTIATION_MINUTES", createdAt: nowIso() },
                                { id: uid("DOC"), name: "Dự thảo quyết định LCNT.docx", type: "DRAFT_DECISION", createdAt: nowIso() },
                            ],
                        };
                        setRequests((prev) => [newReq, ...prev]);
                        upsertAudit("system", "SUBMIT_FROM_MODULE07", id);
                        setHashPath(`/internal/awards/${id}`);
                    }}
                />
            );
        } else if (parts[1] === "awards" && parts[2] && !parts[3]) {
            const reqId = parts[2];
            const req = requests.find((r) => r.id === reqId);
            subtitle = `Chi tiết hồ sơ • ${reqId}`;
            content = req ? (
                <InternalAwardDetail
                    req={req}
                    pkg={findPkg(req.packageId)}
                    onBack={() => setHashPath("/internal/awards")}
                    onSubmit={() => submitToVOffice(reqId)}
                    onRefresh={() => refreshVOffice(reqId)}
                    onIssue={() => goIssue(reqId)}
                    onCreateVersion={() => createNewVersionFromIssued(reqId)}
                />
            ) : (
                <EmptyState title="Không tìm thấy hồ sơ" actionLabel="Quay lại" onAction={() => setHashPath("/internal/awards")} />
            );
        } else if (parts[1] === "awards" && parts[2] && parts[3] === "issue") {
            const reqId = parts[2];
            const req = requests.find((r) => r.id === reqId);
            subtitle = `Ban hành quyết định • ${reqId}`;
            content = req ? (
                <InternalIssueDecision
                    req={req}
                    pkg={findPkg(req.packageId)}
                    onBack={() => setHashPath(`/internal/awards/${reqId}`)}
                    onIssue={(decisionNo, issuedDate) => {
                        issueDecision(reqId, decisionNo, issuedDate);
                        setHashPath(`/internal/awards/${reqId}`);
                    }}
                />
            ) : (
                <EmptyState title="Không tìm thấy hồ sơ" actionLabel="Quay lại" onAction={() => setHashPath("/internal/awards")} />
            );
        } else if (parts[1] === "audit") {
            subtitle = "Nhật ký kiểm toán";
            content = <AuditLog rows={audit} />;
        } else if (parts[1] === "help") {
            subtitle = "Hướng dẫn & quy tắc";
            content = <HelpPanel />;
        } else {
            content = <EmptyState title="Trang không tồn tại" actionLabel="Danh sách hồ sơ" onAction={() => setHashPath("/internal/awards")} />;
        }
    } else if (isVendor) {
        if (parts[1] === "notices" && parts.length === 2) {
            subtitle = "Thông báo kết quả";
            content = <VendorNoticeList notices={vendorNotices} onOpen={(id) => openNotice(id)} />;
        } else if (parts[1] === "notices" && parts[2]) {
            const noticeId = parts[2];
            const notice = vendorNotices.find((n) => n.id === noticeId);
            subtitle = `Chi tiết thông báo • ${noticeId}`;
            content = notice ? (
                <VendorNoticeDetail notice={notice} onBack={() => setHashPath("/vendor/notices")} onAck={() => acknowledgeNotice(noticeId)} />
            ) : (
                <EmptyState title="Không tìm thấy thông báo" actionLabel="Quay lại" onAction={() => setHashPath("/vendor/notices")} />
            );
        } else if (parts[1] === "profile") {
            subtitle = "Hồ sơ của tôi";
            content = <VendorProfile />;
        } else {
            content = <EmptyState title="Trang không tồn tại" actionLabel="Thông báo" onAction={() => setHashPath("/vendor/notices")} />;
        }
    } else {
        content = <EmptyState title="Chưa chọn vai trò" actionLabel="Nội bộ SHB" onAction={() => setRole("INTERNAL")} />;
    }

    return (
        <PageShell role={role} onRoleChange={setRole} title={title} subtitle={subtitle} left={leftNav}>
            {content}
        </PageShell>
    );
}

function EmptyState(props: { title: string; actionLabel: string; onAction: () => void }) {
    return (
        <Card title={props.title}>
            <div className="text-sm text-black/70">Không có dữ liệu.</div>
            <div className="mt-3">
                <Button variant="primary" onClick={props.onAction}>
                    {props.actionLabel}
                </Button>
            </div>
        </Card>
    );
}

function InternalAwardList(props: {
    requests: AwardApprovalRequest[];
    findPkg: (id: string) => Package | undefined;
    onOpen: (id: string) => void;
    onCreateFromModule7: () => void;
}) {
    const [q, setQ] = useState("");
    const [status, setStatus] = useState<"ALL" | AwardStatus>("ALL");

    const rows = useMemo(() => {
        return props.requests
            .map((r) => ({
                ...r,
                pkg: props.findPkg(r.packageId),
            }))
            .filter((r) => {
                const text = `${r.id} ${r.pkg?.code ?? ""} ${r.pkg?.name ?? ""} ${r.winnerVendorName ?? ""}`.toLowerCase();
                const okQ = !q.trim() || text.includes(q.trim().toLowerCase());
                const okS = status === "ALL" || r.status === status;
                return okQ && okS;
            })
            .sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1));
    }, [props.requests, props, q, status]);

    return (
        <div className="space-y-4">
            <Card
                title="Danh sách hồ sơ trình phê duyệt LCNT"
                right={
                    <Button variant="primary" onClick={props.onCreateFromModule7}>
                        Nhận từ Module 07
                    </Button>
                }
            >
                <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                    <div className="md:col-span-2">
                        <div className="mb-1 text-xs font-semibold text-black/60">Tìm kiếm</div>
                        <Input value={q} onChange={setQ} placeholder="Mã hồ sơ / mã gói / tên gói / nhà thầu" />
                    </div>
                    <div>
                        <div className="mb-1 text-xs font-semibold text-black/60">Trạng thái</div>
                        <Select
                            value={status}
                            onChange={setStatus}
                            options={[
                                { value: "ALL", label: "Tất cả" },
                                { value: "DRAFT", label: "Nháp" },
                                { value: "IN_APPROVAL", label: "Đang trình VOffice" },
                                { value: "APPROVED", label: "Đã duyệt" },
                                { value: "RETURNED", label: "Trả lại" },
                                { value: "REJECTED", label: "Từ chối" },
                                { value: "ISSUED", label: "Đã ban hành" },
                            ]}
                        />
                    </div>
                </div>

                <Separator />

                <Table columns={["Hồ sơ", "Gói thầu", "Trạng thái", "VOffice", "Cập nhật", "Thao tác"]}>
                    {rows.map((r) => (
                        <tr key={r.id} className="border-t">
                            <td className="px-3 py-2">
                                <div className="font-semibold">{r.id}</div>
                                <div className="text-xs text-black/60">
                                    Version v{r.version} • {r.createdBy}
                                </div>
                            </td>
                            <td className="px-3 py-2">
                                <div className="font-semibold">{r.pkg?.code}</div>
                                <div className="text-xs text-black/60 line-clamp-2">{r.pkg?.name}</div>
                            </td>
                            <td className="px-3 py-2">
                                <StatusBadge status={r.status} />
                                {r.decisionNo ? <div className="mt-1 text-xs text-black/70">Số QĐ: {r.decisionNo}</div> : null}
                            </td>
                            <td className="px-3 py-2">
                                <VOfficeBadge s={r.vofficeStatus} />
                                {r.vofficeRef ? (
                                    <div className="mt-1 text-xs text-black/70">Ref: {r.vofficeRef}</div>
                                ) : (
                                    <div className="mt-1 text-xs text-black/60">—</div>
                                )}
                            </td>
                            <td className="px-3 py-2 text-sm">{r.updatedAt}</td>
                            <td className="px-3 py-2">
                                <RowActions>
                                    <Button onClick={() => props.onOpen(r.id)}>Xem</Button>
                                    {r.status === "APPROVED" ? (
                                        <Button variant="primary" onClick={() => setHashPath(`/internal/awards/${r.id}/issue`)}>
                                            Ban hành
                                        </Button>
                                    ) : null}
                                </RowActions>
                            </td>
                        </tr>
                    ))}
                    {rows.length === 0 ? (
                        <tr>
                            <td className="px-3 py-6 text-center text-sm text-black/70" colSpan={6}>
                                Không có dữ liệu phù hợp.
                            </td>
                        </tr>
                    ) : null}
                </Table>
            </Card>

            <Card title="Trạng thái phổ biến (mô phỏng)">
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                    <div className="rounded-xl border p-3">
                        <div className="font-semibold">DRAFT → IN_APPROVAL</div>
                        <div className="mt-1 text-sm text-black/70">Cán bộ tạo hồ sơ, đính kèm tài liệu, bấm “Trình ký”.</div>
                    </div>
                    <div className="rounded-xl border p-3">
                        <div className="font-semibold">IN_APPROVAL → APPROVED/RETURNED/REJECTED</div>
                        <div className="mt-1 text-sm text-black/70">Hệ thống đồng bộ trạng thái từ VOffice theo lịch hoặc thao tác “Cập nhật”.</div>
                    </div>
                    <div className="rounded-xl border p-3">
                        <div className="font-semibold">APPROVED → ISSUED</div>
                        <div className="mt-1 text-sm text-black/70">Ban hành quyết định, gắn số văn bản, lưu DMS và kích hoạt thông báo nhà thầu.</div>
                    </div>
                    <div className="rounded-xl border p-3">
                        <div className="font-semibold">ISSUED (Khóa sửa) → Tạo version mới</div>
                        <div className="mt-1 text-sm text-black/70">Không sửa trực tiếp. Nếu cần điều chỉnh: tạo phiên bản mới và trình lại VOffice.</div>
                    </div>
                </div>
            </Card>
        </div>
    );
}

function InternalAwardDetail(props: {
    req: AwardApprovalRequest;
    pkg?: Package;
    onBack: () => void;
    onSubmit: () => void;
    onRefresh: () => void;
    onIssue: () => void;
    onCreateVersion: () => void;
}) {
    const canSubmit = props.req.status === "DRAFT" || props.req.status === "RETURNED";
    const canRefresh = props.req.status === "IN_APPROVAL";
    const canIssue = props.req.status === "APPROVED";
    const isIssued = props.req.status === "ISSUED";

    return (
        <div className="space-y-4">
            <Card
                title="Chi tiết hồ sơ LCNT"
                right={
                    <div className="flex flex-wrap items-center gap-2">
                        <Button onClick={props.onBack}>Quay lại</Button>
                        <Button variant="default" disabled={!canSubmit} onClick={props.onSubmit}>
                            Trình ký VOffice
                        </Button>
                        <Button variant="default" disabled={!canRefresh} onClick={props.onRefresh}>
                            Cập nhật trạng thái VOffice
                        </Button>
                        <Button variant="primary" disabled={!canIssue} onClick={props.onIssue}>
                            Ban hành quyết định
                        </Button>
                        <Button variant="default" disabled={!isIssued} onClick={props.onCreateVersion} title="Chỉ áp dụng khi đã ban hành">
                            Tạo phiên bản mới
                        </Button>
                    </div>
                }
            >
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                    <div className="rounded-xl border p-3">
                        <div className="text-xs font-semibold text-black/60">Thông tin gói</div>
                        <div className="mt-2">
                            <div className="text-sm text-black/70">Mã gói</div>
                            <div className="font-semibold">{props.pkg?.code ?? "—"}</div>
                        </div>
                        <div className="mt-2">
                            <div className="text-sm text-black/70">Tên gói</div>
                            <div className="font-semibold">{props.pkg?.name ?? "—"}</div>
                        </div>
                        <div className="mt-2 grid grid-cols-2 gap-2">
                            <div>
                                <div className="text-sm text-black/70">Nhóm</div>
                                <div className="font-semibold">{props.pkg?.category ?? "—"}</div>
                            </div>
                            <div>
                                <div className="text-sm text-black/70">Ngân sách</div>
                                <div className="font-semibold">{props.pkg ? money(props.pkg.budget) : "—"}</div>
                            </div>
                        </div>
                    </div>

                    <div className="rounded-xl border p-3">
                        <div className="text-xs font-semibold text-black/60">Thông tin hồ sơ trình duyệt</div>
                        <div className="mt-2 flex flex-wrap items-center gap-2">
                            <StatusBadge status={props.req.status} />
                            <VOfficeBadge s={props.req.vofficeStatus} />
                            <span className="text-xs text-black/60">Version v{props.req.version}</span>
                        </div>
                        <div className="mt-2 grid grid-cols-2 gap-2 text-sm">
                            <div>
                                <div className="text-black/70">Mã hồ sơ</div>
                                <div className="font-semibold">{props.req.id}</div>
                            </div>
                            <div>
                                <div className="text-black/70">Proposal (Module 07)</div>
                                <div className="font-semibold">{props.req.proposalId}</div>
                            </div>
                            <div>
                                <div className="text-black/70">Người tạo</div>
                                <div className="font-semibold">{props.req.createdBy}</div>
                            </div>
                            <div>
                                <div className="text-black/70">Nhà thầu đề xuất trúng</div>
                                <div className="font-semibold">{props.req.winnerVendorName ?? "—"}</div>
                            </div>
                        </div>

                        <Separator />

                        <div className="text-sm">
                            <div className="text-black/70">Ghi chú</div>
                            <div className="mt-1 rounded-md border bg-black/5 p-2 text-black">{props.req.notes ? props.req.notes : "(Không có)"}</div>
                        </div>

                        <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
                            <div>
                                <div className="text-black/70">Tạo lúc</div>
                                <div className="font-semibold">{props.req.createdAt}</div>
                            </div>
                            <div>
                                <div className="text-black/70">Cập nhật</div>
                                <div className="font-semibold">{props.req.updatedAt}</div>
                            </div>
                        </div>

                        {props.req.decisionNo ? (
                            <div className="mt-3 rounded-xl border p-3">
                                <div className="text-xs font-semibold text-black/60">Thông tin ban hành</div>
                                <div className="mt-2 grid grid-cols-2 gap-2 text-sm">
                                    <div>
                                        <div className="text-black/70">Số quyết định</div>
                                        <div className="font-semibold">{props.req.decisionNo}</div>
                                    </div>
                                    <div>
                                        <div className="text-black/70">Ngày ban hành</div>
                                        <div className="font-semibold">{props.req.issuedAt}</div>
                                    </div>
                                </div>
                            </div>
                        ) : null}
                    </div>
                </div>
            </Card>

            <Card title="Checklist hồ sơ (mô phỏng)">
                <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                    <ChecklistItem ok={props.req.attachments.some((a) => a.type === "EVALUATION_REPORT")} label="Báo cáo đánh giá" />
                    <ChecklistItem ok={props.req.attachments.some((a) => a.type === "NEGOTIATION_MINUTES")} label="Biên bản đàm phán" />
                    <ChecklistItem ok={props.req.attachments.some((a) => a.type === "DRAFT_DECISION")} label="Dự thảo quyết định" />
                </div>
                <div className="mt-2 text-sm text-black/70">Gợi ý: chặn “Trình ký” nếu thiếu file bắt buộc theo cấu hình.</div>
            </Card>

            <Card title="Tài liệu đính kèm">
                <Table columns={["Tên tài liệu", "Loại", "Thời gian", "Version", "Thao tác"]}>
                    {props.req.attachments.map((a) => (
                        <tr key={a.id} className="border-t">
                            <td className="px-3 py-2">
                                <div className="font-semibold">{a.name}</div>
                                <div className="text-xs text-black/60">ID: {a.id}</div>
                            </td>
                            <td className="px-3 py-2 text-sm">{a.type}</td>
                            <td className="px-3 py-2 text-sm">{a.createdAt}</td>
                            <td className="px-3 py-2 text-sm">{a.version ?? "—"}</td>
                            <td className="px-3 py-2">
                                <RowActions>
                                    <Button onClick={() => alert("Demo: tải file từ DMS")}>Tải xuống</Button>
                                    <Button onClick={() => alert("Demo: xem preview")}>Xem</Button>
                                </RowActions>
                            </td>
                        </tr>
                    ))}
                </Table>
            </Card>

            <Card title="Theo dõi VOffice (mô phỏng)">
                <div className="rounded-xl border p-3">
                    <div className="text-sm">
                        <span className="text-black/70">VOffice Ref:</span> <span className="font-semibold">{props.req.vofficeRef ?? "(Chưa có)"}</span>
                    </div>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                        <VOfficeBadge s={props.req.vofficeStatus} />
                        <span className="text-sm text-black/70">• Đồng bộ gần nhất: {props.req.updatedAt}</span>
                    </div>
                    <Separator />
                    <div className="text-sm text-black/70">
                        Khi VOffice trả kết quả “Đã duyệt” thì mới được ban hành. Nếu “Trả lại/Từ chối” thì quay về bổ sung và trình lại.
                    </div>
                </div>
            </Card>
        </div>
    );
}

function ChecklistItem(props: { ok: boolean; label: string }) {
    return (
        <div className="flex items-center justify-between rounded-xl border p-3">
            <div className="font-semibold">{props.label}</div>
            <span className={cx("rounded-full border px-2 py-1 text-xs", props.ok ? "bg-black/5" : "bg-white")}>{props.ok ? "Đủ" : "Thiếu"}</span>
        </div>
    );
}

function InternalIssueDecision(props: {
    req: AwardApprovalRequest;
    pkg?: Package;
    onBack: () => void;
    onIssue: (decisionNo: string, issuedDate: string) => void;
}) {
    const [decisionNo, setDecisionNo] = useState(props.req.decisionNo ?? "");
    const [issuedDate, setIssuedDate] = useState(safeDateValue(props.req.issuedAt) || "2025-12-28");
    const [template, setTemplate] = useState<"DECISION_STANDARD" | "NOTICE_STANDARD">("DECISION_STANDARD");
    const [preview, setPreview] = useState<string>("");

    const canIssue = props.req.status === "APPROVED";

    useEffect(() => {
        setPreview("");
    }, [template]);

    function genPreview() {
        const lines = [
            "CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM",
            "Độc lập - Tự do - Hạnh phúc",
            "—",
            `Số: ${decisionNo || "(chưa nhập)"}`,
            `V/v phê duyệt kết quả lựa chọn nhà thầu cho gói ${props.pkg?.code ?? "(—)"}`,
            "—",
            `Tên gói: ${props.pkg?.name ?? "—"}`,
            `Nhà thầu trúng: ${props.req.winnerVendorName ?? "—"}`,
            `Ngày dự kiến ban hành: ${issuedDate}`,
            "—",
            "(Nội dung dự thảo được sinh theo template cấu hình; demo chỉ hiển thị vài dòng.)",
        ];
        setPreview(lines.join("\n"));
    }

    return (
        <div className="space-y-4">
            <Card
                title="Ban hành quyết định/kết quả LCNT"
                right={
                    <div className="flex flex-wrap items-center gap-2">
                        <Button onClick={props.onBack}>Quay lại</Button>
                        <Button variant="default" onClick={genPreview}>
                            Xem preview
                        </Button>
                        <Button
                            variant="primary"
                            disabled={!canIssue || !decisionNo.trim()}
                            onClick={() => props.onIssue(decisionNo.trim(), issuedDate)}
                            title={!canIssue ? "Chỉ ban hành khi hồ sơ đã Approved" : !decisionNo.trim() ? "Nhập số quyết định" : ""}
                        >
                            Ban hành
                        </Button>
                    </div>
                }
            >
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                    <div>
                        <div className="mb-1 text-xs font-semibold text-black/60">Gói thầu</div>
                        <div className="rounded-xl border p-3">
                            <div className="font-semibold">{props.pkg?.code ?? "—"}</div>
                            <div className="text-sm text-black/70">{props.pkg?.name ?? "—"}</div>
                            <div className="mt-2 text-sm">
                                <span className="text-black/70">Nhà thầu trúng:</span>{" "}
                                <span className="font-semibold">{props.req.winnerVendorName ?? "—"}</span>
                            </div>
                            <div className="mt-1 text-sm">
                                <span className="text-black/70">Trạng thái:</span> <span className="font-semibold">{props.req.status}</span>
                            </div>
                        </div>
                    </div>

                    <div>
                        <div className="mb-1 text-xs font-semibold text-black/60">Thông tin ban hành</div>
                        <div className="rounded-xl border p-3">
                            <div className="grid grid-cols-1 gap-3">
                                <div>
                                    <div className="mb-1 text-sm text-black/70">Số quyết định</div>
                                    <Input value={decisionNo} onChange={setDecisionNo} placeholder="VD: QĐ-123/2025/SHB" />
                                </div>
                                <div>
                                    <div className="mb-1 text-sm text-black/70">Ngày ban hành</div>
                                    <input
                                        type="date"
                                        value={issuedDate}
                                        onChange={(e) => setIssuedDate(e.target.value)}
                                        className="w-full rounded-md border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-black/10"
                                    />
                                </div>
                                <div>
                                    <div className="mb-1 text-sm text-black/70">Template</div>
                                    <Select
                                        value={template}
                                        onChange={setTemplate}
                                        options={[
                                            { value: "DECISION_STANDARD", label: "Quyết định (chuẩn)" },
                                            { value: "NOTICE_STANDARD", label: "Thông báo trúng thầu (chuẩn)" },
                                        ]}
                                    />
                                </div>
                            </div>
                            <div className="mt-3 rounded-md border bg-black/5 p-2 text-sm text-black/70">
                                Gợi ý: hệ thống có thể cho phép nhập số văn bản và/hoặc upload bản scan theo quy định nội bộ.
                            </div>
                        </div>
                    </div>
                </div>

                <Separator />

                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                    <div className="rounded-xl border p-3">
                        <div className="text-xs font-semibold text-black/60">Tệp đầu ra dự kiến</div>
                        <ul className="mt-2 list-disc pl-5 text-sm text-black/70">
                            <li>Quyết định LCNT (PDF) + lưu DMS (version v{props.req.version})</li>
                            <li>Thông báo trúng thầu (PDF)</li>
                            <li>Ghi log ban hành + kích hoạt thông báo NCC</li>
                        </ul>
                    </div>
                    <div className="rounded-xl border p-3">
                        <div className="text-xs font-semibold text-black/60">Ràng buộc</div>
                        <ul className="mt-2 list-disc pl-5 text-sm text-black/70">
                            <li>Chỉ ban hành khi VOffice đã duyệt</li>
                            <li>Không sửa hồ sơ sau ban hành; điều chỉnh qua phiên bản mới</li>
                            <li>Số quyết định phải duy nhất theo rule đánh số</li>
                        </ul>
                    </div>
                </div>
            </Card>

            <Card title="Preview (demo)" right={<span className="text-xs text-black/60">Không phải bản chính thức</span>}>
                <pre className="whitespace-pre-wrap rounded-xl border bg-white p-3 text-sm">{preview || "Bấm “Xem preview” để sinh nội dung demo."}</pre>
            </Card>
        </div>
    );
}

function VendorNoticeList(props: { notices: VendorNotice[]; onOpen: (id: string) => void }) {
    const [q, setQ] = useState("");
    const rows = useMemo(() => {
        return props.notices
            .filter((n) => {
                const t = `${n.packageCode} ${n.packageName} ${n.decisionNo}`.toLowerCase();
                return !q.trim() || t.includes(q.trim().toLowerCase());
            })
            .sort((a, b) => (a.issuedAt < b.issuedAt ? 1 : -1));
    }, [props.notices, q]);

    return (
        <div className="space-y-4">
            <Card title="Thông báo kết quả lựa chọn nhà thầu">
                <div className="mb-3">
                    <div className="mb-1 text-xs font-semibold text-black/60">Tìm kiếm</div>
                    <Input value={q} onChange={setQ} placeholder="Mã gói / tên gói / số quyết định" />
                </div>

                <Table columns={["Gói", "Quyết định", "Trạng thái", "Thao tác"]}>
                    {rows.map((n) => (
                        <tr key={n.id} className="border-t">
                            <td className="px-3 py-2">
                                <div className="font-semibold">{n.packageCode}</div>
                                <div className="text-xs text-black/60">{n.packageName}</div>
                            </td>
                            <td className="px-3 py-2">
                                <div className="font-semibold">{n.decisionNo}</div>
                                <div className="text-xs text-black/60">{n.issuedAt}</div>
                            </td>
                            <td className="px-3 py-2">
                                <div className="flex flex-wrap gap-2">
                                    <span className={cx("rounded-full border px-2 py-1 text-xs", n.isRead ? "bg-black/5" : "bg-white")}>
                                        {n.isRead ? "Đã đọc" : "Chưa đọc"}
                                    </span>
                                    <span className={cx("rounded-full border px-2 py-1 text-xs", n.hasAcknowledged ? "bg-black/5" : "bg-white")}>
                                        {n.hasAcknowledged ? "Đã xác nhận" : "Chưa xác nhận"}
                                    </span>
                                </div>
                            </td>
                            <td className="px-3 py-2">
                                <RowActions>
                                    <Button variant="primary" onClick={() => props.onOpen(n.id)}>
                                        Xem chi tiết
                                    </Button>
                                </RowActions>
                            </td>
                        </tr>
                    ))}
                    {rows.length === 0 ? (
                        <tr>
                            <td className="px-3 py-6 text-center text-sm text-black/70" colSpan={4}>
                                Không có thông báo.
                            </td>
                        </tr>
                    ) : null}
                </Table>
            </Card>

            <Card title="Hướng dẫn nhà thầu">
                <div className="text-sm text-black/70">
                    <ol className="list-decimal pl-5">
                        <li>Mở thông báo để xem quyết định và tài liệu liên quan.</li>
                        <li>Tải file (PDF) từ portal hoặc email (nếu cấu hình).</li>
                        <li>Bấm “Xác nhận đã nhận” để lưu trạng thái và phục vụ kiểm toán.</li>
                    </ol>
                </div>
            </Card>
        </div>
    );
}

function VendorNoticeDetail(props: { notice: VendorNotice; onBack: () => void; onAck: () => void }) {
    return (
        <div className="space-y-4">
            <Card
                title="Chi tiết thông báo"
                right={
                    <div className="flex flex-wrap items-center gap-2">
                        <Button onClick={props.onBack}>Quay lại</Button>
                        <Button variant="default" onClick={() => alert("Demo: tải file từ DMS")}>
                            Tải quyết định
                        </Button>
                        <Button variant="primary" disabled={props.notice.hasAcknowledged} onClick={props.onAck}>
                            {props.notice.hasAcknowledged ? "Đã xác nhận" : "Xác nhận đã nhận"}
                        </Button>
                    </div>
                }
            >
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                    <div className="rounded-xl border p-3">
                        <div className="text-xs font-semibold text-black/60">Gói thầu</div>
                        <div className="mt-2">
                            <div className="font-semibold">{props.notice.packageCode}</div>
                            <div className="text-sm text-black/70">{props.notice.packageName}</div>
                        </div>
                    </div>

                    <div className="rounded-xl border p-3">
                        <div className="text-xs font-semibold text-black/60">Thông tin quyết định</div>
                        <div className="mt-2 text-sm">
                            <div>
                                <span className="text-black/70">Số quyết định:</span> <span className="font-semibold">{props.notice.decisionNo}</span>
                            </div>
                            <div className="mt-1">
                                <span className="text-black/70">Ngày ban hành:</span> <span className="font-semibold">{props.notice.issuedAt}</span>
                            </div>
                            <div className="mt-2 flex flex-wrap gap-2">
                                <span className={cx("rounded-full border px-2 py-1 text-xs", props.notice.isRead ? "bg-black/5" : "bg-white")}>
                                    {props.notice.isRead ? "Đã đọc" : "Chưa đọc"}
                                </span>
                                <span className={cx("rounded-full border px-2 py-1 text-xs", props.notice.hasAcknowledged ? "bg-black/5" : "bg-white")}>
                                    {props.notice.hasAcknowledged ? "Đã xác nhận" : "Chưa xác nhận"}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                <Separator />

                <div className="rounded-xl border p-3">
                    <div className="text-xs font-semibold text-black/60">Tài liệu</div>
                    <div className="mt-2 text-sm text-black/70">
                        <div>
                            • Quyết định LCNT (PDF) — Attachment ID: <span className="font-semibold">{props.notice.attachmentId}</span>
                        </div>
                        <div className="mt-1">• Thông báo trúng thầu (nếu có) — xem trong mục tải file</div>
                    </div>
                </div>
            </Card>

            <Card title="Lưu ý về kiểm toán">
                <div className="text-sm text-black/70">Hệ thống ghi nhận lịch sử gửi/nhận/đọc/xác nhận để phục vụ đối soát và kiểm toán.</div>
            </Card>
        </div>
    );
}

function VendorProfile() {
    return (
        <div className="space-y-4">
            <Card title="Hồ sơ của tôi">
                <div className="text-sm text-black/70">Demo trang hồ sơ nhà thầu. Thực tế sẽ lấy dữ liệu từ Module 11 (Kho NCC) và SSO Vendor Portal.</div>
                <Separator />
                <div className="rounded-xl border p-3">
                    <div className="text-sm">
                        <div>
                            <span className="text-black/70">Tên nhà thầu:</span> <span className="font-semibold">Công ty D</span>
                        </div>
                        <div className="mt-1">
                            <span className="text-black/70">Mã số thuế:</span> <span className="font-semibold">0101xxxxxx</span>
                        </div>
                        <div className="mt-1">
                            <span className="text-black/70">Email:</span> <span className="font-semibold">vendor@example.com</span>
                        </div>
                    </div>
                </div>
            </Card>

            <Card title="Cài đặt thông báo">
                <div className="text-sm text-black/70">Demo: bật/tắt nhận email song song với portal.</div>
                <div className="mt-3 flex flex-wrap gap-2">
                    <Button onClick={() => alert("Demo: bật email")}>Bật email</Button>
                    <Button onClick={() => alert("Demo: tắt email")}>Tắt email</Button>
                </div>
            </Card>
        </div>
    );
}

function AuditLog(props: { rows: Array<{ at: string; actor: string; action: string; target: string }> }) {
    return (
        <div className="space-y-4">
            <Card title="Nhật ký kiểm toán (Audit log)">
                <Table columns={["Thời gian", "Tác nhân", "Hành động", "Đối tượng"]}>
                    {props.rows.map((r, idx) => (
                        <tr key={idx} className="border-t">
                            <td className="px-3 py-2 text-sm">{r.at}</td>
                            <td className="px-3 py-2 text-sm">{r.actor}</td>
                            <td className="px-3 py-2 text-sm">{r.action}</td>
                            <td className="px-3 py-2 text-sm">{r.target}</td>
                        </tr>
                    ))}
                </Table>
            </Card>

            <Card title="Gợi ý chuẩn hóa log">
                <div className="text-sm text-black/70">
                    Nên chuẩn hóa log theo schema: actorType, actorId, action, objectType, objectId, before/after (hash), correlationId, ip/device, channel
                    (portal/email), result.
                </div>
            </Card>
        </div>
    );
}

function HelpPanel() {
    return (
        <div className="space-y-4">
            <Card title="Quy tắc nghiệp vụ chính (tóm tắt)">
                <ul className="list-disc pl-5 text-sm text-black/70">
                    <li>Chỉ được ban hành kết quả LCNT sau khi VOffice trả kết quả phê duyệt hợp lệ.</li>
                    <li>Sau khi ban hành: khóa sửa hồ sơ; nếu cần điều chỉnh phải tạo phiên bản mới và thực hiện lại luồng phê duyệt.</li>
                    <li>Thông báo kết quả cho nhà thầu theo mẫu; có log gửi và trạng thái đọc/nhận (portal/email).</li>
                    <li>Kết quả ban hành là đầu vào tạo hợp đồng (Module 09).</li>
                </ul>
            </Card>

            <Card title="Thiết kế tích hợp (gợi ý)">
                <div className="text-sm text-black/70">
                    <div className="mb-2 font-semibold">Tích hợp VOffice</div>
                    <ul className="list-disc pl-5">
                        <li>Submit hồ sơ: tạo payload + đính kèm file (DMS link hoặc file bundle) → nhận vofficeRef</li>
                        <li>Sync trạng thái: polling theo lịch + webhook callback (nếu có)</li>
                        <li>Chống lệch trạng thái: lưu correlationId, checksum file, retry có backoff</li>
                    </ul>
                    <Separator />
                    <div className="mb-2 font-semibold">DMS & Versioning</div>
                    <ul className="list-disc pl-5">
                        <li>Lưu tài liệu theo objectType=AWARD_DECISION, objectId, version</li>
                        <li>Pin version đã trình ký để tránh đổi file sau khi submit</li>
                    </ul>
                    <Separator />
                    <div className="mb-2 font-semibold">Notification</div>
                    <ul className="list-disc pl-5">
                        <li>Gửi portal notification + email (tùy cấu hình)</li>
                        <li>Theo dõi trạng thái: sent/delivered/read/acknowledged</li>
                    </ul>
                </div>
            </Card>
        </div>
    );
}

export default App;
