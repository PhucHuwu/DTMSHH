import React, { useEffect, useMemo, useRef, useState } from "react";

type PageKey = "overview" | "reportCatalog" | "reportDetail" | "exportHistory" | "settings";

type ReportCode = "UC13.01" | "UC13.02" | "UC13.03" | "UC13.04" | "UC13.05";

type ReportJobStatus = "QUEUED" | "RUNNING" | "DONE" | "FAILED";

type ExportJob = {
    id: string;
    reportCode: ReportCode;
    reportName: string;
    format: "PDF" | "EXCEL";
    createdAt: string;
    status: ReportJobStatus;
    params: Record<string, any>;
    error?: string;
};

const pad2 = (n: number) => String(n).padStart(2, "0");
const nowText = () => {
    const d = new Date();
    return `${pad2(d.getDate())}/${pad2(d.getMonth() + 1)}/${d.getFullYear()} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
};

const uid = () => Math.random().toString(16).slice(2, 10);

const reportCatalog: Array<{
    code: ReportCode;
    name: string;
    description: string;
    actor: string;
}> = [
    {
        code: "UC13.01",
        name: "Dashboard tổng hợp chi phí mua sắm",
        description: "Thống kê chi phí theo năm/loại hàng/đơn vị; hỗ trợ lọc và drill-down.",
        actor: "Lãnh đạo phê duyệt",
    },
    {
        code: "UC13.02",
        name: "KPI tiết kiệm sau đàm phán",
        description: "So sánh dự toán/ngân sách với kết quả sau đàm phán; theo dõi tỷ lệ tiết kiệm.",
        actor: "Lãnh đạo phê duyệt",
    },
    {
        code: "UC13.03",
        name: "Báo cáo NCC và tần suất tham dự",
        description: "Phân tích nhà cung cấp tham dự/được mời, tần suất và xu hướng theo kỳ.",
        actor: "Cán bộ mua sắm",
    },
    {
        code: "UC13.04",
        name: "Báo cáo tiến độ các gói thầu",
        description: "Theo dõi tiến độ theo bước; cảnh báo chậm SLA; drill-down tới timeline.",
        actor: "Cán bộ đấu thầu",
    },
    {
        code: "UC13.05",
        name: "Báo cáo hợp đồng & tình hình thực hiện",
        description: "Tổng hợp hợp đồng đã ký, tiến độ thực hiện, thanh toán, bảo hành (nếu có).",
        actor: "Cán bộ mua sắm",
    },
];

type ScopeFilter = {
    period: "Tháng" | "Quý" | "Năm";
    periodValue: string;
    org: string;
    procurementType: string;
    assetType: string;
};

const defaultFilter: ScopeFilter = {
    period: "Tháng",
    periodValue: "12/2025",
    org: "Khối Hội sở",
    procurementType: "Tất cả",
    assetType: "Tất cả",
};

const formatCompact = (n: number) => n.toLocaleString("vi-VN");

function Badge({ text, tone = "neutral" }: { text: string; tone?: "neutral" | "good" | "warn" | "bad" }) {
    const cls =
        tone === "good"
            ? "border-emerald-200 bg-emerald-50 text-emerald-800"
            : tone === "warn"
              ? "border-amber-200 bg-amber-50 text-amber-900"
              : tone === "bad"
                ? "border-rose-200 bg-rose-50 text-rose-900"
                : "border-slate-200 bg-slate-50 text-slate-800";
    return <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs ${cls}`}>{text}</span>;
}

function Card({ title, children, right }: { title: string; children: React.ReactNode; right?: React.ReactNode }) {
    return (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="mb-3 flex items-start justify-between gap-3">
                <div className="text-sm font-semibold text-slate-900">{title}</div>
                {right}
            </div>
            {children}
        </div>
    );
}

function Button({
    children,
    onClick,
    variant = "primary",
    disabled,
}: {
    children: React.ReactNode;
    onClick?: () => void;
    variant?: "primary" | "ghost" | "danger";
    disabled?: boolean;
}) {
    const cls =
        variant === "primary"
            ? "bg-slate-900 text-white hover:bg-slate-800"
            : variant === "danger"
              ? "bg-rose-600 text-white hover:bg-rose-500"
              : "bg-white text-slate-900 hover:bg-slate-50";
    return (
        <button
            onClick={onClick}
            disabled={disabled}
            className={`inline-flex items-center justify-center rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium shadow-sm transition ${cls} disabled:cursor-not-allowed disabled:opacity-60`}
        >
            {children}
        </button>
    );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
    return (
        <label className="flex flex-col gap-1">
            <span className="text-xs font-medium text-slate-600">{label}</span>
            {children}
        </label>
    );
}

