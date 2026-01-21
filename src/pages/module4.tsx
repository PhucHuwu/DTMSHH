import React, { useEffect, useMemo, useRef, useState } from "react";

/**
 * DTMSHH – Module 04 (Tiếp nhận HSDT/HSĐX điện tử)
 * Prototype UI (mock data) – Vendor + Nội bộ SHB
 * Hash route: #/vendor/... | #/internal/...
 */

function cx(...v: Array<string | false | null | undefined>) {
    return v.filter(Boolean).join(" ");
}

function Button({
    children,
    onClick,
    kind = "primary",
    disabled,
}: {
    children: React.ReactNode;
    onClick?: () => void;
    kind?: "primary" | "secondary" | "ghost";
    disabled?: boolean;
}) {
    const k = {
        primary: "bg-zinc-900 text-white hover:bg-zinc-800",
        secondary: "bg-zinc-100 text-zinc-900 hover:bg-zinc-200",
        ghost: "bg-transparent text-zinc-900 hover:bg-zinc-100",
    } as const;
    return (
        <button
            disabled={disabled}
            onClick={onClick}
            className={cx(
                "h-10 px-4 rounded-xl text-sm font-medium transition active:translate-y-[0.5px] disabled:opacity-50 disabled:cursor-not-allowed",
                k[kind],
            )}
        >
            {children}
        </button>
    );
}

function Badge({ children, tone = "neutral" }: { children: React.ReactNode; tone?: "neutral" | "info" | "warn" | "good" }) {
    const t = {
        neutral: "bg-zinc-100 text-zinc-700",
        info: "bg-sky-50 text-sky-700",
        warn: "bg-amber-50 text-amber-700",
        good: "bg-emerald-50 text-emerald-700",
    } as const;
    return <span className={cx("inline-flex rounded-full px-2.5 py-1 text-xs font-medium", t[tone])}>{children}</span>;
}

function Input({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder?: string }) {
    return (
        <input
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            className="h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm outline-none focus:border-zinc-400"
        />
    );
}

function Panel({ title, subtitle, right, children }: { title: string; subtitle?: string; right?: React.ReactNode; children: React.ReactNode }) {
    return (
        <div className="rounded-2xl border border-zinc-200 bg-white shadow-sm">
            <div className="flex items-start justify-between gap-3 border-b border-zinc-100 px-5 py-4">
                <div>
                    <div className="text-lg font-semibold text-zinc-900">{title}</div>
                    {subtitle ? <div className="mt-0.5 text-sm text-zinc-500">{subtitle}</div> : null}
                </div>
                {right ? <div className="shrink-0">{right}</div> : null}
            </div>
            <div className="px-5 py-4">{children}</div>
        </div>
    );
}

type SubmissionStatus = "DRAFT" | "SUBMITTED" | "LOCKED";
type DocType = "FORM" | "LEGAL" | "TECH" | "FIN";
type Package = { id: string; code: string; name: string; closeAt: number; allowReplace: boolean; requiredDocs: DocType[] };
type FileItem = { id: string; name: string; docType: DocType; size: number; uploadedAt: number };
type SubmissionVersion = { id: string; no: number; status: SubmissionStatus; submittedAt?: number; files: FileItem[] };
type Submission = { packageId: string; vendorId: string; activeVersionId: string; versions: SubmissionVersion[] };

const NOW = () => Date.now();
const fmtDate = (ts?: number) => (ts ? new Date(ts).toLocaleString() : "—");
const countdown = (ms: number) => {
    const s = Math.max(0, Math.floor(ms / 1000));
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const sec = s % 60;
    return `${h}h ${m}m ${sec}s`;
};
const docLabel = (t: DocType) => (t === "FORM" ? "Biểu mẫu" : t === "LEGAL" ? "Pháp lý" : t === "TECH" ? "Kỹ thuật" : "Tài chính");
const statusLabel = (s: SubmissionStatus) => (s === "DRAFT" ? "Nháp" : s === "SUBMITTED" ? "Đã nộp" : "Đã khóa");
const statusTone = (s: SubmissionStatus) => (s === "SUBMITTED" ? "info" : s === "LOCKED" ? "warn" : "neutral");
const sid = (p: string) => `${p}_${Math.random().toString(16).slice(2, 10)}`;

