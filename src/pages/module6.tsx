import React, { useMemo, useState } from "react";

/**
 * DTMSHH – Module 06 UI Prototype
 * - Internal Portal: quản lý phiên chấm, chấm điểm, làm rõ, tổng hợp, khóa, xuất báo cáo
 * - Vendor Portal: nhận yêu cầu làm rõ và upload phản hồi
 *
 * Ghi chú: Đây là prototype UI (mock data + state nội bộ) để preview nhanh.
 */

// -------------------- UI primitives (no external deps) --------------------

const cn = (...xs) => xs.filter(Boolean).join(" ");

function Card({ className, children }) {
    return <div className={cn("rounded-2xl border border-slate-200 bg-white shadow-sm", className)}>{children}</div>;
}

function CardHeader({ title, subtitle, right }) {
    return (
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 p-4">
            <div>
                <div className="text-base font-semibold text-slate-900">{title}</div>
                {subtitle ? <div className="mt-1 text-sm text-slate-500">{subtitle}</div> : null}
            </div>
            {right ? <div className="shrink-0">{right}</div> : null}
        </div>
    );
}

function CardBody({ className, children }) {
    return <div className={cn("p-4", className)}>{children}</div>;
}

function Button({ variant = "primary", size = "md", className, disabled, onClick, children, title }) {
    const base =
        "inline-flex items-center justify-center rounded-xl font-medium transition focus:outline-none focus:ring-2 focus:ring-slate-300 disabled:opacity-50 disabled:cursor-not-allowed";
    const sizes = {
        sm: "h-8 px-3 text-xs",
        md: "h-9 px-3.5 text-sm",
        lg: "h-10 px-4 text-sm",
    };
    const variants = {
        primary: "bg-slate-900 text-white hover:bg-slate-800",
        ghost: "bg-transparent text-slate-700 hover:bg-slate-100",
        outline: "bg-white text-slate-800 border border-slate-200 hover:bg-slate-50",
        danger: "bg-rose-600 text-white hover:bg-rose-500",
    };
    return (
        <button title={title} disabled={disabled} onClick={onClick} className={cn(base, sizes[size], variants[variant], className)}>
            {children}
        </button>
    );
}

function Badge({ tone = "slate", children }) {
    const tones = {
        slate: "bg-slate-100 text-slate-700",
        blue: "bg-blue-50 text-blue-700",
        amber: "bg-amber-50 text-amber-700",
        green: "bg-emerald-50 text-emerald-700",
        rose: "bg-rose-50 text-rose-700",
        purple: "bg-purple-50 text-purple-700",
    };
    return <span className={cn("inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold", tones[tone] || tones.slate)}>{children}</span>;
}

function Input({ value, onChange, placeholder, className, type = "text" }) {
    return (
        <input
            type={type}
            value={value}
            onChange={(e) => onChange?.(e.target.value)}
            placeholder={placeholder}
            className={cn(
                "h-9 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-slate-200",
                className,
            )}
        />
    );
}

function Textarea({ value, onChange, placeholder, className, rows = 4 }) {
    return (
        <textarea
            rows={rows}
            value={value}
            onChange={(e) => onChange?.(e.target.value)}
            placeholder={placeholder}
            className={cn(
                "w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-slate-200",
                className,
            )}
        />
    );
}

function Select({ value, onChange, options, className }) {
    return (
        <select
            value={value}
            onChange={(e) => onChange?.(e.target.value)}
            className={cn(
                "h-9 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-slate-200",
                className,
            )}
        >
            {options.map((o) => (
                <option key={o.value} value={o.value}>
                    {o.label}
                </option>
            ))}
        </select>
    );
}

function Modal({ open, title, children, onClose, footer }) {
    if (!open) return null;
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4">
            <div className="w-full max-w-2xl rounded-2xl bg-white shadow-xl">
                <div className="flex items-center justify-between border-b border-slate-100 p-4">
                    <div className="text-base font-semibold text-slate-900">{title}</div>
                    <Button variant="ghost" onClick={onClose}>
                        Đóng
                    </Button>
                </div>
                <div className="p-4">{children}</div>
                {footer ? <div className="border-t border-slate-100 p-4">{footer}</div> : null}
            </div>
        </div>
    );
}

// -------------------- Domain mock --------------------

const STATUS = {
    NOT_STARTED: "NOT_STARTED",
    IN_PROGRESS: "IN_PROGRESS",
    CLARIFYING: "CLARIFYING",
    CONSOLIDATED: "CONSOLIDATED",
    LOCKED: "LOCKED",
};

const statusTone = {
    NOT_STARTED: "slate",
    IN_PROGRESS: "blue",
    CLARIFYING: "amber",
    CONSOLIDATED: "purple",
    LOCKED: "green",
};

const statusLabel = {
    NOT_STARTED: "Chưa chấm",
    IN_PROGRESS: "Đang chấm",
    CLARIFYING: "Đang làm rõ",
    CONSOLIDATED: "Đã tổng hợp",
    LOCKED: "Đã khóa",
};

const mockCriteria = [
    { id: "C1", name: "Năng lực tài chính", mode: "score", max: 20 },
    { id: "C2", name: "Kinh nghiệm tương tự", mode: "score", max: 30 },
    { id: "C3", name: "Nhân sự chủ chốt", mode: "passfail", max: 0 },
    { id: "C4", name: "Giải pháp kỹ thuật", mode: "score", max: 50 },
];