function Select({ value, onChange, options }: { value: string; onChange: (v: string) => void; options: string[] }) {
    return (
        <select
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none focus:ring-2 focus:ring-slate-200"
        >
            {options.map((o) => (
                <option key={o} value={o}>
                    {o}
                </option>
            ))}
        </select>
    );
}

function StatBar({ label, value, total }: { label: string; value: number; total: number }) {
    const pct = total <= 0 ? 0 : Math.round((value / total) * 100);
    return (
        <div className="flex items-center gap-3">
            <div className="w-28 text-xs text-slate-600">{label}</div>
            <div className="flex-1">
                <div className="h-2 w-full rounded-full bg-slate-100">
                    <div className="h-2 rounded-full bg-slate-900" style={{ width: `${pct}%` }} />
                </div>
            </div>
            <div className="w-16 text-right text-xs text-slate-700">{pct}%</div>
        </div>
    );
}

function PageShell({ title, subtitle, children, actions }: { title: string; subtitle?: string; children: React.ReactNode; actions?: React.ReactNode }) {
    return (
        <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                <div>
                    <div className="text-xl font-semibold text-slate-900">{title}</div>
                    {subtitle ? <div className="text-sm text-slate-600">{subtitle}</div> : null}
                </div>
                {actions ? <div className="flex items-center gap-2">{actions}</div> : null}
            </div>
            {children}
        </div>
    );
}

