import React, { useMemo, useState } from "react";

// DTMSHH – Module 09: Quản lý dự thảo và ký kết hợp đồng
// Mini preview (5 màn hình): Sitemap, Danh sách, Soạn thảo (version), Trình ký (VOffice), Vendor xem & trao đổi.

export const module09Sitemap = {
    module: "Module 09 – Quản lý dự thảo và ký kết hợp đồng",
    internalSHB: {
        base: "/contracts",
        pages: [
            { path: "/contracts", name: "Danh sách hợp đồng" },
            { path: "/contracts/:id", name: "Chi tiết hợp đồng" },
            { path: "/contracts/:id/editor", name: "Soạn thảo & phiên bản" },
            { path: "/contracts/:id/signing", name: "Trình ký & trạng thái ký (VOffice)" },
            { path: "/contracts/:id/appendices", name: "Phụ lục & tài liệu pháp lý" },
            { path: "/contracts/:id/effectiveness", name: "Hiệu lực & chuyển Module 10" },
        ],
    },
    vendorPortal: {
        base: "/vendor/contracts",
        pages: [
            { path: "/vendor/contracts", name: "Danh sách hợp đồng (NCC)" },
            { path: "/vendor/contracts/:id", name: "Xem hợp đồng" },
            { path: "/vendor/contracts/:id/negotiation", name: "Trao đổi/đàm phán" },
            { path: "/vendor/contracts/:id/upload", name: "Upload tài liệu/bản scan" },
        ],
    },
} as const;

type ContractStatus = "DRAFT" | "IN_SIGNING" | "RETURNED" | "REJECTED" | "ACTIVE" | "CLOSED" | "TERMINATED";

type ContractVersion = {
    versionNo: number;
    createdBy: string;
    createdAt: string;
    note: string;
    openFields: {
        deliverySchedule: string;
        paymentTerms: string;
        warranty: string;
    };
};

type Contract = {
    id: string;
    contractNo: string;
    packageName: string;
    vendorName: string;
    totalValue: number;
    status: ContractStatus;
    effectiveFrom?: string;
    effectiveTo?: string;
    lockedClauses: {
        governingLaw: string;
        disputeResolution: string;
    };
    versions: ContractVersion[];
    comments: { by: string; at: string; content: string }[];
    signedScanName?: string;
};

const STATUS_LABEL: Record<ContractStatus, string> = {
    DRAFT: "Dự thảo",
    IN_SIGNING: "Đang trình ký",
    RETURNED: "Bị trả lại",
    REJECTED: "Bị từ chối",
    ACTIVE: "Hiệu lực",
    CLOSED: "Hoàn tất",
    TERMINATED: "Chấm dứt",
};

function formatMoney(v: number) {
    return v.toLocaleString("vi-VN");
}

function now() {
    const d = new Date();
    return d.toISOString().slice(0, 19).replace("T", " ");
}

function Badge({ status }: { status: ContractStatus }) {
    const cls =
        status === "ACTIVE"
            ? "bg-emerald-100 text-emerald-800"
            : status === "IN_SIGNING"
              ? "bg-blue-100 text-blue-800"
              : status === "RETURNED"
                ? "bg-amber-100 text-amber-800"
                : status === "REJECTED"
                  ? "bg-rose-100 text-rose-800"
                  : status === "CLOSED"
                    ? "bg-slate-200 text-slate-800"
                    : status === "TERMINATED"
                      ? "bg-zinc-200 text-zinc-800"
                      : "bg-slate-100 text-slate-800";
    return <span className={`px-2 py-1 rounded-full text-xs font-medium ${cls}`}>{STATUS_LABEL[status]}</span>;
}

function Btn({ children, onClick, kind = "primary", disabled }: any) {
    const cls =
        kind === "ghost"
            ? "bg-white border border-slate-200 hover:bg-slate-50"
            : kind === "danger"
              ? "bg-rose-600 hover:bg-rose-700 text-white"
              : "bg-slate-900 hover:bg-slate-800 text-white";
    return (
        <button
            disabled={disabled}
            onClick={onClick}
            className={`px-3 py-2 rounded-xl text-sm font-medium transition ${cls} ${disabled ? "opacity-50 cursor-not-allowed" : ""}`}
        >
            {children}
        </button>
    );
}

function Card({ title, children }: { title: string; children: any }) {
    return (
        <div className="bg-white border border-slate-200 rounded-2xl p-4">
            <div className="text-black font-semibold mb-3">{title}</div>
            {children}
        </div>
    );
}