const mockVendors = [
    { id: "V01", name: "Công ty A" },
    { id: "V02", name: "Công ty B" },
    { id: "V03", name: "Công ty C" },
];

const mockMembers = [
    { id: "U01", name: "Nguyễn Văn An", role: "Scorer" },
    { id: "U02", name: "Trần Thị Bình", role: "Scorer" },
    { id: "U03", name: "Lê Văn Cường", role: "Chair" },
];

const makeEmptyScore = () => {
    const s = {};
    for (const c of mockCriteria) {
        if (c.mode === "score") s[c.id] = 0;
        else s[c.id] = "PASS";
    }
    return s;
};

function sumScore(scoreJson) {
    let total = 0;
    for (const c of mockCriteria) {
        if (c.mode === "score") total += Number(scoreJson?.[c.id] || 0);
    }
    return total;
}

// -------------------- App --------------------

export default function App() {
    const [portal, setPortal] = useState("INTERNAL"); // INTERNAL | VENDOR

    // One package demo
    const [pkg] = useState({
        id: "PKG-2025-0006",
        code: "Gói thầu #0006",
        name: "Mua sắm thiết bị CNTT – Khối Hội sở",
        criteriaLocked: true,
        openedAt: "2025-12-20 10:30",
    });

    const [session, setSession] = useState({
        id: "ES-06-01",
        packageId: pkg.id,
        status: STATUS.NOT_STARTED,
        startedAt: null,
        lockedAt: null,
        members: mockMembers,
    });

    // Score sheets per (vendor, scorer)
    const [scoreSheets, setScoreSheets] = useState(() => {
        const m = [];
        for (const v of mockVendors) {
            for (const u of mockMembers.filter((x) => x.role !== "Chair")) {
                m.push({
                    id: `${v.id}-${u.id}`,
                    sessionId: session.id,
                    vendorId: v.id,
                    scorerId: u.id,
                    scoreJson: makeEmptyScore(),
                    comment: "",
                    updatedAt: null,
                });
            }
        }
        return m;
    });

    const [clarRequests, setClarRequests] = useState([
        {
            id: "CR-001",
            sessionId: session.id,
            vendorId: "V02",
            requestText: "Vui lòng làm rõ minh chứng hợp đồng tương tự và chứng chỉ nhân sự chủ chốt.",
            deadline: "2025-12-30 17:00",
            status: "SENT", // DRAFT | SENT | RESPONDED | OVERDUE
            createdBy: "U03",
            createdAt: "2025-12-26 09:10",
        },
    ]);

    const [clarResponses, setClarResponses] = useState([
        {
            id: "RESP-001",
            requestId: "CR-001",
            vendorId: "V02",
            receivedAt: null,
            documents: [],
            note: "",
        },
    ]);

    const [reportTemplate, setReportTemplate] = useState("REPORT_TECH_V1");
    const [reportVersion, setReportVersion] = useState(1);
    const [reportApproved, setReportApproved] = useState(false);

    const [nav, setNav] = useState("SESSIONS");

    // scoring workspace state
    const [activeVendorId, setActiveVendorId] = useState(mockVendors[0].id);
    const [activeScorerId, setActiveScorerId] = useState(mockMembers.find((m) => m.role !== "Chair").id);

    // modals
    const [openAssign, setOpenAssign] = useState(false);
    const [openClar, setOpenClar] = useState(false);

    // clarification form
    const [clarVendor, setClarVendor] = useState("V01");
    const [clarText, setClarText] = useState("");
    const [clarDeadline, setClarDeadline] = useState("2025-12-31 17:00");

    const activeSheet = useMemo(() => {
        return scoreSheets.find((s) => s.vendorId === activeVendorId && s.scorerId === activeScorerId);
    }, [scoreSheets, activeVendorId, activeScorerId]);

    const consolidatedRanking = useMemo(() => {
        // naive: average all scorers totals per vendor
        const scorers = mockMembers.filter((x) => x.role !== "Chair");
        return mockVendors
            .map((v) => {
                const totals = scorers.map((u) => {
                    const ss = scoreSheets.find((s) => s.vendorId === v.id && s.scorerId === u.id);
                    return sumScore(ss?.scoreJson);
                });
                const avg = totals.reduce((a, b) => a + b, 0) / totals.length;
                const anyFail = scoreSheets
                    .filter((s) => s.vendorId === v.id)
                    .some((s) => {
                        // if any passfail criterion set FAIL
                        return mockCriteria.filter((c) => c.mode === "passfail").some((c) => s.scoreJson?.[c.id] === "FAIL");
                    });
                return {
                    vendorId: v.id,
                    vendorName: v.name,
                    avgScore: Number(avg.toFixed(2)),
                    qualified: !anyFail,
                };
            })
            .sort((a, b) => b.qualified - a.qualified || b.avgScore - a.avgScore);
    }, [scoreSheets]);

    // -------------------- Actions --------------------

    const canStart = session.status === STATUS.NOT_STARTED;
    const canScore = session.status === STATUS.IN_PROGRESS || session.status === STATUS.CLARIFYING;
    const canConsolidate = session.status === STATUS.IN_PROGRESS && clarRequests.every((r) => r.status !== "SENT");
    const canLock = session.status === STATUS.CONSOLIDATED;

    function startSession() {
        setSession((s) => ({
            ...s,
            status: STATUS.IN_PROGRESS,
            startedAt: new Date().toISOString(),
        }));
    }

    function requestClarification() {
        // switch status to CLARIFYING
        setSession((s) => ({ ...s, status: STATUS.CLARIFYING }));
    }

    function receiveClarification(requestId) {
        // mark responded
        setClarRequests((xs) => xs.map((x) => (x.id === requestId ? { ...x, status: "RESPONDED" } : x)));
        setClarResponses((xs) => xs.map((x) => (x.requestId === requestId ? { ...x, receivedAt: new Date().toISOString() } : x)));
        // return to IN_PROGRESS
        setSession((s) => ({ ...s, status: STATUS.IN_PROGRESS }));
    }

    function consolidate() {
        setSession((s) => ({ ...s, status: STATUS.CONSOLIDATED }));
    }

    function lockResult() {
        setSession((s) => ({
            ...s,
            status: STATUS.LOCKED,
            lockedAt: new Date().toISOString(),
        }));
    }

    function updateCriterion(criterionId, value) {
        if (!activeSheet) return;
        setScoreSheets((xs) =>
            xs.map((s) => {
                if (s.id !== activeSheet.id) return s;
                return {
                    ...s,
                    scoreJson: { ...s.scoreJson, [criterionId]: value },
                    updatedAt: new Date().toISOString(),
                };
            }),
        );
    }

    function updateComment(v) {
        if (!activeSheet) return;
        setScoreSheets((xs) => xs.map((s) => (s.id === activeSheet.id ? { ...s, comment: v } : s)));
    }

    function createClarification() {
        const newId = `CR-${String(clarRequests.length + 1).padStart(3, "0")}`;
        setClarRequests((xs) => [
            ...xs,
            {
                id: newId,
                sessionId: session.id,
                vendorId: clarVendor,
                requestText: clarText.trim(),
                deadline: clarDeadline,
                status: "SENT",
                createdBy: "U03",
                createdAt: new Date().toISOString(),
            },
        ]);
        setClarResponses((xs) => [
            ...xs,
            {
                id: `RESP-${String(xs.length + 1).padStart(3, "0")}`,
                requestId: newId,
                vendorId: clarVendor,
                receivedAt: null,
                documents: [],
                note: "",
            },
        ]);
        setClarText("");
        setOpenClar(false);
        requestClarification();
        setNav("CLARIFICATIONS");
    }

    function vendorUpload(requestId, files, note) {
        setClarResponses((xs) =>
            xs.map((x) =>
                x.requestId === requestId
                    ? {
                          ...x,
                          documents: files.map((f) => ({ name: f.name, size: f.size })),
                          note,
                          receivedAt: new Date().toISOString(),
                      }
                    : x,
            ),
        );
        setClarRequests((xs) => xs.map((x) => (x.id === requestId ? { ...x, status: "RESPONDED" } : x)));
    }

    function exportReport() {
        // simulate report generation
        setReportVersion((v) => v + 1);
    }

    function submitToVOffice() {
        // simulate approval
        setReportApproved(false);
        // in real: create dossier, send VOffice, wait callback
    }

    function markApproved() {
        setReportApproved(true);
    }

    // -------------------- Layout --------------------

    const sidebarItems =
        portal === "INTERNAL"
            ? [
                  { id: "SESSIONS", label: "Phiên chấm" },
                  { id: "SCORING", label: "Chấm điểm" },
                  { id: "CLARIFICATIONS", label: "Làm rõ" },
                  { id: "REPORT", label: "Báo cáo" },
              ]
            : [{ id: "VENDOR_CLAR", label: "Yêu cầu làm rõ" }];

    return (
        <div className="min-h-screen bg-slate-50">
            <Topbar portal={portal} setPortal={setPortal} pkg={pkg} />

            <div className="mx-auto grid max-w-7xl grid-cols-12 gap-4 p-4">
                <aside className="col-span-12 md:col-span-3 lg:col-span-2">
                    <Card>
                        <CardHeader
                            title={portal === "INTERNAL" ? "Internal Portal" : "Vendor Portal"}
                            subtitle={portal === "INTERNAL" ? "Module 06" : "Clarification"}
                        />
                        <CardBody className="space-y-1">
                            {sidebarItems.map((it) => (
                                <button
                                    key={it.id}
                                    onClick={() => setNav(it.id)}
                                    className={cn(
                                        "w-full rounded-xl px-3 py-2 text-left text-sm",
                                        nav === it.id ? "bg-slate-900 text-white" : "text-slate-700 hover:bg-slate-100",
                                    )}
                                >
                                    {it.label}
                                </button>
                            ))}
                        </CardBody>
                    </Card>

                    {portal === "INTERNAL" ? (
                        <Card className="mt-4">
                            <CardHeader title="Trạng thái phiên" subtitle="Theo dõi tiến độ chấm" />
                            <CardBody>
                                <div className="flex items-center justify-between">
                                    <div className="text-sm text-slate-600">Status</div>
                                    <Badge tone={statusTone[session.status]}>{statusLabel[session.status]}</Badge>
                                </div>
                                <div className="mt-3 space-y-2 text-xs text-slate-500">
                                    <div className="flex justify-between">
                                        <span>Started</span>
                                        <span className="text-slate-700">{session.startedAt ? "Yes" : "No"}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span>Locked</span>
                                        <span className="text-slate-700">{session.lockedAt ? "Yes" : "No"}</span>
                                    </div>
                                </div>
                            </CardBody>
                        </Card>
                    ) : null}
                </aside>

                <main className="col-span-12 md:col-span-9 lg:col-span-10">
                    {portal === "INTERNAL" ? (
                        <InternalViews
                            nav={nav}
                            setNav={setNav}
                            pkg={pkg}
                            session={session}
                            setSession={setSession}
                            scoreSheets={scoreSheets}
                            setScoreSheets={setScoreSheets}
                            activeVendorId={activeVendorId}
                            setActiveVendorId={setActiveVendorId}
                            activeScorerId={activeScorerId}
                            setActiveScorerId={setActiveScorerId}
                            activeSheet={activeSheet}
                            updateCriterion={updateCriterion}
                            updateComment={updateComment}
                            members={mockMembers}
                            vendors={mockVendors}
                            criteria={mockCriteria}
                            consolidatedRanking={consolidatedRanking}
                            clarRequests={clarRequests}
                            clarResponses={clarResponses}
                            setClarRequests={setClarRequests}
                            receiveClarification={receiveClarification}
                            canStart={canStart}
                            canScore={canScore}
                            canConsolidate={canConsolidate}
                            canLock={canLock}
                            startSession={startSession}
                            consolidate={consolidate}
                            lockResult={lockResult}
                            setOpenAssign={setOpenAssign}
                            setOpenClar={setOpenClar}
                            reportTemplate={reportTemplate}
                            setReportTemplate={setReportTemplate}
                            reportVersion={reportVersion}
                            reportApproved={reportApproved}
                            exportReport={exportReport}
                            submitToVOffice={submitToVOffice}
                            markApproved={markApproved}
                        />
                    ) : (
                        <VendorViews
                            nav={nav}
                            pkg={pkg}
                            vendors={mockVendors}
                            clarRequests={clarRequests}
                            clarResponses={clarResponses}
                            vendorUpload={vendorUpload}
                        />
                    )}
                </main>
            </div>

            {/* Modals */}
            <Modal
                open={openAssign}
                title="Phân công tổ chấm (mock)"
                onClose={() => setOpenAssign(false)}
                footer={
                    <div className="flex justify-end gap-2">
                        <Button variant="outline" onClick={() => setOpenAssign(false)}>
                            Hủy
                        </Button>
                        <Button onClick={() => setOpenAssign(false)}>Lưu</Button>
                    </div>
                }
            >
                <div className="text-sm text-slate-700">
                    Prototype chỉ hiển thị UI. Trong hệ thống thật, phân công sẽ cấp quyền xem HSDT theo gói và tách vai trò (Chair/Scorer).
                </div>
                <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
                    {mockMembers.map((m) => (
                        <div key={m.id} className="rounded-xl border border-slate-200 p-3">
                            <div className="text-sm font-semibold text-slate-900">{m.name}</div>
                            <div className="mt-1 text-xs text-slate-500">Role: {m.role}</div>
                        </div>
                    ))}
                </div>
            </Modal>

            <Modal
                open={openClar}
                title="Tạo yêu cầu làm rõ"
                onClose={() => setOpenClar(false)}
                footer={
                    <div className="flex flex-col gap-2 md:flex-row md:justify-end">
                        <Button variant="outline" onClick={() => setOpenClar(false)}>
                            Hủy
                        </Button>
                        <Button onClick={createClarification} disabled={!clarText.trim() || session.status === STATUS.LOCKED}>
                            Gửi yêu cầu
                        </Button>
                    </div>
                }
            >
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                    <div>
                        <div className="mb-1 text-xs font-semibold text-slate-600">Nhà thầu</div>
                        <Select value={clarVendor} onChange={setClarVendor} options={mockVendors.map((v) => ({ value: v.id, label: v.name }))} />
                    </div>
                    <div>
                        <div className="mb-1 text-xs font-semibold text-slate-600">Deadline</div>
                        <Input value={clarDeadline} onChange={setClarDeadline} />
                    </div>
                </div>
                <div className="mt-3">
                    <div className="mb-1 text-xs font-semibold text-slate-600">Nội dung</div>
                    <Textarea value={clarText} onChange={setClarText} placeholder="Nhập câu hỏi/làm rõ cần NCC phản hồi…" rows={5} />
                </div>
            </Modal>
        </div>
    );
}