export default function Module13DashboardApp() {
    const [page, setPage] = useState<PageKey>("overview");
    const [filter, setFilter] = useState<ScopeFilter>(defaultFilter);
    const [selectedReport, setSelectedReport] = useState<ReportCode | null>(null);

    const [jobs, setJobs] = useState<ExportJob[]>(() => [
        {
            id: "job-" + uid(),
            reportCode: "UC13.04",
            reportName: "Báo cáo tiến độ các gói thầu",
            format: "PDF",
            createdAt: nowText(),
            status: "DONE",
            params: { period: "Tháng", periodValue: "11/2025", org: "Khối Hội sở" },
        },
        {
            id: "job-" + uid(),
            reportCode: "UC13.02",
            reportName: "KPI tiết kiệm sau đàm phán",
            format: "EXCEL",
            createdAt: nowText(),
            status: "FAILED",
            params: { period: "Quý", periodValue: "Q3/2025", org: "Khối CN Miền Bắc" },
            error: "Không tìm thấy snapshot KPI của kỳ (đã đóng kỳ).",
        },
    ]);

    const kpiClosedPeriods = useRef(new Set<string>(["Q3/2025"]));

    // Mock realtime numbers (simulate refresh)
    const [tick, setTick] = useState(0);
    const metrics = useMemo(() => {
        // Seeded-ish by tick so it changes slightly.
        const base = 1200 + (tick % 7) * 11;
        const pr = { total: base, draft: 140 + (tick % 5), submitted: 520, approved: 410, returned: 130 };
        const tender = { total: 320 + (tick % 6), preparing: 70, running: 140, evaluating: 80, awarded: 30 };
        const contract = { total: 210 + (tick % 4), active: 120, pendingSign: 35, completed: 40, delayed: 15 };
        const payment = { total: 180 + (tick % 3), pending: 60, processing: 55, paid: 50, overdue: 15 };
        return { pr, tender, contract, payment };
    }, [tick]);

    const navItems: Array<{ key: PageKey; label: string; hint: string }> = [
        { key: "overview", label: "Dashboard tổng quan (realtime)", hint: "UC13.06" },
        { key: "reportCatalog", label: "Danh mục báo cáo/KPI", hint: "UC13.01–UC13.05" },
        { key: "exportHistory", label: "Lịch sử xuất báo cáo", hint: "Report Job" },
        { key: "settings", label: "Cấu hình & Đóng kỳ", hint: "Config" },
    ];

    const goReport = (code: ReportCode) => {
        setSelectedReport(code);
        setPage("reportDetail");
    };

    const createJob = (reportCode: ReportCode, format: "PDF" | "EXCEL", params: Record<string, any>) => {
        const meta = reportCatalog.find((r) => r.code === reportCode)!;

        // Simulate close-period protection for KPI reports
        const periodKey = String(params.periodValue || "");
        const isClosed = kpiClosedPeriods.current.has(periodKey);

        const newJob: ExportJob = {
            id: "job-" + uid(),
            reportCode,
            reportName: meta.name,
            format,
            createdAt: nowText(),
            status: "QUEUED",
            params,
        };

        setJobs((prev) => [newJob, ...prev]);

        // QUEUED -> RUNNING
        setTimeout(() => {
            setJobs((prev) => prev.map((j) => (j.id === newJob.id ? { ...j, status: "RUNNING" as const } : j)));
        }, 600);

        // RUNNING -> DONE/FAILED
        setTimeout(() => {
            setJobs((prev) =>
                prev.map((j) => {
                    if (j.id !== newJob.id) return j;
                    if (reportCode === "UC13.02" && isClosed) {
                        return { ...j, status: "FAILED" as const, error: "Kỳ đã đóng – dữ liệu chỉ cho phép xem snapshot." };
                    }
                    // Random tiny failure probability
                    const fail = Math.random() < 0.08;
                    return fail ? { ...j, status: "FAILED" as const, error: "Lỗi render template – vui lòng Retry." } : { ...j, status: "DONE" as const };
                }),
            );
        }, 1600);
    };

    const retryJob = (id: string) => {
        const job = jobs.find((j) => j.id === id);
        if (!job) return;

        setJobs((prev) => prev.map((j) => (j.id === id ? { ...j, status: "QUEUED" as const, error: undefined } : j)));

        setTimeout(() => {
            setJobs((prev) => prev.map((j) => (j.id === id ? { ...j, status: "RUNNING" as const } : j)));
        }, 500);

        setTimeout(() => {
            setJobs((prev) => prev.map((j) => (j.id === id ? { ...j, status: "DONE" as const } : j)));
        }, 1400);
    };

    const toneByStatus = (s: ReportJobStatus) => {
        if (s === "DONE") return "good" as const;
        if (s === "FAILED") return "bad" as const;
        if (s === "RUNNING") return "warn" as const;
        return "neutral" as const;
    };

    const HeaderFilters = (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
            <Field label="Kỳ">
                <Select value={filter.period} onChange={(v) => setFilter((p) => ({ ...p, period: v as any }))} options={["Tháng", "Quý", "Năm"]} />
            </Field>
            <Field label="Giá trị kỳ">
                <Select
                    value={filter.periodValue}
                    onChange={(v) => setFilter((p) => ({ ...p, periodValue: v }))}
                    options={["12/2025", "11/2025", "Q4/2025", "Q3/2025", "2025"]}
                />
            </Field>
            <Field label="Đơn vị">
                <Select
                    value={filter.org}
                    onChange={(v) => setFilter((p) => ({ ...p, org: v }))}
                    options={["Khối Hội sở", "Khối CN Miền Bắc", "Khối CN Miền Nam", "Toàn hàng"]}
                />
            </Field>
            <Field label="Loại mua sắm">
                <Select
                    value={filter.procurementType}
                    onChange={(v) => setFilter((p) => ({ ...p, procurementType: v }))}
                    options={["Tất cả", "Chào giá", "Đấu thầu", "Mua sắm trực tiếp"]}
                />
            </Field>
            <Field label="Loại tài sản">
                <Select
                    value={filter.assetType}
                    onChange={(v) => setFilter((p) => ({ ...p, assetType: v }))}
                    options={["Tất cả", "CNTT", "Văn phòng", "Thiết bị mạng", "Dịch vụ"]}
                />
            </Field>
        </div>
    );

    return (
        <div className="min-h-screen bg-slate-50">
            <div className="mx-auto flex max-w-7xl gap-4 px-4 py-5">
                {/* Sidebar */}
                <aside className="hidden w-72 shrink-0 md:block">
                    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                        <div className="mb-3">
                            <div className="text-sm font-semibold text-slate-900">ĐTMSHH – Module 13</div>
                            <div className="text-xs text-slate-600">Dashboard & Báo cáo</div>
                        </div>

                        <div className="flex flex-col gap-1">
                            {navItems.map((it) => {
                                const active = it.key === page || (page === "reportDetail" && it.key === "reportCatalog");
                                return (
                                    <button
                                        key={it.key}
                                        onClick={() => {
                                            setPage(it.key);
                                            if (it.key !== "reportCatalog") setSelectedReport(null);
                                            if (it.key === "reportCatalog") setSelectedReport(null);
                                        }}
                                        className={`flex items-start justify-between gap-3 rounded-xl px-3 py-2 text-left transition ${
                                            active ? "bg-slate-900 text-white" : "hover:bg-slate-50"
                                        }`}
                                    >
                                        <div>
                                            <div className={`text-sm font-medium ${active ? "text-white" : "text-slate-900"}`}>{it.label}</div>
                                            <div className={`text-xs ${active ? "text-white/80" : "text-slate-500"}`}>{it.hint}</div>
                                        </div>
                                        <div className={`mt-0.5 text-xs ${active ? "text-white/80" : "text-slate-400"}`}>›</div>
                                    </button>
                                );
                            })}
                        </div>

                        <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3">
                            <div className="text-xs font-semibold text-slate-700">Gợi ý vận hành</div>
                            <div className="mt-1 text-xs text-slate-600">
                                Dashboard có thể refresh theo cấu hình cache; báo cáo xuất file chạy theo job (QUEUED → RUNNING → DONE/FAILED).
                            </div>
                        </div>
                    </div>
                </aside>

                {/* Main */}
                <main className="flex-1">
                    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                        <div className="flex flex-col gap-3">
                            <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                                <div>
                                    <div className="text-lg font-semibold text-slate-900">Dashboard & Báo cáo</div>
                                    <div className="text-sm text-slate-600">Theo dõi trạng thái hồ sơ, KPI, drill-down và xuất báo cáo</div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Button variant="ghost" onClick={() => setTick((t) => t + 1)}>
                                        Refresh dữ liệu
                                    </Button>
                                    <Button
                                        onClick={() => {
                                            setPage("reportCatalog");
                                            setSelectedReport(null);
                                        }}
                                    >
                                        Đi tới báo cáo
                                    </Button>
                                </div>
                            </div>

                            {HeaderFilters}
                        </div>
                    </div>

                    <div className="mt-4">
                        {page === "overview" ? (
                            <OverviewPage
                                filter={filter}
                                metrics={metrics}
                                onOpenCatalog={() => setPage("reportCatalog")}
                                onDrillDown={(kind) => {
                                    setSelectedReport(null);
                                    // For demo we reuse report detail to simulate drill-down to list
                                    setPage("reportDetail");
                                    setSelectedReport("UC13.04");
                                }}
                            />
                        ) : page === "reportCatalog" ? (
                            <ReportCatalogPage filter={filter} onOpenReport={goReport} />
                        ) : page === "reportDetail" ? (
                            <ReportDetailPage
                                filter={filter}
                                selected={selectedReport}
                                onBack={() => {
                                    setPage("reportCatalog");
                                    setSelectedReport(null);
                                }}
                                onExport={(format, params) => {
                                    if (!selectedReport) return;
                                    createJob(selectedReport, format, params);
                                    setPage("exportHistory");
                                }}
                            />
                        ) : page === "exportHistory" ? (
                            <ExportHistoryPage jobs={jobs} onRetry={retryJob} />
                        ) : (
                            <SettingsPage
                                closedPeriods={Array.from(kpiClosedPeriods.current)}
                                onClosePeriod={(p) => kpiClosedPeriods.current.add(p)}
                                onOpenPeriod={(p) => kpiClosedPeriods.current.delete(p)}
                            />
                        )}
                    </div>

                    <div className="mt-6 text-xs text-slate-500">
                        * Đây là preview UI minh họa Module 13 (Dashboard & Reports). Trong triển khai thực tế, dữ liệu được lấy theo phạm vi đơn vị/vai trò và
                        có cơ chế chốt số liệu/đóng kỳ.
                    </div>
                </main>
            </div>

            {/* Mobile bottom nav */}
            <div className="md:hidden">
                <div className="fixed bottom-3 left-3 right-3 rounded-2xl border border-slate-200 bg-white p-2 shadow-lg">
                    <div className="grid grid-cols-4 gap-2">
                        {navItems.map((it) => {
                            const active = it.key === page || (page === "reportDetail" && it.key === "reportCatalog");
                            return (
                                <button
                                    key={it.key}
                                    onClick={() => {
                                        setPage(it.key);
                                        if (it.key !== "reportCatalog") setSelectedReport(null);
                                    }}
                                    className={`rounded-xl px-2 py-2 text-xs font-medium ${active ? "bg-slate-900 text-white" : "bg-slate-50 text-slate-800"}`}
                                >
                                    {it.key === "overview"
                                        ? "Tổng quan"
                                        : it.key === "reportCatalog"
                                          ? "Báo cáo"
                                          : it.key === "exportHistory"
                                            ? "Job"
                                            : "Config"}
                                </button>
                            );
                        })}
                    </div>
                </div>
            </div>
        </div>
    );
}