function CodeBox({ value }: { value: any }) {
    return (
        <pre className="text-xs leading-5 bg-slate-50 border border-slate-200 rounded-2xl p-4 overflow-auto text-black">
            {typeof value === "string" ? value : JSON.stringify(value, null, 2)}
        </pre>
    );
}

/** -----------------------------
 * Pure helper (for correctness + tests)
 * ------------------------------*/
function applyContractPatch(contracts: Contract[], selectedId: string, patch: Partial<Contract>): Contract[] {
    // Only use map for arrays. Merge object with spread.
    return contracts.map((c) => (c.id === selectedId ? { ...c, ...patch } : c));
}

function runMiniTests() {
    // These tests are opt-in so they won't annoy users.
    // To run in browser console: window.__DTMSHH_RUN_TESTS__ = true; then reload.
    const hasWindow = typeof window !== "undefined";
    const shouldRun = hasWindow && (window as any).__DTMSHH_RUN_TESTS__ === true;
    if (!shouldRun) return;

    const base: Contract[] = [
        {
            id: "C-001",
            contractNo: "HĐ-2025-001",
            packageName: "PKG",
            vendorName: "VENDOR",
            totalValue: 1,
            status: "DRAFT",
            lockedClauses: { governingLaw: "GL", disputeResolution: "DR" },
            versions: [
                {
                    versionNo: 1,
                    createdBy: "u",
                    createdAt: "t",
                    note: "n",
                    openFields: { deliverySchedule: "d", paymentTerms: "p", warranty: "w" },
                },
            ],
            comments: [],
        },
        {
            id: "C-002",
            contractNo: "HĐ-2025-002",
            packageName: "PKG2",
            vendorName: "VENDOR2",
            totalValue: 2,
            status: "DRAFT",
            lockedClauses: { governingLaw: "GL", disputeResolution: "DR" },
            versions: [
                {
                    versionNo: 1,
                    createdBy: "u",
                    createdAt: "t",
                    note: "n",
                    openFields: { deliverySchedule: "d", paymentTerms: "p", warranty: "w" },
                },
            ],
            comments: [],
        },
    ];

    const updated = applyContractPatch(base, "C-001", { status: "IN_SIGNING" });
    console.assert(updated[0].status === "IN_SIGNING", "Test 1: status should update");
    console.assert(updated[1].status === "DRAFT", "Test 2: other items unchanged");

    const updated2 = applyContractPatch(updated, "C-001", { signedScanName: "scan.pdf" });
    console.assert(updated2[0].signedScanName === "scan.pdf", "Test 3: patch should merge fields");
    console.assert(updated2[0].status === "IN_SIGNING", "Test 4: patch should not wipe other fields");

    const noChange = applyContractPatch(base, "NOT_FOUND", { status: "ACTIVE" });
    console.assert(noChange[0].status === "DRAFT" && noChange[1].status === "DRAFT", "Test 5: unknown id should not change");

    // eslint-disable-next-line no-console
    console.log("DTMSHH mini tests passed");
}

runMiniTests();