const VENDOR = { id: "V_001", name: "Công ty TNHH Nhà thầu ABC" };
const PACKAGES: Package[] = [
    {
        id: "PKG_001",
        code: "GTH-2025-0007",
        name: "Mua sắm thiết bị CNTT – Đợt 1",
        closeAt: NOW() + 1000 * 60 * 60 * 5,
        allowReplace: true,
        requiredDocs: ["FORM", "LEGAL", "TECH", "FIN"],
    },
    {
        id: "PKG_002",
        code: "GTH-2025-0012",
        name: "Thuê dịch vụ bảo trì hệ thống",
        closeAt: NOW() + 1000 * 60 * 60 * 28,
        allowReplace: true,
        requiredDocs: ["FORM", "LEGAL", "TECH"],
    },
    {
        id: "PKG_003",
        code: "GTH-2025-0018",
        name: "Mua sắm vật tư văn phòng",
        closeAt: NOW() - 1000 * 60 * 20,
        allowReplace: false,
        requiredDocs: ["FORM", "LEGAL"],
    },
];

type Store = { packages: Package[]; submissions: Submission[] };
function initStore(): Store {
    return {
        packages: PACKAGES,
        submissions: [
            { packageId: "PKG_001", vendorId: VENDOR.id, activeVersionId: "SV_V1", versions: [{ id: "SV_V1", no: 1, status: "DRAFT", files: [] }] },
            {
                packageId: "PKG_001",
                vendorId: "V_002",
                activeVersionId: "SV2_V2",
                versions: [
                    {
                        id: "SV2_V1",
                        no: 1,
                        status: "SUBMITTED",
                        submittedAt: NOW() - 1000 * 60 * 80,
                        files: [{ id: "F1", name: "HSPL.pdf", docType: "LEGAL", size: 1024 * 1024 * 2, uploadedAt: NOW() - 1000 * 60 * 90 }],
                    },
                    {
                        id: "SV2_V2",
                        no: 2,
                        status: "SUBMITTED",
                        submittedAt: NOW() - 1000 * 60 * 20,
                        files: [{ id: "F2", name: "HSTECH.zip", docType: "TECH", size: 1024 * 1024 * 6, uploadedAt: NOW() - 1000 * 60 * 20 }],
                    },
                ],
            },
        ],
    };
}

function useStore() {
    const ref = useRef<Store | null>(null);
    if (!ref.current) ref.current = initStore();
    const [, bump] = useState(0);
    const get = () => ref.current!;
    const set = (fn: (s: Store) => void) => {
        fn(get());
        bump((x) => x + 1);
    };
    const findPkg = (id: string) => get().packages.find((p) => p.id === id)!;
    const getSub = (packageId: string, vendorId: string) => get().submissions.find((s) => s.packageId === packageId && s.vendorId === vendorId);
    const ensureSub = (packageId: string, vendorId: string) => {
        const s = getSub(packageId, vendorId);
        if (s) return s;
        const v1 = sid("SV") + "_V1";
        const fresh: Submission = { packageId, vendorId, activeVersionId: v1, versions: [{ id: v1, no: 1, status: "DRAFT", files: [] }] };
        set((st) => st.submissions.push(fresh));
        return fresh;
    };
    const activeVer = (sub: Submission) => sub.versions.find((v) => v.id === sub.activeVersionId)!;
    const checklist = (pkg: Package, ver: SubmissionVersion) => {
        const covered = new Set(ver.files.map((f) => f.docType));
        const missing = pkg.requiredDocs.filter((d) => !covered.has(d));
        return { ok: missing.length === 0, missing };
    };
    const addFile = (pkgId: string, vendorId: string, docType: DocType) => {
        const sub = ensureSub(pkgId, vendorId);
        const ver = activeVer(sub);
        set(() => {
            ver.files.push({
                id: sid("F"),
                name: `${docLabel(docType).split(" ").join("_")}_v${ver.no}.pdf`,
                docType,
                size: 1024 * 500 + Math.floor(Math.random() * 1024 * 1024 * 4),
                uploadedAt: NOW(),
            });
        });
    };
    const removeFile = (pkgId: string, vendorId: string, fileId: string) => {
        const sub = ensureSub(pkgId, vendorId);
        const ver = activeVer(sub);
        set(() => {
            ver.files = ver.files.filter((f) => f.id !== fileId);
        });
    };
    const submit = (pkgId: string, vendorId: string) => {
        const pkg = findPkg(pkgId);
        if (NOW() > pkg.closeAt) return { ok: false, message: "Đã quá giờ đóng thầu." };
        const sub = ensureSub(pkgId, vendorId);
        const ver = activeVer(sub);
        const c = checklist(pkg, ver);
        if (!c.ok) return { ok: false, message: "Thiếu: " + c.missing.map(docLabel).join(", ") };
        set(() => {
            ver.status = "SUBMITTED";
            ver.submittedAt = NOW();
        });
        return { ok: true, message: "Nộp hồ sơ thành công." };
    };
    const replace = (pkgId: string, vendorId: string) => {
        const pkg = findPkg(pkgId);
        if (!pkg.allowReplace) return { ok: false, message: "Gói thầu không cho phép thay thế." };
        if (NOW() > pkg.closeAt) return { ok: false, message: "Đã quá giờ đóng thầu." };
        const sub = ensureSub(pkgId, vendorId);
        const nextNo = Math.max(...sub.versions.map((v) => v.no)) + 1;
        const id = sid("SV") + `_V${nextNo}`;
        set(() => {
            sub.versions.push({ id, no: nextNo, status: "DRAFT", files: [] });
            sub.activeVersionId = id;
        });
        return { ok: true, message: `Đã tạo version ${nextNo}.` };
    };
    const autoLock = () => {
        set((st) => {
            for (const p of st.packages)
                if (NOW() > p.closeAt) {
                    for (const s of st.submissions.filter((x) => x.packageId === p.id)) {
                        for (const v of s.versions) if (v.status === "SUBMITTED") v.status = "LOCKED";
                    }
                }
        });
    };
    return { get, findPkg, ensureSub, activeVer, checklist, addFile, removeFile, submit, replace, autoLock };
}