function OverviewPage({
    filter,
    metrics,
    onOpenCatalog,
    onDrillDown,
}: {
    filter: ScopeFilter;
    metrics: any;
    onOpenCatalog: () => void;
    onDrillDown: (kind: "PR" | "TENDER" | "CONTRACT" | "PAYMENT") => void;
}) {
    const cards = [
        {
            title: "PR (Đề xuất mua sắm)",
            total: metrics.pr.total,
            parts: [
                { k: "Nháp", v: metrics.pr.draft },
                { k: "Trình duyệt", v: metrics.pr.submitted },
                { k: "Đã duyệt", v: metrics.pr.approved },
                { k: "Trả lại", v: metrics.pr.returned },
            ],
            drill: () => onDrillDown("PR"),
        },
        {
            title: "Gói thầu",
            total: metrics.tender.total,
            parts: [
                { k: "Chuẩn bị", v: metrics.tender.preparing },
                { k: "Đang mời thầu", v: metrics.tender.running },
                { k: "Đang đánh giá", v: metrics.tender.evaluating },
                { k: "Đã chọn", v: metrics.tender.awarded },
            ],
            drill: () => onDrillDown("TENDER"),
        },
        {
            title: "Hợp đồng",
            total: metrics.contract.total,
            parts: [
                { k: "Chờ ký", v: metrics.contract.pendingSign },
                { k: "Hiệu lực", v: metrics.contract.active },
                { k: "Hoàn thành", v: metrics.contract.completed },
                { k: "Chậm tiến độ", v: metrics.contract.delayed },
            ],
            drill: () => onDrillDown("CONTRACT"),
        },
        {
            title: "Thanh toán",
            total: metrics.payment.total,
            parts: [
                { k: "Chờ xử lý", v: metrics.payment.pending },
                { k: "Đang xử lý", v: metrics.payment.processing },
                { k: "Đã thanh toán", v: metrics.payment.paid },
                { k: "Quá hạn", v: metrics.payment.overdue },
            ],
            drill: () => onDrillDown("PAYMENT"),
        },
    ];

    return (
        <PageShell
            title="Dashboard realtime tổng quan (UC13.06)"
            subtitle={`Phạm vi: ${filter.org} • Kỳ: ${filter.periodValue} • Lọc: ${filter.procurementType} / ${filter.assetType}`}
            actions={<Button onClick={onOpenCatalog}>Mở danh mục báo cáo</Button>}
        >
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                {cards.map((c) => (
                    <Card
                        key={c.title}
                        title={c.title}
                        right={
                            <Button variant="ghost" onClick={c.drill}>
                                Drill-down
                            </Button>
                        }
                    >
                        <div className="mb-3 flex items-end justify-between">
                            <div>
                                <div className="text-2xl font-semibold text-slate-900">{formatCompact(c.total)}</div>
                                <div className="text-xs text-slate-500">Tổng số hồ sơ trong phạm vi</div>
                            </div>
                            <Badge text="Realtime" tone="good" />
                        </div>

                        <div className="flex flex-col gap-2">
                            {c.parts.map((p: any) => (
                                <StatBar key={p.k} label={p.k} value={p.v} total={c.total} />
                            ))}
                        </div>
                    </Card>
                ))}
            </div>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                <Card title="Cảnh báo SLA (minh họa)">
                    <div className="flex flex-col gap-2 text-sm">
                        <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3">
                            <div>
                                <div className="font-medium text-slate-900">Gói thầu #GT-2025-018</div>
                                <div className="text-xs text-slate-600">Chậm bước “Đánh giá kỹ thuật” 2 ngày</div>
                            </div>
                            <Badge text="SLA" tone="warn" />
                        </div>
                        <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3">
                            <div>
                                <div className="font-medium text-slate-900">Hợp đồng #HD-2025-077</div>
                                <div className="text-xs text-slate-600">Nhắc nghiệm thu – còn 5 ngày</div>
                            </div>
                            <Badge text="Nhắc hạn" tone="neutral" />
                        </div>
                    </div>
                </Card>

                <Card title="Top đơn vị theo khối lượng (minh họa)">
                    <div className="flex flex-col gap-2 text-sm">
                        {["CN Hà Nội", "CN HCM", "Khối CNTT"].map((u, idx) => (
                            <div key={u} className="flex items-center justify-between rounded-xl border border-slate-200 p-3">
                                <div className="flex items-center gap-2">
                                    <span className="text-xs text-slate-500">#{idx + 1}</span>
                                    <span className="font-medium text-slate-900">{u}</span>
                                </div>
                                <span className="text-sm text-slate-700">{formatCompact(120 + idx * 35)} hồ sơ</span>
                            </div>
                        ))}
                    </div>
                </Card>

                <Card title="Truy cập nhanh (minh họa)">
                    <div className="grid grid-cols-1 gap-2">
                        <Button variant="ghost">Danh sách PR cần duyệt</Button>
                        <Button variant="ghost">Gói thầu sắp đến hạn</Button>
                        <Button variant="ghost">Thanh toán quá hạn</Button>
                    </div>
                </Card>
            </div>
        </PageShell>
    );
}