export default function App() {
    const [view, setView] = useState<"SITEMAP" | "LIST" | "EDITOR" | "SIGNING" | "VENDOR">("LIST");

    const [contracts, setContracts] = useState<Contract[]>(() => [
        {
            id: "C-001",
            contractNo: "HĐ-2025-001",
            packageName: "Gói mua sắm laptop 2025",
            vendorName: "Công ty ABC",
            totalValue: 1250000000,
            status: "DRAFT",
            lockedClauses: {
                governingLaw: "Áp dụng pháp luật Việt Nam; tuân thủ quy định nội bộ SHB.",
                disputeResolution: "Ưu tiên thương lượng; nếu không thành, giải quyết theo quy định pháp luật.",
            },
            versions: [
                {
                    versionNo: 1,
                    createdBy: "Cán bộ mua sắm",
                    createdAt: now(),
                    note: "Sinh dự thảo V1 từ kết quả LCNT đã ban hành",
                    openFields: {
                        deliverySchedule: "Giao trong 30 ngày kể từ ngày hợp đồng hiệu lực.",
                        paymentTerms: "Thanh toán 100% trong 15 ngày sau nghiệm thu.",
                        warranty: "Bảo hành 24 tháng tại nơi sử dụng.",
                    },
                },
            ],
            comments: [
                { by: "NCC", at: now(), content: "Đề nghị điều chỉnh thời gian thanh toán còn 30 ngày." },
                { by: "SHB", at: now(), content: "Ghi nhận. Sẽ xem xét theo chính sách nội bộ." },
            ],
        },
    ]);

    const [selectedId, setSelectedId] = useState("C-001");
    const selected = useMemo(() => contracts.find((c) => c.id === selectedId)!, [contracts, selectedId]);
    const currentVersion = selected.versions[selected.versions.length - 1];

    // editor draft state
    const [draft, setDraft] = useState(currentVersion.openFields);
    React.useEffect(() => {
        // Reset draft to latest version when changing selected contract
        setDraft(currentVersion.openFields);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [selectedId]);

    const canEdit = selected.status === "DRAFT" || selected.status === "RETURNED";

    function updateSelected(patch: Partial<Contract>) {
        setContracts((prev) => applyContractPatch(prev, selectedId, patch));
    }

    function addVersion(note: string) {
        if (!canEdit) return;
        const nextV: ContractVersion = {
            versionNo: selected.versions.length + 1,
            createdBy: "Cán bộ mua sắm",
            createdAt: now(),
            note,
            openFields: { ...draft },
        };
        updateSelected({ versions: [...selected.versions, nextV] });
    }

    function addComment(by: string, content: string) {
        updateSelected({ comments: [...selected.comments, { by, at: now(), content }] });
    }

    function submitSigning() {
        if (!canEdit) return;
        updateSelected({ status: "IN_SIGNING" });
    }

    function vofficeCallback(result: "APPROVED" | "RETURNED" | "REJECTED") {
        if (result === "APPROVED") {
            updateSelected({
                status: "ACTIVE",
                effectiveFrom: new Date().toISOString().slice(0, 10),
            });
        }
        if (result === "RETURNED") updateSelected({ status: "RETURNED" });
        if (result === "REJECTED") updateSelected({ status: "REJECTED" });
    }

    function closeOrTerminate(type: "CLOSED" | "TERMINATED") {
        if (selected.status !== "ACTIVE") return;
        updateSelected({ status: type });
    }

    return (
        <div className="min-h-screen bg-slate-50 p-6 text-black">
            <div className="max-w-6xl mx-auto">
                <div className="flex items-center justify-between mb-4">
                    <div>
                        <div className="text-xl font-bold">DTMSHH – Module 09 (Hợp đồng)</div>
                        <div className="text-sm text-slate-600">Dự thảo → Trình ký VOffice → Hiệu lực → Chuyển Module 10</div>
                    </div>
                    <div className="flex gap-2">
                        <Btn kind={view === "SITEMAP" ? "primary" : "ghost"} onClick={() => setView("SITEMAP")}>
                            Sitemap
                        </Btn>
                        <Btn kind={view === "LIST" ? "primary" : "ghost"} onClick={() => setView("LIST")}>
                            Danh sách
                        </Btn>
                        <Btn kind={view === "EDITOR" ? "primary" : "ghost"} onClick={() => setView("EDITOR")}>
                            Soạn thảo
                        </Btn>
                        <Btn kind={view === "SIGNING" ? "primary" : "ghost"} onClick={() => setView("SIGNING")}>
                            Trình ký
                        </Btn>
                        <Btn kind={view === "VENDOR" ? "primary" : "ghost"} onClick={() => setView("VENDOR")}>
                            Vendor Portal
                        </Btn>
                    </div>
                </div>

                <div className="grid grid-cols-12 gap-4">
                    <div className="col-span-12 lg:col-span-4">
                        <Card title="Hợp đồng đang chọn">
                            <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                    <div className="font-semibold">{selected.contractNo}</div>
                                    <Badge status={selected.status} />
                                </div>
                                <div className="text-sm text-slate-700">{selected.packageName}</div>
                                <div className="text-sm">
                                    NCC: <span className="font-medium">{selected.vendorName}</span>
                                </div>
                                <div className="text-sm">
                                    Giá trị: <span className="font-medium">{formatMoney(selected.totalValue)} VND</span>
                                </div>
                                <div className="text-sm">
                                    Phiên bản mới nhất: <span className="font-medium">V{currentVersion.versionNo}</span>
                                </div>

                                <div className="pt-2">
                                    <div className="text-sm font-semibold mb-1">Chọn hợp đồng</div>
                                    <select
                                        className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
                                        value={selectedId}
                                        onChange={(e) => setSelectedId(e.target.value)}
                                    >
                                        {contracts.map((c) => (
                                            <option key={c.id} value={c.id}>
                                                {c.contractNo} – {c.packageName}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="pt-2 text-xs text-slate-600">
                                    Lưu ý: Khi hợp đồng đã <b>Hiệu lực</b> thì không chỉnh sửa trực tiếp, thay đổi qua phụ lục/phiên bản theo quy định.
                                </div>
                            </div>
                        </Card>
                    </div>

                    <div className="col-span-12 lg:col-span-8">
                        {view === "SITEMAP" && (
                            <Card title="Sitemap (code)">
                                <CodeBox value={module09Sitemap} />
                            </Card>
                        )}

                        {view === "LIST" && (
                            <Card title="Danh sách hợp đồng (nội bộ SHB)">
                                <table className="w-full text-sm">
                                    <thead>
                                        <tr className="text-slate-600">
                                            <th className="text-left py-2">Số HĐ</th>
                                            <th className="text-left py-2">Gói</th>
                                            <th className="text-left py-2">NCC</th>
                                            <th className="text-right py-2">Giá trị</th>
                                            <th className="text-left py-2">Trạng thái</th>
                                            <th className="text-right py-2">Hành động</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {contracts.map((c) => (
                                            <tr key={c.id} className="border-t border-slate-200">
                                                <td className="py-2 font-medium">{c.contractNo}</td>
                                                <td className="py-2">{c.packageName}</td>
                                                <td className="py-2">{c.vendorName}</td>
                                                <td className="py-2 text-right">{formatMoney(c.totalValue)}</td>
                                                <td className="py-2">
                                                    <Badge status={c.status} />
                                                </td>
                                                <td className="py-2 text-right">
                                                    <div className="flex justify-end gap-2">
                                                        <Btn
                                                            kind="ghost"
                                                            onClick={() => {
                                                                setSelectedId(c.id);
                                                                setView("EDITOR");
                                                            }}
                                                        >
                                                            Soạn thảo
                                                        </Btn>
                                                        <Btn
                                                            kind="ghost"
                                                            onClick={() => {
                                                                setSelectedId(c.id);
                                                                setView("SIGNING");
                                                            }}
                                                        >
                                                            Trình ký
                                                        </Btn>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </Card>
                        )}

                        {view === "EDITOR" && (
                            <div className="space-y-4">
                                <Card title="Soạn thảo hợp đồng (trường mở + phiên bản)">
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <div className="text-sm font-semibold mb-2">Điều khoản pháp lý cố định (khóa)</div>
                                            <div className="text-xs text-slate-600 mb-2">(Hệ thống khóa theo template, không cho sửa)</div>
                                            <label className="text-xs text-slate-600">Luật áp dụng</label>
                                            <textarea
                                                className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200 bg-slate-50"
                                                rows={3}
                                                value={selected.lockedClauses.governingLaw}
                                                disabled
                                            />
                                            <label className="text-xs text-slate-600">Giải quyết tranh chấp</label>
                                            <textarea
                                                className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200 bg-slate-50"
                                                rows={3}
                                                value={selected.lockedClauses.disputeResolution}
                                                disabled
                                            />
                                        </div>

                                        <div>
                                            <div className="text-sm font-semibold mb-2">Trường mở (cho phép chỉnh sửa)</div>
                                            <div className="text-xs text-slate-600 mb-2">Chỉ sửa khi trạng thái: Dự thảo / Bị trả lại.</div>

                                            <label className="text-xs text-slate-600">Tiến độ giao hàng</label>
                                            <textarea
                                                className={`w-full mt-1 px-3 py-2 rounded-xl border border-slate-200 ${canEdit ? "bg-white" : "bg-slate-50"}`}
                                                rows={3}
                                                value={draft.deliverySchedule}
                                                onChange={(e) => setDraft((p) => ({ ...p, deliverySchedule: e.target.value }))}
                                                disabled={!canEdit}
                                            />

                                            <label className="text-xs text-slate-600">Điều khoản thanh toán</label>
                                            <textarea
                                                className={`w-full mt-1 px-3 py-2 rounded-xl border border-slate-200 ${canEdit ? "bg-white" : "bg-slate-50"}`}
                                                rows={3}
                                                value={draft.paymentTerms}
                                                onChange={(e) => setDraft((p) => ({ ...p, paymentTerms: e.target.value }))}
                                                disabled={!canEdit}
                                            />

                                            <label className="text-xs text-slate-600">Bảo hành</label>
                                            <textarea
                                                className={`w-full mt-1 px-3 py-2 rounded-xl border border-slate-200 ${canEdit ? "bg-white" : "bg-slate-50"}`}
                                                rows={3}
                                                value={draft.warranty}
                                                onChange={(e) => setDraft((p) => ({ ...p, warranty: e.target.value }))}
                                                disabled={!canEdit}
                                            />
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between mt-4">
                                        <div className="text-sm text-slate-600">
                                            Đang xem: phiên bản V{currentVersion.versionNo} (tạo lúc {currentVersion.createdAt})
                                        </div>
                                        <div className="flex gap-2">
                                            <Btn
                                                disabled={!canEdit}
                                                onClick={() => {
                                                    const note = prompt("Mô tả thay đổi (phiên bản mới):", "Chỉnh sửa trường mở");
                                                    if (note) addVersion(note);
                                                }}
                                            >
                                                Lưu phiên bản mới
                                            </Btn>
                                        </div>
                                    </div>
                                </Card>

                                <Card title="Danh sách phiên bản">
                                    <div className="space-y-2">
                                        {selected.versions.map((v) => (
                                            <div key={v.versionNo} className="p-3 rounded-xl border border-slate-200 bg-white">
                                                <div className="flex items-center justify-between">
                                                    <div className="font-medium">V{v.versionNo}</div>
                                                    <div className="text-xs text-slate-600">
                                                        {v.createdAt} • {v.createdBy}
                                                    </div>
                                                </div>
                                                <div className="text-sm text-slate-700 mt-1">{v.note}</div>
                                            </div>
                                        ))}
                                    </div>
                                </Card>
                            </div>
                        )}

                        {view === "SIGNING" && (
                            <div className="space-y-4">
                                <Card title="Trình ký hợp đồng (VOffice) + trạng thái">
                                    <div className="flex items-center justify-between">
                                        <div className="text-sm">
                                            Trạng thái hiện tại: <span className="font-semibold">{STATUS_LABEL[selected.status]}</span>
                                        </div>
                                        <div className="flex gap-2">
                                            <Btn disabled={!canEdit} onClick={submitSigning}>
                                                Gửi trình ký VOffice
                                            </Btn>
                                            <Btn kind="ghost" disabled={selected.status !== "IN_SIGNING"} onClick={() => vofficeCallback("RETURNED")}>
                                                Giả lập: Trả lại
                                            </Btn>
                                            <Btn kind="ghost" disabled={selected.status !== "IN_SIGNING"} onClick={() => vofficeCallback("REJECTED")}>
                                                Giả lập: Từ chối
                                            </Btn>
                                            <Btn kind="ghost" disabled={selected.status !== "IN_SIGNING"} onClick={() => vofficeCallback("APPROVED")}>
                                                Giả lập: Đã duyệt/ký
                                            </Btn>
                                        </div>
                                    </div>

                                    <div className="mt-4 grid grid-cols-2 gap-4">
                                        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                                            <div className="text-sm font-semibold mb-2">Tài liệu đã ký (scan)</div>
                                            <div className="text-xs text-slate-600 mb-2">Nếu ký tay hoặc cần bổ sung bản scan sau khi ký điện tử.</div>
                                            <div className="text-sm">
                                                File: <span className="font-medium">{selected.signedScanName || "(chưa có)"}</span>
                                            </div>
                                            <Btn
                                                kind="ghost"
                                                disabled={!(selected.status === "ACTIVE" || selected.status === "IN_SIGNING")}
                                                onClick={() => {
                                                    const name = prompt("Nhập tên file scan (demo):", "hop-dong-da-ky.pdf");
                                                    if (name) updateSelected({ signedScanName: name });
                                                }}
                                            >
                                                Upload scan (demo)
                                            </Btn>
                                        </div>

                                        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                                            <div className="text-sm font-semibold mb-2">Hiệu lực & kết thúc</div>
                                            <div className="text-sm">
                                                Ngày hiệu lực: <span className="font-medium">{selected.effectiveFrom || "(chưa set)"}</span>
                                            </div>
                                            <div className="text-sm">
                                                Ngày hết hạn: <span className="font-medium">{selected.effectiveTo || "(chưa set)"}</span>
                                            </div>
                                            <div className="flex gap-2 mt-2">
                                                <Btn
                                                    kind="ghost"
                                                    disabled={selected.status !== "ACTIVE"}
                                                    onClick={() => {
                                                        const to = prompt("Ngày hết hạn (YYYY-MM-DD):", selected.effectiveTo || "2026-12-31");
                                                        if (to) updateSelected({ effectiveTo: to });
                                                    }}
                                                >
                                                    Set ngày hết hạn
                                                </Btn>
                                                <Btn kind="ghost" disabled={selected.status !== "ACTIVE"} onClick={() => closeOrTerminate("CLOSED")}>
                                                    Hoàn tất
                                                </Btn>
                                                <Btn kind="danger" disabled={selected.status !== "ACTIVE"} onClick={() => closeOrTerminate("TERMINATED")}>
                                                    Chấm dứt
                                                </Btn>
                                            </div>
                                            <div className="text-xs text-slate-600 mt-2">
                                                Khi hợp đồng <b>Hiệu lực</b> sẽ là đầu vào tạo kế hoạch thực hiện/ nghiệm thu/ thanh toán ở Module 10.
                                            </div>
                                        </div>
                                    </div>
                                </Card>

                                <Card title="Chuyển giao sang Module 10 (demo)">
                                    <Btn
                                        disabled={selected.status !== "ACTIVE"}
                                        onClick={() => alert("(Demo) Đã tạo kế hoạch thực hiện hợp đồng ở Module 10.")}
                                    >
                                        Tạo kế hoạch thực hiện (Module 10)
                                    </Btn>
                                </Card>
                            </div>
                        )}

                        {view === "VENDOR" && (
                            <div className="space-y-4">
                                <Card title="Vendor Portal – Xem hợp đồng (read-only)">
                                    <div className="text-sm">
                                        Số HĐ: <span className="font-semibold">{selected.contractNo}</span>
                                    </div>
                                    <div className="text-sm">
                                        Gói: <span className="font-medium">{selected.packageName}</span>
                                    </div>
                                    <div className="text-sm">
                                        Giá trị: <span className="font-medium">{formatMoney(selected.totalValue)} VND</span>
                                    </div>
                                    <div className="text-sm">
                                        Trạng thái: <Badge status={selected.status} />
                                    </div>

                                    <div className="mt-3 grid grid-cols-2 gap-4">
                                        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                                            <div className="text-sm font-semibold mb-2">Nội dung trường mở (phiên bản mới nhất)</div>
                                            <div className="text-xs text-slate-600">Tiến độ giao hàng</div>
                                            <div className="text-sm mb-2">{currentVersion.openFields.deliverySchedule}</div>
                                            <div className="text-xs text-slate-600">Điều khoản thanh toán</div>
                                            <div className="text-sm mb-2">{currentVersion.openFields.paymentTerms}</div>
                                            <div className="text-xs text-slate-600">Bảo hành</div>
                                            <div className="text-sm">{currentVersion.openFields.warranty}</div>
                                        </div>

                                        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                                            <div className="text-sm font-semibold mb-2">Upload tài liệu/bản scan (demo)</div>
                                            <div className="text-xs text-slate-600 mb-2">(NCC chỉ upload khi được yêu cầu hoặc ký tay)</div>
                                            <Btn kind="ghost" onClick={() => alert("(Demo) Vendor upload file thành công.")}>
                                                Upload file
                                            </Btn>
                                        </div>
                                    </div>
                                </Card>

                                <Card title="Trao đổi/đàm phán nội dung">
                                    <div className="space-y-2">
                                        {selected.comments.map((m, idx) => (
                                            <div key={idx} className="p-3 rounded-xl border border-slate-200 bg-white">
                                                <div className="text-xs text-slate-600">
                                                    {m.by} • {m.at}
                                                </div>
                                                <div className="text-sm mt-1">{m.content}</div>
                                            </div>
                                        ))}
                                    </div>

                                    <div className="mt-3 flex gap-2">
                                        <input
                                            className="flex-1 px-3 py-2 rounded-xl border border-slate-200"
                                            placeholder="Nhập ý kiến (demo)..."
                                            id="vendor_comment"
                                        />
                                        <Btn
                                            kind="ghost"
                                            onClick={() => {
                                                const el: any = document.getElementById("vendor_comment");
                                                const text = (el?.value || "").trim();
                                                if (!text) return;
                                                addComment("NCC", text);
                                                el.value = "";
                                            }}
                                        >
                                            Gửi
                                        </Btn>
                                    </div>
                                </Card>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