type Route = { path: string; title: string; group: "vendor" | "internal"; el: () => JSX.Element };
const normHash = (h: string) => {
    const x = (h || "").replace(/^#/, "").trim();
    return x.startsWith("/") ? x : `/${x}`;
};
const navTo = (p: string) => {
    window.location.hash = `#${p}`;
};
function useHash() {
    const [h, setH] = useState(() => normHash(window.location.hash || "#/vendor/packages"));
    useEffect(() => {
        const on = () => setH(normHash(window.location.hash || "#/vendor/packages"));
        window.addEventListener("hashchange", on);
        return () => window.removeEventListener("hashchange", on);
    }, []);
    return h;
}

function Shell({ routes, path, children }: { routes: Route[]; path: string; children: React.ReactNode }) {
    const group = path.startsWith("/internal") ? "internal" : "vendor";
    const active = (p: string) => path === p;
    const Link = ({ to, label }: { to: string; label: string }) => (
        <button
            onClick={() => navTo(to)}
            className={cx("mb-1 w-full rounded-xl px-3 py-2 text-left text-sm", active(to) ? "bg-zinc-900 text-white" : "text-zinc-700 hover:bg-zinc-100")}
        >
            {label}
        </button>
    );
    return (
        <div className="min-h-screen bg-zinc-50">
            <div className="mx-auto flex max-w-[1320px] gap-5 px-4 py-5">
                <aside className="w-[280px] shrink-0">
                    <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm">
                        <div className="flex items-center justify-between">
                            <div>
                                <div className="text-sm font-semibold text-zinc-900">DTMSHH</div>
                                <div className="text-xs text-zinc-500">Module 04 – Tiếp nhận HSDT</div>
                            </div>
                            <Badge tone={group === "vendor" ? "info" : "good"}>{group === "vendor" ? "Vendor" : "SHB"}</Badge>
                        </div>
                        <div className="mt-4">
                            <div className="mb-2 text-xs font-semibold text-zinc-500">VENDOR</div>
                            <Link to="/vendor/packages" label="Danh sách gói thầu" />
                            <Link to="/vendor/submission" label="Nộp hồ sơ" />
                            <Link to="/vendor/sitemap" label="Sitemap" />
                        </div>
                        <div className="mt-4">
                            <div className="mb-2 text-xs font-semibold text-zinc-500">NỘI BỘ SHB</div>
                            <Link to="/internal/dashboard" label="Dashboard" />
                            <Link to="/internal/monitor" label="Theo dõi theo gói" />
                            <Link to="/internal/sitemap" label="Sitemap" />
                        </div>
                        <div className="mt-4 rounded-xl bg-zinc-50 p-3">
                            <div className="text-xs font-semibold text-zinc-600">Quick switch</div>
                            <div className="mt-2 flex gap-2">
                                <Button kind="secondary" onClick={() => navTo("/vendor/packages")}>
                                    Vendor
                                </Button>
                                <Button kind="secondary" onClick={() => navTo("/internal/dashboard")}>
                                    Nội bộ
                                </Button>
                            </div>
                        </div>
                    </div>
                </aside>
                <main className="min-w-0 flex-1">
                    <div className="mb-5 flex items-center justify-between">
                        <div>
                            <div className="text-sm text-zinc-500">{path}</div>
                            <div className="mt-1 text-2xl font-semibold text-zinc-900">{routes.find((r) => r.path === path)?.title || "Trang"}</div>
                        </div>
                        <div className="flex items-center gap-2">
                            <Badge tone="neutral">Mock UI</Badge>
                            <div className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-600">{new Date().toLocaleString()}</div>
                        </div>
                    </div>
                    {children}
                    <div className="mt-10 text-center text-xs text-zinc-400">DTMSHH • Module 04 UI Prototype</div>
                </main>
            </div>
        </div>
    );
}

function VendorPackages() {
    const store = useStore();
    const [q, setQ] = useState("");
    const [tick, setTick] = useState(0);
    useEffect(() => {
        const t = setInterval(() => setTick((x) => x + 1), 1000);
        return () => clearInterval(t);
    }, []);
    useEffect(() => store.autoLock(), [tick]);
    const pkgs = store.get().packages.filter((p) => (q ? `${p.code} ${p.name}`.toLowerCase().includes(q.toLowerCase()) : true));
    return (
        <Panel
            title="Danh sách gói thầu"
            subtitle="Chọn gói để nộp HSDT/HSDX"
            right={
                <div className="w-[260px]">
                    <Input value={q} onChange={setQ} placeholder="Tìm mã/tên gói" />
                </div>
            }
        >
            <div className="overflow-hidden rounded-xl border border-zinc-200">
                <table className="w-full text-sm">
                    <thead className="bg-zinc-50">
                        <tr className="text-left text-xs text-zinc-500">
                            <th className="px-4 py-3">Mã</th>
                            <th className="px-4 py-3">Tên</th>
                            <th className="px-4 py-3">Đóng thầu</th>
                            <th className="px-4 py-3">Trạng thái</th>
                            <th className="px-4 py-3" />
                        </tr>
                    </thead>
                    <tbody>
                        {pkgs.map((p) => {
                            const ms = p.closeAt - NOW();
                            const closed = ms <= 0;
                            const soon = !closed && ms <= 1000 * 60 * 60 * 6;
                            return (
                                <tr key={p.id} className="border-t border-zinc-100">
                                    <td className="px-4 py-3 font-medium text-zinc-900">{p.code}</td>
                                    <td className="px-4 py-3 text-zinc-700">{p.name}</td>
                                    <td className="px-4 py-3 text-zinc-700">{fmtDate(p.closeAt)}</td>
                                    <td className="px-4 py-3">
                                        {closed ? (
                                            <Badge tone="warn">Đã đóng</Badge>
                                        ) : soon ? (
                                            <Badge tone="warn">Sắp đóng</Badge>
                                        ) : (
                                            <Badge tone="info">Đang nhận</Badge>
                                        )}
                                    </td>
                                    <td className="px-4 py-3 text-right">
                                        <Button
                                            onClick={() => {
                                                sessionStorage.setItem("m04_vendor_pkg", p.id);
                                                navTo("/vendor/submission");
                                            }}
                                        >
                                            Nộp hồ sơ
                                        </Button>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </Panel>
    );
}

function VendorSubmission() {
    const store = useStore();
    const [pkgId, setPkgId] = useState(() => sessionStorage.getItem("m04_vendor_pkg") || "PKG_001");
    const [toast, setToast] = useState<string | null>(null);
    const [tick, setTick] = useState(0);
    useEffect(() => {
        const t = setInterval(() => setTick((x) => x + 1), 1000);
        return () => clearInterval(t);
    }, []);
    useEffect(() => store.autoLock(), [tick]);
    const pkg = store.findPkg(pkgId);
    const sub = store.ensureSub(pkg.id, VENDOR.id);
    const ver = store.activeVer(sub);
    const ms = pkg.closeAt - NOW();
    const closed = ms <= 0;
    const ck = store.checklist(pkg, ver);
    const say = (m: string) => {
        setToast(m);
        setTimeout(() => setToast(null), 2200);
    };
    return (
        <div className="space-y-5">
            {toast ? <div className="rounded-2xl border border-zinc-200 bg-white px-4 py-3 text-sm text-zinc-700 shadow-sm">{toast}</div> : null}
            <Panel
                title="Workspace nộp hồ sơ"
                subtitle="Checklist • Upload • Submit • Replace trước deadline"
                right={
                    <div className="flex items-center gap-2">
                        <select
                            className="h-10 rounded-xl border border-zinc-200 bg-white px-3 text-sm"
                            value={pkgId}
                            onChange={(e) => setPkgId(e.target.value)}
                        >
                            {store.get().packages.map((p) => (
                                <option key={p.id} value={p.id}>
                                    {p.code}
                                </option>
                            ))}
                        </select>
                        <Badge tone={closed ? "warn" : "info"}>{closed ? "Đã đóng" : `Còn ${countdown(ms)}`}</Badge>
                    </div>
                }
            >
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                    <div className="lg:col-span-1 rounded-2xl border border-zinc-200 bg-white p-4">
                        <div className="flex items-center justify-between">
                            <div className="text-sm font-semibold text-zinc-900">Checklist</div>
                            <Badge tone={ck.ok ? "good" : "warn"}>{ck.ok ? "Đủ" : `Thiếu ${ck.missing.length}`}</Badge>
                        </div>
                        <div className="mt-3 space-y-2">
                            {pkg.requiredDocs.map((d) => {
                                const ok = !ck.missing.includes(d);
                                return (
                                    <div key={d} className="flex items-center justify-between rounded-xl bg-zinc-50 px-3 py-2">
                                        <div className="text-sm text-zinc-700">{docLabel(d)}</div>
                                        {ok ? <Badge tone="good">OK</Badge> : <Badge tone="warn">Cần nộp</Badge>}
                                    </div>
                                );
                            })}
                        </div>
                        <div className="mt-4 text-xs text-zinc-500">
                            Version:{" "}
                            <span className="font-medium text-zinc-700">
                                v{ver.no} • {statusLabel(ver.status)}
                            </span>
                        </div>
                        <div className="mt-3 flex gap-2">
                            <Button
                                kind="secondary"
                                disabled={closed}
                                onClick={() => {
                                    const r = store.replace(pkg.id, VENDOR.id);
                                    say(r.message);
                                }}
                            >
                                Replace
                            </Button>
                            <Button
                                disabled={closed}
                                onClick={() => {
                                    const r = store.submit(pkg.id, VENDOR.id);
                                    say(r.message);
                                }}
                            >
                                Submit
                            </Button>
                        </div>
                        <div className="mt-2 text-xs text-zinc-500">Replace tạo version mới để upload bộ hồ sơ thay thế.</div>
                    </div>
                    <div className="lg:col-span-2 rounded-2xl border border-zinc-200 bg-white p-4">
                        <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                            <div>
                                <div className="text-sm font-semibold text-zinc-900">File đã upload</div>
                                <div className="text-sm text-zinc-500">{pkg.name}</div>
                            </div>
                            <div className="flex flex-wrap gap-2">
                                {(["FORM", "LEGAL", "TECH", "FIN"] as DocType[]).map((t) => (
                                    <Button
                                        key={t}
                                        kind="secondary"
                                        disabled={closed}
                                        onClick={() => {
                                            store.addFile(pkg.id, VENDOR.id, t);
                                            say("Đã thêm file (mock).");
                                        }}
                                    >
                                        + {docLabel(t)}
                                    </Button>
                                ))}
                            </div>
                        </div>
                        <div className="mt-3 overflow-hidden rounded-xl border border-zinc-200">
                            <table className="w-full text-sm">
                                <thead className="bg-zinc-50">
                                    <tr className="text-left text-xs text-zinc-500">
                                        <th className="px-4 py-3">Danh mục</th>
                                        <th className="px-4 py-3">Tên file</th>
                                        <th className="px-4 py-3">Size</th>
                                        <th className="px-4 py-3">Upload</th>
                                        <th className="px-4 py-3" />
                                    </tr>
                                </thead>
                                <tbody>
                                    {ver.files.length === 0 ? (
                                        <tr>
                                            <td colSpan={5} className="px-4 py-8 text-center text-sm text-zinc-500">
                                                Chưa có file.
                                            </td>
                                        </tr>
                                    ) : (
                                        ver.files.map((f) => (
                                            <tr key={f.id} className="border-t border-zinc-100">
                                                <td className="px-4 py-3">
                                                    <Badge>{docLabel(f.docType)}</Badge>
                                                </td>
                                                <td className="px-4 py-3 font-medium text-zinc-900">{f.name}</td>
                                                <td className="px-4 py-3 text-zinc-700">{Math.round(f.size / 1024)} KB</td>
                                                <td className="px-4 py-3 text-zinc-700">{fmtDate(f.uploadedAt)}</td>
                                                <td className="px-4 py-3 text-right">
                                                    <Button
                                                        kind="ghost"
                                                        disabled={closed}
                                                        onClick={() => {
                                                            store.removeFile(pkg.id, VENDOR.id, f.id);
                                                            say("Đã xóa file.");
                                                        }}
                                                    >
                                                        Xóa
                                                    </Button>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </Panel>
        </div>
    );
}

function InternalDashboard() {
    const store = useStore();
    const [tick, setTick] = useState(0);
    useEffect(() => {
        const t = setInterval(() => setTick((x) => x + 1), 1000);
        return () => clearInterval(t);
    }, []);
    useEffect(() => store.autoLock(), [tick]);
    const subs = store.get().submissions;
    const countByPkg = (pkgId: string) => subs.filter((s) => s.packageId === pkgId).length;
    const submittedByPkg = (pkgId: string) => subs.filter((s) => s.packageId === pkgId).filter((s) => s.versions.some((v) => v.status !== "DRAFT")).length;
    return (
        <Panel title="Dashboard theo dõi nộp hồ sơ" subtitle="Tổng quan theo gói thầu">
            <div className="space-y-3">
                {store.get().packages.map((p) => {
                    const total = countByPkg(p.id);
                    const ok = submittedByPkg(p.id);
                    const ms = p.closeAt - NOW();
                    const closed = ms <= 0;
                    return (
                        <div key={p.id} className="rounded-2xl border border-zinc-200 bg-white p-4">
                            <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                                <div>
                                    <div className="text-sm font-semibold text-zinc-900">
                                        {p.code} — {p.name}
                                    </div>
                                    <div className="text-sm text-zinc-500">
                                        Đóng thầu: {fmtDate(p.closeAt)} • {closed ? "Đã đóng" : `Còn ${countdown(ms)}`}
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Badge tone={closed ? "warn" : "info"}>{closed ? "Closed" : "Open"}</Badge>
                                    <Button
                                        onClick={() => {
                                            sessionStorage.setItem("m04_internal_pkg", p.id);
                                            navTo("/internal/monitor");
                                        }}
                                    >
                                        Theo dõi
                                    </Button>
                                </div>
                            </div>
                            <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-3">
                                <div className="rounded-xl bg-zinc-50 p-3">
                                    <div className="text-xs text-zinc-500">NCC có hồ sơ</div>
                                    <div className="mt-1 text-lg font-semibold text-zinc-900">
                                        {ok}/{total}
                                    </div>
                                </div>
                                <div className="rounded-xl bg-zinc-50 p-3 md:col-span-2">
                                    <div className="text-xs text-zinc-500">Ghi chú</div>
                                    <div className="mt-1 text-sm text-zinc-700">Sau deadline hệ thống auto-lock SUBMITTED (không xem file trước mở thầu).</div>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </Panel>
    );
}

function InternalMonitor() {
    const store = useStore();
    const [pkgId, setPkgId] = useState(() => sessionStorage.getItem("m04_internal_pkg") || "PKG_001");
    const [tick, setTick] = useState(0);
    useEffect(() => {
        const t = setInterval(() => setTick((x) => x + 1), 1000);
        return () => clearInterval(t);
    }, []);
    useEffect(() => store.autoLock(), [tick]);
    const pkg = store.findPkg(pkgId);
    const subs = store.get().submissions.filter((s) => s.packageId === pkg.id);
    const vName = (id: string) => (id === VENDOR.id ? VENDOR.name : id === "V_002" ? "Công ty CP Nhà thầu XYZ" : `Vendor ${id}`);
    const latest = (s: Submission) => s.versions.slice().sort((a, b) => b.no - a.no)[0];
    return (
        <Panel
            title="Theo dõi theo gói thầu"
            subtitle="Danh sách NCC và trạng thái nộp"
            right={
                <div className="flex items-center gap-2">
                    <select className="h-10 rounded-xl border border-zinc-200 bg-white px-3 text-sm" value={pkgId} onChange={(e) => setPkgId(e.target.value)}>
                        {store.get().packages.map((p) => (
                            <option key={p.id} value={p.id}>
                                {p.code}
                            </option>
                        ))}
                    </select>
                    <Button kind="secondary" onClick={() => navTo("/internal/dashboard")}>
                        Về dashboard
                    </Button>
                </div>
            }
        >
            <div className="overflow-hidden rounded-xl border border-zinc-200">
                <table className="w-full text-sm">
                    <thead className="bg-zinc-50">
                        <tr className="text-left text-xs text-zinc-500">
                            <th className="px-4 py-3">Nhà thầu</th>
                            <th className="px-4 py-3">Trạng thái</th>
                            <th className="px-4 py-3">Submit</th>
                            <th className="px-4 py-3">Version</th>
                        </tr>
                    </thead>
                    <tbody>
                        {subs.length === 0 ? (
                            <tr>
                                <td colSpan={4} className="px-4 py-8 text-center text-sm text-zinc-500">
                                    Chưa có nhà thầu.
                                </td>
                            </tr>
                        ) : (
                            subs.map((s) => {
                                const v = latest(s);
                                return (
                                    <tr key={s.vendorId} className="border-t border-zinc-100">
                                        <td className="px-4 py-3 font-medium text-zinc-900">{vName(s.vendorId)}</td>
                                        <td className="px-4 py-3">
                                            <Badge tone={statusTone(v.status)}>{statusLabel(v.status)}</Badge>
                                        </td>
                                        <td className="px-4 py-3 text-zinc-700">{fmtDate(v.submittedAt)}</td>
                                        <td className="px-4 py-3 text-zinc-700">v{v.no}</td>
                                    </tr>
                                );
                            })
                        )}
                    </tbody>
                </table>
            </div>
            <div className="mt-3 text-xs text-zinc-500">Lưu ý: file HSDT bị che và chỉ mở ở Module 05 (mở thầu).</div>
        </Panel>
    );
}

function Sitemap({ mode }: { mode: "vendor" | "internal" }) {
    const text =
        mode === "vendor"
            ? `DTMSHH / Module 04 – Vendor
/vendor
  /packages     Danh sách gói thầu
  /submission   Workspace nộp HSDT/HSDX
  /sitemap      Sitemap
`
            : `DTMSHH / Module 04 – Nội bộ SHB
/internal
  /dashboard    Dashboard theo dõi
  /monitor      Theo dõi theo gói
  /sitemap      Sitemap
`;
    return (
        <Panel title="Sitemap (code)" subtitle="Dạng cây – chữ đen">
            <pre className="whitespace-pre-wrap rounded-2xl border border-zinc-200 bg-white p-4 text-sm text-zinc-900">{text}</pre>
        </Panel>
    );
}

export default function App() {
    const path = useHash();
    const routes: Route[] = useMemo(
        () => [
            { path: "/vendor/packages", title: "Danh sách gói thầu", group: "vendor", el: VendorPackages },
            { path: "/vendor/submission", title: "Nộp hồ sơ", group: "vendor", el: VendorSubmission },
            { path: "/vendor/sitemap", title: "Sitemap", group: "vendor", el: () => <Sitemap mode="vendor" /> },
            { path: "/internal/dashboard", title: "Dashboard", group: "internal", el: InternalDashboard },
            { path: "/internal/monitor", title: "Theo dõi theo gói", group: "internal", el: InternalMonitor },
            { path: "/internal/sitemap", title: "Sitemap", group: "internal", el: () => <Sitemap mode="internal" /> },
        ],
        [],
    );
    const r = routes.find((x) => x.path === path);
    useEffect(() => {
        if (!r) navTo("/vendor/packages");
    }, [path]);
    return (
        <Shell routes={routes} path={r ? path : "/vendor/packages"}>
            {r ? <r.el /> : null}
        </Shell>
    );
}