function ReportCatalogPage({ filter, onOpenReport }: { filter: ScopeFilter; onOpenReport: (c: ReportCode) => void }) {
    return (
        <PageShell title="Danh mục báo cáo/KPI" subtitle={`Chọn báo cáo để xem/đặt lệnh xuất • Kỳ: ${filter.periodValue} • Đơn vị: ${filter.org}`}>
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                {reportCatalog.map((r) => (
                    <Card key={r.code} title={`${r.code} – ${r.name}`} right={<Badge text={r.actor} tone="neutral" />}>
                        <div className="text-sm text-slate-700">{r.description}</div>
                        <div className="mt-3 flex items-center gap-2">
                            <Button onClick={() => onOpenReport(r.code)}>Mở báo cáo</Button>
                            <Button variant="ghost" onClick={() => onOpenReport(r.code)}>
                                Xuất nhanh
                            </Button>
                        </div>
                    </Card>
                ))}
            </div>

            <Card title="Gợi ý: Dashboard realtime tổng quan" right={<Badge text="UC13.06" tone="good" />}>
                <div className="text-sm text-slate-700">
                    Dashboard realtime tập trung vào trạng thái PR – gói thầu – hợp đồng – thanh toán; hỗ trợ lọc, drill-down và xuất snapshot.
                </div>
            </Card>
        </PageShell>
    );
}