function Topbar({ portal, setPortal, pkg }) {
    return (
        <div className="sticky top-0 z-40 border-b border-slate-200 bg-white/80 backdrop-blur">
            <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3">
                <div className="min-w-0">
                    <div className="text-sm font-semibold text-slate-900">DTMSHH • Module 06</div>
                    <div className="truncate text-xs text-slate-500">
                        {pkg.code} — {pkg.name}
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <div className="hidden md:block text-xs text-slate-500">Portal:</div>
                    <div className="flex rounded-xl border border-slate-200 bg-white p-1">
                        <button
                            onClick={() => setPortal("INTERNAL")}
                            className={cn(
                                "rounded-lg px-3 py-1.5 text-xs font-semibold",
                                portal === "INTERNAL" ? "bg-slate-900 text-white" : "text-slate-700 hover:bg-slate-100",
                            )}
                        >
                            Internal
                        </button>
                        <button
                            onClick={() => setPortal("VENDOR")}
                            className={cn(
                                "rounded-lg px-3 py-1.5 text-xs font-semibold",
                                portal === "VENDOR" ? "bg-slate-900 text-white" : "text-slate-700 hover:bg-slate-100",
                            )}
                        >
                            Vendor
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

function InternalViews(props) {
    const {
        nav,
        setNav,
        pkg,
        session,
        scoreSheets,
        activeVendorId,
        setActiveVendorId,
        activeScorerId,
        setActiveScorerId,
        activeSheet,
        updateCriterion,
        updateComment,
        members,
        vendors,
        criteria,
        consolidatedRanking,
        clarRequests,
        clarResponses,
        receiveClarification,
        canStart,
        canScore,
        canConsolidate,
        canLock,
        startSession,
        consolidate,
        lockResult,
        setOpenAssign,
        setOpenClar,
        reportTemplate,
        setReportTemplate,
        reportVersion,
        reportApproved,
        exportReport,
        submitToVOffice,
        markApproved,
    } = props;

    if (nav === "SESSIONS") {
        return (
            <div className="space-y-4">
                <Card>
                    <CardHeader
                        title="Phiên chấm thầu"
                        subtitle="Khởi tạo, phân công, theo dõi trạng thái"
                        right={
                            <div className="flex gap-2">
                                <Button variant="outline" onClick={() => setOpenAssign(true)}>
                                    Phân công tổ chấm
                                </Button>
                                <Button disabled={!canStart} onClick={startSession}>
                                    Bắt đầu chấm
                                </Button>
                            </div>
                        }
                    />
                    <CardBody>
                        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                            <Info label="Package" value={pkg.id} />
                            <Info label="Tiêu chí đánh giá" value={pkg.criteriaLocked ? "Đã khóa" : "Chưa khóa"} />
                            <Info label="Session" value={session.id} />
                        </div>

                        <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50 p-3">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="text-sm font-semibold text-slate-900">Các hành động nhanh</div>
                                <div className="flex flex-wrap gap-2">
                                    <Button variant="outline" disabled={!canScore} onClick={() => setNav("SCORING")}>
                                        Vào màn Chấm điểm
                                    </Button>
                                    <Button variant="outline" disabled={session.status === STATUS.LOCKED} onClick={() => setOpenClar(true)}>
                                        Tạo yêu cầu làm rõ
                                    </Button>
                                    <Button
                                        variant="outline"
                                        disabled={!canConsolidate}
                                        onClick={consolidate}
                                        title={!canConsolidate ? "Chỉ tổng hợp khi đang chấm và không còn yêu cầu làm rõ đang chờ" : ""}
                                    >
                                        Tổng hợp kết quả
                                    </Button>
                                    <Button variant="outline" disabled={!canLock} onClick={lockResult}>
                                        Khóa kết quả
                                    </Button>
                                    <Button variant="outline" onClick={() => setNav("REPORT")}>
                                        Báo cáo
                                    </Button>
                                </div>
                            </div>
                        </div>

                        <div className="mt-4">
                            <div className="text-sm font-semibold text-slate-900">Danh sách tổ chấm</div>
                            <div className="mt-2 grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
                                {members.map((m) => (
                                    <div key={m.id} className="rounded-2xl border border-slate-200 bg-white p-3">
                                        <div className="text-sm font-semibold text-slate-900">{m.name}</div>
                                        <div className="mt-1 text-xs text-slate-500">Role: {m.role}</div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </CardBody>
                </Card>

                <Card>
                    <CardHeader
                        title="Xếp hạng kỹ thuật (mock)"
                        subtitle="Tổng hợp theo điểm trung bình giữa các thành viên"
                        right={<Badge tone={statusTone[session.status]}>{statusLabel[session.status]}</Badge>}
                    />
                    <CardBody>
                        <Table
                            columns={[
                                { key: "rank", label: "#", className: "w-12" },
                                { key: "vendor", label: "Nhà thầu" },
                                { key: "qualified", label: "Đạt" },
                                { key: "score", label: "Điểm TB", className: "w-24" },
                            ]}
                            rows={consolidatedRanking.map((r, idx) => ({
                                id: r.vendorId,
                                rank: idx + 1,
                                vendor: r.vendorName,
                                qualified: r.qualified ? <Badge tone="green">Đạt</Badge> : <Badge tone="rose">Không đạt</Badge>,
                                score: r.avgScore,
                            }))}
                        />
                        <div className="mt-3 text-xs text-slate-500">* Prototype: trong hệ thống thật, quy tắc xếp hạng sẽ theo HSMT/HSYC và cấu hình.</div>
                    </CardBody>
                </Card>
            </div>
        );
    }

    if (nav === "SCORING") {
        return (
            <div className="grid grid-cols-12 gap-4">
                <Card className="col-span-12 lg:col-span-4">
                    <CardHeader
                        title="Chọn nhà thầu & người chấm"
                        subtitle="Bảng điểm được lưu theo từng người chấm"
                        right={
                            <Button variant="outline" onClick={() => setNav("SESSIONS")}>
                                Quay lại
                            </Button>
                        }
                    />
                    <CardBody className="space-y-4">
                        <div>
                            <div className="mb-1 text-xs font-semibold text-slate-600">Nhà thầu</div>
                            <Select value={activeVendorId} onChange={setActiveVendorId} options={vendors.map((v) => ({ value: v.id, label: v.name }))} />
                        </div>
                        <div>
                            <div className="mb-1 text-xs font-semibold text-slate-600">Người chấm</div>
                            <Select
                                value={activeScorerId}
                                onChange={setActiveScorerId}
                                options={members.filter((m) => m.role !== "Chair").map((m) => ({ value: m.id, label: m.name }))}
                            />
                        </div>

                        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
                            <div className="text-xs font-semibold text-slate-600">Tổng điểm</div>
                            <div className="mt-1 text-2xl font-bold text-slate-900">{sumScore(activeSheet?.scoreJson)}</div>
                            <div className="mt-2 text-xs text-slate-500">* Không bao gồm tiêu chí đạt/không đạt.</div>
                        </div>

                        <div className="flex flex-wrap gap-2">
                            <Button variant="outline" disabled={session.status === STATUS.LOCKED} onClick={() => setOpenClar(true)}>
                                Đánh dấu cần làm rõ
                            </Button>
                            <Button variant="outline" disabled={session.status !== STATUS.IN_PROGRESS} onClick={() => setNav("CLARIFICATIONS")}>
                                Danh sách làm rõ
                            </Button>
                            <Button
                                disabled={session.status === STATUS.LOCKED}
                                onClick={() => {
                                    // pretend submit
                                }}
                            >
                                Lưu
                            </Button>
                        </div>
                    </CardBody>
                </Card>

                <Card className="col-span-12 lg:col-span-8">
                    <CardHeader
                        title="Workspace chấm NLKN/Kỹ thuật"
                        subtitle="Hiển thị tiêu chí + minh chứng (mock) • Nhập điểm/nhận xét"
                        right={<Badge tone={statusTone[session.status]}>{statusLabel[session.status]}</Badge>}
                    />
                    <CardBody>
                        {session.status === STATUS.NOT_STARTED ? (
                            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
                                Phiên chấm chưa bắt đầu. Vui lòng quay lại tab “Phiên chấm” để bấm “Bắt đầu chấm”.
                            </div>
                        ) : null}

                        {session.status === STATUS.LOCKED ? (
                            <div className="mb-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
                                Kết quả đã khóa. Chỉ được xem, không được chỉnh sửa.
                            </div>
                        ) : null}

                        <div className="space-y-4">
                            {criteria.map((c) => (
                                <div key={c.id} className="rounded-2xl border border-slate-200 p-3">
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <div>
                                            <div className="text-sm font-semibold text-slate-900">
                                                {c.id}. {c.name}
                                            </div>
                                            <div className="mt-1 text-xs text-slate-500">Minh chứng: file/hyperlink theo HSDT (prototype)</div>
                                        </div>

                                        {c.mode === "score" ? (
                                            <div className="flex items-center gap-2">
                                                <div className="text-xs text-slate-500">0</div>
                                                <input
                                                    type="range"
                                                    min={0}
                                                    max={c.max}
                                                    value={Number(activeSheet?.scoreJson?.[c.id] || 0)}
                                                    disabled={session.status === STATUS.LOCKED}
                                                    onChange={(e) => updateCriterion(c.id, Number(e.target.value))}
                                                    className="w-44"
                                                />
                                                <div className="min-w-[56px] text-right text-sm font-semibold text-slate-900">
                                                    {Number(activeSheet?.scoreJson?.[c.id] || 0)}/{c.max}
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="flex items-center gap-2">
                                                <Select
                                                    value={String(activeSheet?.scoreJson?.[c.id] || "PASS")}
                                                    onChange={(v) => updateCriterion(c.id, v)}
                                                    options={[
                                                        { value: "PASS", label: "Đạt" },
                                                        { value: "FAIL", label: "Không đạt" },
                                                    ]}
                                                    className="w-44"
                                                />
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))}

                            <div>
                                <div className="mb-1 text-xs font-semibold text-slate-600">Nhận xét</div>
                                <Textarea
                                    value={activeSheet?.comment || ""}
                                    onChange={updateComment}
                                    placeholder="Ghi nhận nhận xét của người chấm…"
                                    rows={4}
                                />
                            </div>

                            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600">
                                <div className="font-semibold text-slate-700">Lưu vết (mock)</div>
                                <div className="mt-1">{activeSheet?.updatedAt ? `Cập nhật lần cuối: ${activeSheet.updatedAt}` : "Chưa có cập nhật"}</div>
                            </div>
                        </div>
                    </CardBody>
                </Card>
            </div>
        );
    }

    if (nav === "CLARIFICATIONS") {
        return (
            <div className="space-y-4">
                <Card>
                    <CardHeader
                        title="Làm rõ HSDT"
                        subtitle="Gửi/nhận yêu cầu làm rõ, quản lý deadline và tài liệu"
                        right={
                            <div className="flex gap-2">
                                <Button variant="outline" disabled={session.status === STATUS.LOCKED} onClick={() => setOpenClar(true)}>
                                    Tạo yêu cầu
                                </Button>
                                <Button variant="outline" onClick={() => setNav("SESSIONS")}>
                                    Quay lại
                                </Button>
                            </div>
                        }
                    />
                    <CardBody>
                        <Table
                            columns={[
                                { key: "id", label: "Mã", className: "w-24" },
                                { key: "vendor", label: "Nhà thầu" },
                                { key: "deadline", label: "Deadline", className: "w-44" },
                                { key: "status", label: "Trạng thái", className: "w-32" },
                                { key: "action", label: "Thao tác", className: "w-44" },
                            ]}
                            rows={clarRequests.map((r) => {
                                const vendorName = vendors.find((v) => v.id === r.vendorId)?.name;
                                const resp = clarResponses.find((x) => x.requestId === r.id);
                                const hasResp = Boolean(resp?.receivedAt);
                                return {
                                    id: r.id,
                                    vendor: vendorName,
                                    deadline: r.deadline,
                                    status: (
                                        <Badge tone={r.status === "RESPONDED" ? "green" : "amber"}>
                                            {r.status === "RESPONDED" ? "Đã phản hồi" : "Đang chờ"}
                                        </Badge>
                                    ),
                                    action: (
                                        <div className="flex gap-2">
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                onClick={() => {
                                                    // view response
                                                    alert(
                                                        hasResp
                                                            ? `Đã nhận phản hồi: ${resp.receivedAt}\nFile: ${
                                                                  resp.documents.map((d) => d.name).join(", ") || "(chưa upload)"
                                                              }`
                                                            : "Chưa có phản hồi",
                                                    );
                                                }}
                                            >
                                                Xem
                                            </Button>
                                            <Button
                                                size="sm"
                                                disabled={!hasResp || session.status === STATUS.LOCKED}
                                                onClick={() => receiveClarification(r.id)}
                                                title={!hasResp ? "Chỉ xử lý khi NCC đã phản hồi" : ""}
                                            >
                                                Nhận làm rõ
                                            </Button>
                                        </div>
                                    ),
                                };
                            })}
                        />

                        <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50 p-3">
                            <div className="text-sm font-semibold text-slate-900">Sau làm rõ</div>
                            <div className="mt-1 text-sm text-slate-600">
                                Thành viên cập nhật lại điểm và hệ thống lưu lịch sử phiên bản (prototype: quay lại tab “Chấm điểm”).
                            </div>
                            <div className="mt-3 flex flex-wrap gap-2">
                                <Button variant="outline" onClick={() => setNav("SCORING")}>
                                    Quay lại chấm điểm
                                </Button>
                                <Button variant="outline" disabled={!canConsolidate} onClick={consolidate}>
                                    Tổng hợp kết quả
                                </Button>
                            </div>
                        </div>
                    </CardBody>
                </Card>
            </div>
        );
    }

    if (nav === "REPORT") {
        const canExport = session.status === STATUS.LOCKED;

        return (
            <div className="space-y-4">
                <Card>
                    <CardHeader
                        title="Báo cáo chấm thầu"
                        subtitle="Sinh báo cáo theo mẫu, gắn version và trình ký VOffice"
                        right={
                            <div className="flex gap-2">
                                <Button variant="outline" onClick={() => setNav("SESSIONS")}>
                                    Quay lại
                                </Button>
                            </div>
                        }
                    />
                    <CardBody>
                        {!canExport ? (
                            <div className="mb-4 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
                                Cần “Khóa kết quả” trước khi xuất báo cáo.
                            </div>
                        ) : null}

                        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                            <div>
                                <div className="mb-1 text-xs font-semibold text-slate-600">Template</div>
                                <Select
                                    value={reportTemplate}
                                    onChange={setReportTemplate}
                                    options={[
                                        { value: "REPORT_TECH_V1", label: "Báo cáo kỹ thuật (v1)" },
                                        { value: "REPORT_PASSFAIL_V1", label: "Báo cáo đạt/không đạt" },
                                        { value: "MISSING", label: "(Giả lập thiếu template)" },
                                    ]}
                                />
                            </div>
                            <Info label="Version" value={`v${reportVersion}`} />
                            <Info label="Trạng thái phê duyệt" value={reportApproved ? "APPROVED" : "CHỜ/ĐANG TRÌNH"} />
                        </div>

                        {reportTemplate === "MISSING" ? (
                            <div className="mt-4 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
                                Template thiếu. Hệ thống phải chặn và yêu cầu cấu hình template trước khi xuất.
                            </div>
                        ) : null}

                        <div className="mt-4 flex flex-wrap gap-2">
                            <Button disabled={!canExport || reportTemplate === "MISSING"} onClick={exportReport}>
                                Xuất Word/PDF
                            </Button>
                            <Button variant="outline" disabled={!canExport || reportTemplate === "MISSING"} onClick={submitToVOffice}>
                                Gửi trình ký VOffice
                            </Button>
                            <Button variant="outline" disabled={!canExport} onClick={markApproved} title="Prototype: giả lập lãnh đạo phê duyệt">
                                Đánh dấu đã duyệt
                            </Button>
                        </div>

                        <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50 p-4">
                            <div className="text-sm font-semibold text-slate-900">Quy tắc mở đàm phán giá</div>
                            <div className="mt-1 text-sm text-slate-600">Chỉ mở Module 07 sau khi báo cáo chấm thầu được phê duyệt.</div>
                            <div className="mt-3">
                                {reportApproved ? <Badge tone="green">Đủ điều kiện chuyển Module 07</Badge> : <Badge tone="amber">Chưa đủ điều kiện</Badge>}
                            </div>
                        </div>
                    </CardBody>
                </Card>
            </div>
        );
    }

    return (
        <Card>
            <CardHeader title="Module 06" subtitle="Chọn chức năng ở menu bên trái" />
            <CardBody>
                <div className="text-sm text-slate-600">Prototype: mở sidebar để chọn “Phiên chấm / Chấm điểm / Làm rõ / Báo cáo”.</div>
            </CardBody>
        </Card>
    );
}

function VendorViews({ nav, pkg, vendors, clarRequests, clarResponses, vendorUpload }) {
    const vendorId = "V02"; // demo: vendor đang đăng nhập
    const vendorName = vendors.find((v) => v.id === vendorId)?.name;

    if (nav !== "VENDOR_CLAR") {
        return (
            <Card>
                <CardHeader title="Vendor Portal" subtitle="Chọn mục ở sidebar" />
            </Card>
        );
    }

    const myRequests = clarRequests.filter((r) => r.vendorId === vendorId);

    return (
        <div className="space-y-4">
            <Card>
                <CardHeader title="Yêu cầu làm rõ" subtitle={`Nhà thầu: ${vendorName} • ${pkg.code}`} right={<Badge tone="slate">Vendor View</Badge>} />
                <CardBody>
                    {myRequests.length === 0 ? (
                        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">Hiện không có yêu cầu làm rõ.</div>
                    ) : (
                        <div className="space-y-3">
                            {myRequests.map((r) => {
                                const resp = clarResponses.find((x) => x.requestId === r.id);
                                return <VendorClarCard key={r.id} req={r} resp={resp} onUpload={(files, note) => vendorUpload(r.id, files, note)} />;
                            })}
                        </div>
                    )}
                </CardBody>
            </Card>
        </div>
    );
}

function VendorClarCard({ req, resp, onUpload }) {
    const [note, setNote] = useState(resp?.note || "");
    const [files, setFiles] = useState([]);

    const responded = Boolean(resp?.receivedAt);

    return (
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                    <div className="text-sm font-semibold text-slate-900">{req.id}</div>
                    <div className="mt-1 text-xs text-slate-500">Deadline: {req.deadline}</div>
                </div>
                <Badge tone={responded ? "green" : "amber"}>{responded ? "Đã phản hồi" : "Chưa phản hồi"}</Badge>
            </div>

            <div className="mt-3 rounded-2xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-700">{req.requestText}</div>

            <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
                <div>
                    <div className="mb-1 text-xs font-semibold text-slate-600">Upload tài liệu</div>
                    <input type="file" multiple disabled={responded} onChange={(e) => setFiles(Array.from(e.target.files || []))} />
                    {responded && resp?.documents?.length ? (
                        <div className="mt-2 text-xs text-slate-600">Đã upload: {resp.documents.map((d) => d.name).join(", ")}</div>
                    ) : null}
                </div>
                <div>
                    <div className="mb-1 text-xs font-semibold text-slate-600">Ghi chú</div>
                    <Textarea rows={3} value={note} onChange={setNote} placeholder="Ghi chú phản hồi (tuỳ chọn)…" className="text-sm" />
                </div>
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
                <Button disabled={responded || files.length === 0} onClick={() => onUpload(files, note)}>
                    Gửi phản hồi
                </Button>
                <Button variant="outline" onClick={() => alert(responded ? `Đã gửi lúc: ${resp.receivedAt}` : "Chưa gửi phản hồi")}>
                    Xem trạng thái
                </Button>
            </div>

            {responded ? <div className="mt-3 text-xs text-slate-500">Thời điểm nhận: {resp.receivedAt}</div> : null}
        </div>
    );
}

function Info({ label, value }) {
    return (
        <div className="rounded-2xl border border-slate-200 bg-white p-3">
            <div className="text-xs font-semibold text-slate-600">{label}</div>
            <div className="mt-1 text-sm font-semibold text-slate-900">{value}</div>
        </div>
    );
}

function Table({ columns, rows }) {
    return (
        <div className="overflow-hidden rounded-2xl border border-slate-200">
            <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                    <thead>
                        <tr className="bg-slate-50">
                            {columns.map((c) => (
                                <th
                                    key={c.key}
                                    className={cn(
                                        "whitespace-nowrap border-b border-slate-200 px-3 py-2 text-left text-xs font-semibold text-slate-600",
                                        c.className,
                                    )}
                                >
                                    {c.label}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {rows.map((r) => (
                            <tr key={r.id} className="hover:bg-slate-50/60">
                                {columns.map((c) => (
                                    <td key={c.key} className={cn("border-b border-slate-100 px-3 py-2 text-sm text-slate-700", c.className)}>
                                        {r[c.key]}
                                    </td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