function ReportDetailPage({
    filter,
    selected,
    onBack,
    onExport,
}: {
    filter: ScopeFilter;
    selected: ReportCode | null;
    onBack: () => void;
    onExport: (format: "PDF" | "EXCEL", params: Record<string, any>) => void;
}) {
    const meta = reportCatalog.find((r) => r.code === selected);
    const [format, setFormat] = useState<"PDF" | "EXCEL">("PDF");
    const params = useMemo(
        () => ({
            period: filter.period,
            periodValue: filter.periodValue,
            org: filter.org,
            procurementType: filter.procurementType,
            assetType: filter.assetType,
        }),
        [filter],
    );

    if (!selected || !meta) {
        return (
            <PageShell title="Chi tiết báo cáo" subtitle="Chưa chọn báo cáo">
                <Card title="Chọn báo cáo từ danh mục">
                    <Button onClick={onBack}>Quay lại danh mục</Button>
                </Card>
            </PageShell>
        );
    }

    return (
        <PageShell
            title={`${selected} – ${meta.name}`}
            subtitle="Xem trước & xuất báo cáo theo job (QUEUED → RUNNING → DONE/FAILED)"
            actions={
                <>
                    <Button variant="ghost" onClick={onBack}>
                        ← Danh mục
                    </Button>
                </>
            }
        >
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                <Card title="Tham số xuất báo cáo">
                    <div className="flex flex-col gap-3">
                        <Field label="Định dạng">
                            <Select value={format} onChange={(v) => setFormat(v as any)} options={["PDF", "EXCEL"]} />
                        </Field>

                        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                            <div className="text-xs font-semibold text-slate-700">Phạm vi</div>
                            <div className="mt-1 text-xs text-slate-600">{filter.org}</div>
                            <div className="mt-1 text-xs text-slate-600">Kỳ: {filter.periodValue}</div>
                            <div className="mt-1 text-xs text-slate-600">
                                Lọc: {filter.procurementType} / {filter.assetType}
                            </div>
                        </div>

                        <Button onClick={() => onExport(format, params)}>Tạo job xuất báo cáo</Button>
                    </div>
                </Card>

                <Card title="Tóm tắt (minh họa)">
                    <div className="space-y-2 text-sm text-slate-700">
                        <div className="flex items-center justify-between rounded-xl border border-slate-200 p-3">
                            <span>Chỉ số KPI/Số liệu</span>
                            <span className="font-semibold text-slate-900">{formatCompact(128)}</span>
                        </div>
                        <div className="flex items-center justify-between rounded-xl border border-slate-200 p-3">
                            <span>Tỷ lệ Returned/Rejected</span>
                            <span className="font-semibold text-slate-900">{(Math.random() * 10 + 5).toFixed(1)}%</span>
                        </div>
                        <div className="flex items-center justify-between rounded-xl border border-slate-200 p-3">
                            <span>SLA trung bình</span>
                            <span className="font-semibold text-slate-900">{(Math.random() * 3 + 2).toFixed(1)} ngày</span>
                        </div>
                    </div>
                    <div className="mt-3 text-xs text-slate-500">
                        * Thực tế: số liệu lấy theo snapshot theo kỳ (nếu đóng kỳ) hoặc realtime/near-realtime theo cấu hình.
                    </div>
                </Card>

                <Card title="Bảng dữ liệu (minh họa)">
                    <div className="overflow-hidden rounded-xl border border-slate-200">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-slate-50 text-xs text-slate-600">
                                <tr>
                                    <th className="px-3 py-2">Mã</th>
                                    <th className="px-3 py-2">Đơn vị</th>
                                    <th className="px-3 py-2">Giá trị</th>
                                    <th className="px-3 py-2">Trạng thái</th>
                                </tr>
                            </thead>
                            <tbody>
                                {[0, 1, 2, 3, 4].map((i) => (
                                    <tr key={i} className="border-t">
                                        <td className="px-3 py-2">
                                            R-{selected.replace("UC", "")}-{100 + i}
                                        </td>
                                        <td className="px-3 py-2">{filter.org}</td>
                                        <td className="px-3 py-2">{formatCompact(50_000_000 + i * 7_500_000)}</td>
                                        <td className="px-3 py-2">
                                            <Badge text={i % 3 === 0 ? "OK" : i % 3 === 1 ? "Cảnh báo" : "Theo dõi"} tone={i % 3 === 1 ? "warn" : "neutral"} />
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </Card>
            </div>

            <Card title="Lưu ý phân quyền & bảo mật">
                <ul className="list-disc pl-5 text-sm text-slate-700">
                    <li>Ẩn dữ liệu nhạy cảm theo vai trò; giới hạn phạm vi theo org scope.</li>
                    <li>Ghi log truy cập/xuất báo cáo; có thể lưu bản xuất vào DMS nếu cấu hình.</li>
                    <li>Với KPI có đóng kỳ: ưu tiên xem snapshot để tránh lệch số liệu hậu kiểm.</li>
                </ul>
            </Card>
        </PageShell>
    );
}

function ExportHistoryPage({ jobs, onRetry }: { jobs: ExportJob[]; onRetry: (id: string) => void }) {
    return (
        <PageShell title="Lịch sử xuất báo cáo" subtitle="Theo dõi trạng thái job và thao tác Retry khi lỗi">
            <Card title="Danh sách job">
                <div className="overflow-hidden rounded-xl border border-slate-200">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-50 text-xs text-slate-600">
                            <tr>
                                <th className="px-3 py-2">Thời điểm</th>
                                <th className="px-3 py-2">Báo cáo</th>
                                <th className="px-3 py-2">Định dạng</th>
                                <th className="px-3 py-2">Trạng thái</th>
                                <th className="px-3 py-2">Thao tác</th>
                            </tr>
                        </thead>
                        <tbody>
                            {jobs.map((j) => (
                                <tr key={j.id} className="border-t">
                                    <td className="px-3 py-2 text-xs text-slate-600">{j.createdAt}</td>
                                    <td className="px-3 py-2">
                                        <div className="font-medium text-slate-900">{j.reportCode}</div>
                                        <div className="text-xs text-slate-600 line-clamp-1">{j.reportName}</div>
                                        <div className="mt-1 text-xs text-slate-500 line-clamp-1">
                                            {j.params?.org} • {j.params?.periodValue}
                                        </div>
                                    </td>
                                    <td className="px-3 py-2 text-sm text-slate-700">{j.format}</td>
                                    <td className="px-3 py-2">
                                        <Badge text={j.status} tone={toneByStatus(j.status)} />
                                        {j.error ? <div className="mt-1 text-xs text-rose-700">{j.error}</div> : null}
                                    </td>
                                    <td className="px-3 py-2">
                                        <div className="flex items-center gap-2">
                                            <Button variant="ghost" disabled={j.status !== "DONE"}>
                                                Tải về
                                            </Button>
                                            {j.status === "FAILED" ? (
                                                <Button onClick={() => onRetry(j.id)}>Retry</Button>
                                            ) : (
                                                <Button variant="ghost" disabled>
                                                    Retry
                                                </Button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </Card>

            <Card title="Trạng thái job (tham chiếu)" right={<Badge text="QUEUED/RUNNING/DONE/FAILED" tone="neutral" />}>
                <div className="grid grid-cols-1 gap-2 text-sm text-slate-700 md:grid-cols-2">
                    <div className="rounded-xl border border-slate-200 p-3">
                        <div className="font-semibold">QUEUED</div>
                        <div className="text-xs text-slate-600">Job đang chờ xử lý</div>
                    </div>
                    <div className="rounded-xl border border-slate-200 p-3">
                        <div className="font-semibold">RUNNING</div>
                        <div className="text-xs text-slate-600">Đang render/thu thập dữ liệu</div>
                    </div>
                    <div className="rounded-xl border border-slate-200 p-3">
                        <div className="font-semibold">DONE</div>
                        <div className="text-xs text-slate-600">Hoàn tất – có thể tải về / lưu DMS</div>
                    </div>
                    <div className="rounded-xl border border-slate-200 p-3">
                        <div className="font-semibold">FAILED</div>
                        <div className="text-xs text-slate-600">Lỗi – có thể Retry theo chính sách</div>
                    </div>
                </div>
            </Card>
        </PageShell>
    );
}

function SettingsPage({
    closedPeriods,
    onClosePeriod,
    onOpenPeriod,
}: {
    closedPeriods: string[];
    onClosePeriod: (p: string) => void;
    onOpenPeriod: (p: string) => void;
}) {
    const [cacheTtl, setCacheTtl] = useState("60s");
    const [refresh, setRefresh] = useState("30s");
    const [period, setPeriod] = useState("Q4/2025");

    return (
        <PageShell title="Cấu hình & Đóng kỳ KPI" subtitle="Minh họa phần config phục vụ dashboard/reporting">
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                <Card title="Cấu hình cache dashboard">
                    <div className="grid grid-cols-2 gap-3">
                        <Field label="TTL cache">
                            <Select value={cacheTtl} onChange={setCacheTtl} options={["30s", "60s", "120s", "300s"]} />
                        </Field>
                        <Field label="Chu kỳ refresh UI">
                            <Select value={refresh} onChange={setRefresh} options={["10s", "30s", "60s"]} />
                        </Field>
                    </div>
                    <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600">
                        Khuyến nghị: cache + read replica cho báo cáo nặng; giới hạn truy vấn theo kỳ để tránh tải lớn.
                    </div>
                </Card>

                <Card title="Đóng kỳ KPI">
                    <div className="flex items-end gap-3">
                        <Field label="Kỳ">
                            <Select value={period} onChange={setPeriod} options={["Q4/2025", "Q3/2025", "2025"]} />
                        </Field>
                        <Button
                            onClick={() => {
                                onClosePeriod(period);
                            }}
                        >
                            Đóng kỳ
                        </Button>
                    </div>

                    <div className="mt-3 overflow-hidden rounded-xl border border-slate-200">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-slate-50 text-xs text-slate-600">
                                <tr>
                                    <th className="px-3 py-2">Kỳ đã đóng</th>
                                    <th className="px-3 py-2">Trạng thái</th>
                                    <th className="px-3 py-2">Thao tác</th>
                                </tr>
                            </thead>
                            <tbody>
                                {closedPeriods.length === 0 ? (
                                    <tr className="border-t">
                                        <td className="px-3 py-3 text-sm text-slate-600" colSpan={3}>
                                            Chưa có kỳ nào được đóng
                                        </td>
                                    </tr>
                                ) : (
                                    closedPeriods.map((p) => (
                                        <tr key={p} className="border-t">
                                            <td className="px-3 py-2 font-medium text-slate-900">{p}</td>
                                            <td className="px-3 py-2">
                                                <Badge text="CLOSED" tone="neutral" />
                                            </td>
                                            <td className="px-3 py-2">
                                                <Button variant="ghost" onClick={() => onOpenPeriod(p)}>
                                                    Mở kỳ
                                                </Button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    <div className="mt-3 text-xs text-slate-600">
                        Khi kỳ đã đóng, báo cáo KPI ưu tiên dùng snapshot để đảm bảo số liệu ổn định khi hậu kiểm.
                    </div>
                </Card>
            </div>

            <Card title="Quyền & log">
                <div className="text-sm text-slate-700">
                    Cần phân quyền theo vai trò + phạm vi đơn vị; mọi thao tác xem/xuất báo cáo ghi log truy cập để phục vụ kiểm toán.
                </div>
            </Card>
        </PageShell>
    );
}

function toneByStatus(s: ReportJobStatus) {
    if (s === "DONE") return "good" as const;
    if (s === "FAILED") return "bad" as const;
    if (s === "RUNNING") return "warn" as const;
    return "neutral" as const;
}
