import React, { useMemo, useState } from "react";

type Role = "INTERNAL" | "VENDOR";

type NegotiationStatus = "PLANNED" | "IN_NEGOTIATION" | "CLOSED" | "PROPOSED" | "SUBMITTED_TO_MODULE08";

type Vendor = { id: string; name: string; taxCode: string };

type OfferItem = {
    id: string;
    name: string;
    qty: number;
    uom: string;
    refUnitPrice: number;
    offeredUnitPrice: number;
};

type FinalOffer = {
    vendorId: string;
    submittedAt: string;
    locked: boolean;
    note?: string;
    items: OfferItem[];
};

type Round = {
    id: string;
    no: number;
    plannedAt: string;
    location: string;
    invitedVendorIds: string[];
    minutesVersion?: number;
};

type NegotiationSession = {
    id: string;
    packageCode: string;
    packageName: string;
    createdAt: string;
    chairName: string;
    status: NegotiationStatus;
    rounds: Round[];
    finalOffers: FinalOffer[];
    minutes: { version: number; updatedAt: string; signed: boolean }[];
    proposal?: { recommendedVendorId: string; rationale: string };
};

type RouteKey =
    | "internal.sessions"
    | "internal.create"
    | "internal.detail"
    | "internal.compare"
    | "internal.minutes"
    | "internal.proposal"
    | "vendor.invitations"
    | "vendor.invitationDetail"
    | "vendor.submit";

const statusLabel: Record<NegotiationStatus, string> = {
    PLANNED: "Lên kế hoạch",
    IN_NEGOTIATION: "Đang đàm phán",
    CLOSED: "Đã chốt đàm phán",
    PROPOSED: "Đã lập đề xuất LCNT",
    SUBMITTED_TO_MODULE08: "Đã chuyển Module 08",
};

const statusPillClass: Record<NegotiationStatus, string> = {
    PLANNED: "bg-slate-100 text-slate-700 border-slate-200",
    IN_NEGOTIATION: "bg-amber-50 text-amber-800 border-amber-200",
    CLOSED: "bg-emerald-50 text-emerald-800 border-emerald-200",
    PROPOSED: "bg-indigo-50 text-indigo-800 border-indigo-200",
    SUBMITTED_TO_MODULE08: "bg-blue-50 text-blue-800 border-blue-200",
};

const vendorsSeed: Vendor[] = [
    { id: "v1", name: "Công ty A", taxCode: "0101234567" },
    { id: "v2", name: "Công ty B", taxCode: "0107654321" },
    { id: "v3", name: "Công ty C", taxCode: "0109998888" },
];

const seedSessions: NegotiationSession[] = [
    {
        id: "N-2025-001",
        packageCode: "PKG-06-2025-013",
        packageName: "Mua sắm thiết bị mạng cho chi nhánh",
        createdAt: "2025-12-20 10:05",
        chairName: "Nguyễn Văn H",
        status: "IN_NEGOTIATION",
        rounds: [
            {
                id: "r1",
                no: 1,
                plannedAt: "2025-12-22 14:00",
                location: "SHB HQ - Phòng họp 3A",
                invitedVendorIds: ["v1", "v2", "v3"],
                minutesVersion: 1,
            },
            {
                id: "r2",
                no: 2,
                plannedAt: "2025-12-26 09:30",
                location: "Online (MS Teams)",
                invitedVendorIds: ["v1", "v2"],
            },
        ],
        finalOffers: [
            {
                vendorId: "v1",
                submittedAt: "2025-12-22 18:12",
                locked: false,
                note: "Giảm thêm theo khung giá SHB",
                items: [
                    {
                        id: "i1",
                        name: "Switch 48 port",
                        qty: 10,
                        uom: "cái",
                        refUnitPrice: 12000000,
                        offeredUnitPrice: 11300000,
                    },
                    {
                        id: "i2",
                        name: "Access Point",
                        qty: 25,
                        uom: "cái",
                        refUnitPrice: 4500000,
                        offeredUnitPrice: 4200000,
                    },
                ],
            },
            {
                vendorId: "v2",
                submittedAt: "2025-12-22 19:05",
                locked: false,
                note: "Giữ điều kiện bảo hành 36 tháng",
                items: [
                    {
                        id: "i1",
                        name: "Switch 48 port",
                        qty: 10,
                        uom: "cái",
                        refUnitPrice: 12000000,
                        offeredUnitPrice: 11450000,
                    },
                    {
                        id: "i2",
                        name: "Access Point",
                        qty: 25,
                        uom: "cái",
                        refUnitPrice: 4500000,
                        offeredUnitPrice: 4150000,
                    },
                ],
            },
        ],
        minutes: [{ version: 1, updatedAt: "2025-12-22 17:30", signed: false }],
    },
    {
        id: "N-2025-002",
        packageCode: "PKG-06-2025-021",
        packageName: "Thuê dịch vụ bảo trì UPS",
        createdAt: "2025-12-18 15:40",
        chairName: "Trần Thị K",
        status: "PLANNED",
        rounds: [
            {
                id: "r1",
                no: 1,
                plannedAt: "2025-12-30 10:00",
                location: "SHB HQ - Phòng họp 2B",
                invitedVendorIds: ["v2", "v3"],
            },
        ],
        finalOffers: [],
        minutes: [],
    },
];

function money(n: number) {
    return n.toLocaleString("vi-VN");
}

function sumOffer(offer: FinalOffer) {
    return offer.items.reduce((acc, it) => acc + it.qty * it.offeredUnitPrice, 0);
}

function sumRef(offer: FinalOffer) {
    return offer.items.reduce((acc, it) => acc + it.qty * it.refUnitPrice, 0);
}

function pctDiff(off: number, ref: number) {
    if (ref === 0) return 0;
    return ((off - ref) / ref) * 100;
}

const routesInternal: { key: RouteKey; label: string }[] = [
    { key: "internal.sessions", label: "Danh sách phiên đàm phán" },
    { key: "internal.create", label: "Tạo phiên đàm phán" },
    { key: "internal.detail", label: "Chi tiết phiên" },
    { key: "internal.compare", label: "So sánh & xếp hạng" },
    { key: "internal.minutes", label: "Biên bản & ký/xác nhận" },
    { key: "internal.proposal", label: "Đề xuất LCNT" },
];

const routesVendor: { key: RouteKey; label: string }[] = [
    { key: "vendor.invitations", label: "Thư mời đàm phán" },
    { key: "vendor.invitationDetail", label: "Chi tiết thư mời" },
    { key: "vendor.submit", label: "Nộp báo giá sau đàm phán" },
];

export default function Module07UIPreview() {
    const [role, setRole] = useState<Role>("INTERNAL");
    const [route, setRoute] = useState<RouteKey>("internal.sessions");
    const [vendors] = useState<Vendor[]>(vendorsSeed);
    const [sessions, setSessions] = useState<NegotiationSession[]>(seedSessions);
    const [selectedSessionId, setSelectedSessionId] = useState<string>(seedSessions[0].id);
    const [selectedVendorId, setSelectedVendorId] = useState<string>(vendorsSeed[0].id);

    const selectedSession = useMemo(() => sessions.find((s) => s.id === selectedSessionId) || sessions[0], [sessions, selectedSessionId]);

    const vendorById = useMemo(() => {
        const map: Record<string, Vendor> = {};
        for (const v of vendors) map[v.id] = v;
        return map;
    }, [vendors]);

    const nav = role === "INTERNAL" ? routesInternal : routesVendor;

    function go(r: RouteKey) {
        setRoute(r);
    }

    function openSession(id: string) {
        setSelectedSessionId(id);
        setRoute(role === "INTERNAL" ? "internal.detail" : "vendor.invitationDetail");
    }

    function startNegotiation() {
        setSessions((prev) => prev.map((s) => (s.id === selectedSession.id ? { ...s, status: "IN_NEGOTIATION" as NegotiationStatus } : s)));
    }

    function closeNegotiation() {
        setSessions((prev) =>
            prev.map((s) =>
                s.id === selectedSession.id
                    ? {
                          ...s,
                          status: "CLOSED" as NegotiationStatus,
                          finalOffers: s.finalOffers.map((o) => ({ ...o, locked: true })),
                      }
                    : s,
            ),
        );
    }

    function generateProposal(recommendedVendorId: string, rationale: string) {
        setSessions((prev) =>
            prev.map((s) =>
                s.id === selectedSession.id
                    ? {
                          ...s,
                          status: "PROPOSED" as NegotiationStatus,
                          proposal: { recommendedVendorId, rationale },
                      }
                    : s,
            ),
        );
    }

    function submitToModule08() {
        setSessions((prev) => prev.map((s) => (s.id === selectedSession.id ? { ...s, status: "SUBMITTED_TO_MODULE08" as NegotiationStatus } : s)));
    }

    function signMinutes(version: number) {
        setSessions((prev) =>
            prev.map((s) =>
                s.id === selectedSession.id
                    ? {
                          ...s,
                          minutes: s.minutes.map((m) => (m.version === version ? { ...m, signed: true } : m)),
                      }
                    : s,
            ),
        );
    }

    function addMinutesDraft() {
        setSessions((prev) =>
            prev.map((s) => {
                if (s.id !== selectedSession.id) return s;
                const nextVersion = (s.minutes.at(-1)?.version || 0) + 1;
                return {
                    ...s,
                    minutes: [
                        ...s.minutes,
                        {
                            version: nextVersion,
                            updatedAt: new Date().toISOString().slice(0, 16).replace("T", " "),
                            signed: false,
                        },
                    ],
                };
            }),
        );
    }

    function vendorSubmitOffer() {
        // Vendor submits/updates final offer for selected session
        const baseItems: OfferItem[] = [
            {
                id: "i1",
                name: "Switch 48 port",
                qty: 10,
                uom: "cái",
                refUnitPrice: 12000000,
                offeredUnitPrice: 11250000,
            },
            {
                id: "i2",
                name: "Access Point",
                qty: 25,
                uom: "cái",
                refUnitPrice: 4500000,
                offeredUnitPrice: 4100000,
            },
        ];

        setSessions((prev) =>
            prev.map((s) => {
                if (s.id !== selectedSession.id) return s;
                const existing = s.finalOffers.find((o) => o.vendorId === selectedVendorId);
                const submittedAt = new Date().toISOString().slice(0, 16).replace("T", " ");

                const nextOffer: FinalOffer = {
                    vendorId: selectedVendorId,
                    submittedAt,
                    locked: s.status !== "IN_NEGOTIATION" ? true : false,
                    note: "Báo giá cập nhật sau vòng đàm phán",
                    items: baseItems,
                };

                return {
                    ...s,
                    finalOffers: existing ? s.finalOffers.map((o) => (o.vendorId === selectedVendorId ? nextOffer : o)) : [...s.finalOffers, nextOffer],
                };
            }),
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900">
            <GlobalStyles />
            <Header
                role={role}
                setRole={(r) => {
                    setRole(r);
                    setRoute(r === "INTERNAL" ? "internal.sessions" : "vendor.invitations");
                }}
            />

            <div className="mx-auto max-w-7xl px-4 py-4">
                <div className="grid grid-cols-12 gap-4">
                    <aside className="col-span-12 md:col-span-3">
                        <Card>
                            <div className="flex items-center justify-between">
                                <div className="text-sm font-semibold">Sitemap</div>
                                <div className="text-xs text-slate-500">Module 07</div>
                            </div>
                            <div className="mt-3 space-y-1">
                                {nav.map((n) => (
                                    <button
                                        key={n.key}
                                        onClick={() => go(n.key)}
                                        className={
                                            "w-full rounded-lg px-3 py-2 text-left text-sm transition " +
                                            (route === n.key ? "bg-slate-900 text-white" : "hover:bg-slate-100")
                                        }
                                    >
                                        {n.label}
                                    </button>
                                ))}
                            </div>

                            <div className="mt-4 border-t pt-4">
                                <div className="text-xs font-semibold text-slate-600">Phiên đang chọn</div>
                                <select
                                    className="mt-2 w-full rounded-lg border bg-white px-3 py-2 text-sm"
                                    value={selectedSessionId}
                                    onChange={(e) => setSelectedSessionId(e.target.value)}
                                >
                                    {sessions.map((s) => (
                                        <option key={s.id} value={s.id}>
                                            {s.id} • {s.packageCode}
                                        </option>
                                    ))}
                                </select>

                                {role === "VENDOR" && (
                                    <>
                                        <div className="mt-3 text-xs font-semibold text-slate-600">NCC đang chọn</div>
                                        <select
                                            className="mt-2 w-full rounded-lg border bg-white px-3 py-2 text-sm"
                                            value={selectedVendorId}
                                            onChange={(e) => setSelectedVendorId(e.target.value)}
                                        >
                                            {vendors.map((v) => (
                                                <option key={v.id} value={v.id}>
                                                    {v.name}
                                                </option>
                                            ))}
                                        </select>
                                    </>
                                )}
                            </div>
                        </Card>

                        <div className="mt-4">
                            <HelpBox />
                        </div>
                    </aside>

                    <main className="col-span-12 md:col-span-9">
                        <Card>
                            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                                <div>
                                    <div className="text-xs text-slate-500">{selectedSession.packageCode}</div>
                                    <div className="text-lg font-semibold">{selectedSession.packageName}</div>
                                    <div className="mt-1 flex items-center gap-2 text-sm">
                                        <span
                                            className={
                                                "inline-flex items-center rounded-full border px-2 py-0.5 text-xs " + statusPillClass[selectedSession.status]
                                            }
                                        >
                                            {statusLabel[selectedSession.status]}
                                        </span>
                                        <span className="text-slate-500">• Chủ trì: {selectedSession.chairName}</span>
                                    </div>
                                </div>

                                {role === "INTERNAL" ? (
                                    <div className="flex flex-wrap gap-2">
                                        <Button variant="secondary" disabled={selectedSession.status !== "PLANNED"} onClick={startNegotiation}>
                                            Start → IN_NEGOTIATION
                                        </Button>
                                        <Button variant="secondary" disabled={selectedSession.status !== "IN_NEGOTIATION"} onClick={closeNegotiation}>
                                            Close → CLOSED
                                        </Button>
                                        <Button variant="primary" disabled={selectedSession.status !== "PROPOSED"} onClick={submitToModule08}>
                                            Submit → Module 08
                                        </Button>
                                    </div>
                                ) : (
                                    <div className="flex gap-2">
                                        <Button
                                            variant="primary"
                                            disabled={selectedSession.status !== "IN_NEGOTIATION"}
                                            onClick={() => {
                                                vendorSubmitOffer();
                                                setRoute("vendor.submit");
                                            }}
                                        >
                                            Nộp/Cập nhật báo giá
                                        </Button>
                                    </div>
                                )}
                            </div>
                        </Card>

                        <div className="mt-4">
                            {role === "INTERNAL" ? (
                                <InternalPages
                                    route={route}
                                    sessions={sessions}
                                    vendors={vendors}
                                    vendorById={vendorById}
                                    selectedSession={selectedSession}
                                    openSession={openSession}
                                    onAddMinutesDraft={addMinutesDraft}
                                    onSignMinutes={signMinutes}
                                    onGenerateProposal={generateProposal}
                                />
                            ) : (
                                <VendorPages
                                    route={route}
                                    sessions={sessions}
                                    vendors={vendors}
                                    vendorById={vendorById}
                                    selectedSession={selectedSession}
                                    selectedVendorId={selectedVendorId}
                                    openSession={openSession}
                                    onSubmitOffer={vendorSubmitOffer}
                                />
                            )}
                        </div>
                    </main>
                </div>
            </div>
        </div>
    );
}

function Header({ role, setRole }: { role: Role; setRole: (r: Role) => void }) {
    return (
        <div className="border-b bg-white">
            <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
                <div>
                    <div className="text-xs text-slate-500">SHB • ĐTMSHH</div>
                    <div className="text-base font-semibold">Module 07 • Đàm phán giá & Đề xuất LCNT</div>
                </div>

                <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-500">Vai trò:</span>
                    <div className="flex rounded-xl border bg-slate-50 p-1">
                        <button
                            className={"rounded-lg px-3 py-1 text-sm " + (role === "INTERNAL" ? "bg-white shadow" : "text-slate-600")}
                            onClick={() => setRole("INTERNAL")}
                        >
                            Nội bộ SHB
                        </button>
                        <button
                            className={"rounded-lg px-3 py-1 text-sm " + (role === "VENDOR" ? "bg-white shadow" : "text-slate-600")}
                            onClick={() => setRole("VENDOR")}
                        >
                            Nhà thầu (Portal)
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

function InternalPages(props: {
    route: RouteKey;
    sessions: NegotiationSession[];
    vendors: Vendor[];
    vendorById: Record<string, Vendor>;
    selectedSession: NegotiationSession;
    openSession: (id: string) => void;
    onAddMinutesDraft: () => void;
    onSignMinutes: (version: number) => void;
    onGenerateProposal: (recommendedVendorId: string, rationale: string) => void;
}) {
    const { route, sessions, vendorById, selectedSession, openSession, onAddMinutesDraft, onSignMinutes, onGenerateProposal } = props;

    if (route === "internal.sessions") {
        return <NegotiationList sessions={sessions} openSession={openSession} />;
    }

    if (route === "internal.create") {
        return <CreateNegotiation vendors={Object.values(vendorById)} />;
    }

    if (route === "internal.compare") {
        return <PriceCompare session={selectedSession} vendorById={vendorById} />;
    }

    if (route === "internal.minutes") {
        return <MinutesPage session={selectedSession} onAddMinutesDraft={onAddMinutesDraft} onSignMinutes={onSignMinutes} />;
    }

    if (route === "internal.proposal") {
        return <ProposalPage session={selectedSession} vendorById={vendorById} onGenerateProposal={onGenerateProposal} />;
    }

    return <NegotiationDetail session={selectedSession} vendorById={vendorById} />;
}

function VendorPages(props: {
    route: RouteKey;
    sessions: NegotiationSession[];
    vendors: Vendor[];
    vendorById: Record<string, Vendor>;
    selectedSession: NegotiationSession;
    selectedVendorId: string;
    openSession: (id: string) => void;
    onSubmitOffer: () => void;
}) {
    const { route, sessions, vendorById, selectedSession, selectedVendorId, openSession, onSubmitOffer } = props;

    if (route === "vendor.invitations") {
        return <VendorInvitations sessions={sessions} vendorById={vendorById} selectedVendorId={selectedVendorId} openSession={openSession} />;
    }

    if (route === "vendor.invitationDetail") {
        return <VendorInvitationDetail session={selectedSession} vendorById={vendorById} selectedVendorId={selectedVendorId} />;
    }

    return <VendorSubmitOffer session={selectedSession} vendorById={vendorById} selectedVendorId={selectedVendorId} onSubmit={onSubmitOffer} />;
}

function NegotiationList({ sessions, openSession }: { sessions: NegotiationSession[]; openSession: (id: string) => void }) {
    return (
        <Card>
            <div className="flex items-center justify-between">
                <div>
                    <div className="text-sm font-semibold">Danh sách phiên đàm phán</div>
                    <div className="text-xs text-slate-500">Lọc theo trạng thái • gói thầu • thời gian</div>
                </div>
                <div className="flex gap-2">
                    <Button variant="secondary">Xuất Excel</Button>
                    <Button variant="primary">Tạo phiên</Button>
                </div>
            </div>

            <div className="mt-4 overflow-auto rounded-xl border bg-white">
                <table className="w-full text-sm">
                    <thead className="bg-slate-50 text-left text-xs text-slate-600">
                        <tr>
                            <th className="px-4 py-3">Mã phiên</th>
                            <th className="px-4 py-3">Gói thầu</th>
                            <th className="px-4 py-3">Chủ trì</th>
                            <th className="px-4 py-3">Trạng thái</th>
                            <th className="px-4 py-3"></th>
                        </tr>
                    </thead>
                    <tbody>
                        {sessions.map((s) => (
                            <tr key={s.id} className="border-t">
                                <td className="px-4 py-3 font-medium">{s.id}</td>
                                <td className="px-4 py-3">
                                    <div className="text-xs text-slate-500">{s.packageCode}</div>
                                    <div className="font-medium">{s.packageName}</div>
                                </td>
                                <td className="px-4 py-3">{s.chairName}</td>
                                <td className="px-4 py-3">
                                    <span className={"inline-flex items-center rounded-full border px-2 py-0.5 text-xs " + statusPillClass[s.status]}>
                                        {statusLabel[s.status]}
                                    </span>
                                </td>
                                <td className="px-4 py-3 text-right">
                                    <Button variant="secondary" onClick={() => openSession(s.id)}>
                                        Mở
                                    </Button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </Card>
    );
}

function CreateNegotiation({ vendors }: { vendors: Vendor[] }) {
    const [selected, setSelected] = useState<string[]>([vendors[0]?.id]);
    const toggle = (id: string) => {
        setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
    };

    return (
        <Card>
            <div>
                <div className="text-sm font-semibold">Tạo cuộc đàm phán giá</div>
                <div className="text-xs text-slate-500">Tạo phiên • cấu hình vòng • chọn NCC • lên lịch và nội dung</div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                <Field label="Mã gói thầu">
                    <input className="input" placeholder="VD: PKG-06-2025-013" />
                </Field>
                <Field label="Tên gói thầu">
                    <input className="input" placeholder="VD: Mua sắm thiết bị..." />
                </Field>
                <Field label="Số vòng đàm phán">
                    <select className="input">
                        <option>1</option>
                        <option>2</option>
                        <option>3</option>
                    </select>
                </Field>
                <Field label="Chủ trì">
                    <input className="input" placeholder="Tự động từ user đăng nhập" />
                </Field>
                <Field label="Thời gian vòng 1">
                    <input className="input" placeholder="2025-12-30 10:00" />
                </Field>
                <Field label="Địa điểm/Hình thức">
                    <input className="input" placeholder="Offline/Online" />
                </Field>
            </div>

            <div className="mt-5">
                <div className="text-xs font-semibold text-slate-600">Chọn NCC tham gia</div>
                <div className="mt-2 grid grid-cols-1 gap-2 md:grid-cols-2">
                    {vendors.map((v) => (
                        <label key={v.id} className="flex cursor-pointer items-center gap-3 rounded-xl border bg-white px-3 py-2">
                            <input type="checkbox" checked={selected.includes(v.id)} onChange={() => toggle(v.id)} />
                            <div>
                                <div className="text-sm font-medium">{v.name}</div>
                                <div className="text-xs text-slate-500">MST: {v.taxCode}</div>
                            </div>
                        </label>
                    ))}
                </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
                <Button variant="secondary">Lưu nháp</Button>
                <Button variant="primary">Tạo phiên & gửi thư mời</Button>
            </div>
        </Card>
    );
}

function NegotiationDetail({ session, vendorById }: { session: NegotiationSession; vendorById: Record<string, Vendor> }) {
    return (
        <div className="space-y-4">
            <Card>
                <div className="text-sm font-semibold">Chi tiết phiên</div>
                <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-3">
                    <KPI label="Số vòng" value={String(session.rounds.length)} />
                    <KPI label="Số NCC có báo giá" value={String(session.finalOffers.length)} />
                    <KPI label="Biên bản" value={session.minutes.length ? `v${session.minutes.at(-1)?.version}` : "Chưa có"} />
                </div>
            </Card>

            <Card>
                <div className="text-sm font-semibold">Kế hoạch & vòng đàm phán</div>
                <div className="mt-3 overflow-auto rounded-xl border bg-white">
                    <table className="w-full text-sm">
                        <thead className="bg-slate-50 text-left text-xs text-slate-600">
                            <tr>
                                <th className="px-4 py-3">Vòng</th>
                                <th className="px-4 py-3">Thời gian</th>
                                <th className="px-4 py-3">Địa điểm</th>
                                <th className="px-4 py-3">NCC tham gia</th>
                                <th className="px-4 py-3">Biên bản</th>
                            </tr>
                        </thead>
                        <tbody>
                            {session.rounds.map((r) => (
                                <tr key={r.id} className="border-t">
                                    <td className="px-4 py-3 font-medium">{r.no}</td>
                                    <td className="px-4 py-3">{r.plannedAt}</td>
                                    <td className="px-4 py-3">{r.location}</td>
                                    <td className="px-4 py-3">
                                        <div className="flex flex-wrap gap-1">
                                            {r.invitedVendorIds.map((vid) => (
                                                <span key={vid} className="rounded-full bg-slate-100 px-2 py-0.5 text-xs">
                                                    {vendorById[vid]?.name || vid}
                                                </span>
                                            ))}
                                        </div>
                                    </td>
                                    <td className="px-4 py-3">{r.minutesVersion ? `v${r.minutesVersion}` : "-"}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </Card>

            <Card>
                <div className="text-sm font-semibold">Báo giá sau đàm phán</div>
                <div className="mt-3 overflow-auto rounded-xl border bg-white">
                    <table className="w-full text-sm">
                        <thead className="bg-slate-50 text-left text-xs text-slate-600">
                            <tr>
                                <th className="px-4 py-3">Nhà thầu</th>
                                <th className="px-4 py-3">Thời gian nộp</th>
                                <th className="px-4 py-3">Tổng giá (đề xuất)</th>
                                <th className="px-4 py-3">Chênh so tham chiếu</th>
                                <th className="px-4 py-3">Khóa</th>
                            </tr>
                        </thead>
                        <tbody>
                            {session.finalOffers.length === 0 ? (
                                <tr>
                                    <td className="px-4 py-6 text-slate-500" colSpan={5}>
                                        Chưa có báo giá.
                                    </td>
                                </tr>
                            ) : (
                                session.finalOffers.map((o) => {
                                    const total = sumOffer(o);
                                    const ref = sumRef(o);
                                    const diff = pctDiff(total, ref);
                                    return (
                                        <tr key={o.vendorId} className="border-t">
                                            <td className="px-4 py-3 font-medium">{vendorById[o.vendorId]?.name}</td>
                                            <td className="px-4 py-3">{o.submittedAt}</td>
                                            <td className="px-4 py-3">{money(total)} VND</td>
                                            <td className="px-4 py-3">
                                                <span className={diff <= 0 ? "text-emerald-700" : "text-amber-800"}>
                                                    {diff >= 0 ? "+" : ""}
                                                    {diff.toFixed(2)}%
                                                </span>
                                            </td>
                                            <td className="px-4 py-3">{o.locked ? "Đã khóa" : "Chưa"}</td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </Card>
        </div>
    );
}

function PriceCompare({ session, vendorById }: { session: NegotiationSession; vendorById: Record<string, Vendor> }) {
    const ranked = useMemo(() => {
        const rows = session.finalOffers
            .map((o) => ({
                vendorId: o.vendorId,
                total: sumOffer(o),
                ref: sumRef(o),
                diff: pctDiff(sumOffer(o), sumRef(o)),
            }))
            .sort((a, b) => a.total - b.total);
        return rows;
    }, [session.finalOffers]);

    return (
        <Card>
            <div>
                <div className="text-sm font-semibold">So sánh & xếp hạng</div>
                <div className="text-xs text-slate-500">So sánh với giá tham chiếu/kho giá • hiển thị chênh lệch theo vòng</div>
            </div>

            <div className="mt-4 overflow-auto rounded-xl border bg-white">
                <table className="w-full text-sm">
                    <thead className="bg-slate-50 text-left text-xs text-slate-600">
                        <tr>
                            <th className="px-4 py-3">Hạng</th>
                            <th className="px-4 py-3">Nhà thầu</th>
                            <th className="px-4 py-3">Tổng giá</th>
                            <th className="px-4 py-3">Chênh so tham chiếu</th>
                            <th className="px-4 py-3">Nhận xét</th>
                        </tr>
                    </thead>
                    <tbody>
                        {ranked.length === 0 ? (
                            <tr>
                                <td className="px-4 py-6 text-slate-500" colSpan={5}>
                                    Chưa có dữ liệu để xếp hạng.
                                </td>
                            </tr>
                        ) : (
                            ranked.map((r, idx) => (
                                <tr key={r.vendorId} className="border-t">
                                    <td className="px-4 py-3 font-semibold">{idx + 1}</td>
                                    <td className="px-4 py-3 font-medium">{vendorById[r.vendorId]?.name}</td>
                                    <td className="px-4 py-3">{money(r.total)} VND</td>
                                    <td className="px-4 py-3">
                                        <span className={r.diff <= 0 ? "text-emerald-700" : "text-amber-800"}>
                                            {r.diff >= 0 ? "+" : ""}
                                            {r.diff.toFixed(2)}%
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 text-slate-600">{r.diff > 5 ? "Cảnh báo: chênh lệch lớn, cần giải trình" : "OK"}</td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </Card>
    );
}

function MinutesPage({
    session,
    onAddMinutesDraft,
    onSignMinutes,
}: {
    session: NegotiationSession;
    onAddMinutesDraft: () => void;
    onSignMinutes: (version: number) => void;
}) {
    return (
        <Card>
            <div className="flex items-center justify-between">
                <div>
                    <div className="text-sm font-semibold">Biên bản & ký/xác nhận</div>
                    <div className="text-xs text-slate-500">Sinh biên bản theo mẫu • version • lưu DMS • ký/xác nhận</div>
                </div>
                <Button variant="primary" onClick={onAddMinutesDraft}>
                    Sinh biên bản mới
                </Button>
            </div>

            <div className="mt-4 overflow-auto rounded-xl border bg-white">
                <table className="w-full text-sm">
                    <thead className="bg-slate-50 text-left text-xs text-slate-600">
                        <tr>
                            <th className="px-4 py-3">Version</th>
                            <th className="px-4 py-3">Cập nhật</th>
                            <th className="px-4 py-3">Trạng thái ký</th>
                            <th className="px-4 py-3"></th>
                        </tr>
                    </thead>
                    <tbody>
                        {session.minutes.length === 0 ? (
                            <tr>
                                <td className="px-4 py-6 text-slate-500" colSpan={4}>
                                    Chưa có biên bản.
                                </td>
                            </tr>
                        ) : (
                            session.minutes
                                .slice()
                                .reverse()
                                .map((m) => (
                                    <tr key={m.version} className="border-t">
                                        <td className="px-4 py-3 font-semibold">v{m.version}</td>
                                        <td className="px-4 py-3">{m.updatedAt}</td>
                                        <td className="px-4 py-3">
                                            {m.signed ? (
                                                <span className="text-emerald-700">Đã ký/xác nhận</span>
                                            ) : (
                                                <span className="text-amber-800">Chưa ký</span>
                                            )}
                                        </td>
                                        <td className="px-4 py-3 text-right">
                                            <div className="flex justify-end gap-2">
                                                <Button variant="secondary">Xem</Button>
                                                <Button variant="primary" disabled={m.signed} onClick={() => onSignMinutes(m.version)}>
                                                    Ký/xác nhận
                                                </Button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                        )}
                    </tbody>
                </table>
            </div>

            <div className="mt-4 rounded-xl border bg-slate-50 p-4 text-sm text-slate-700">
                Gợi ý: Biên bản là tài liệu bắt buộc trước khi chốt kết quả và lập đề xuất LCNT.
            </div>
        </Card>
    );
}

function ProposalPage({
    session,
    vendorById,
    onGenerateProposal,
}: {
    session: NegotiationSession;
    vendorById: Record<string, Vendor>;
    onGenerateProposal: (recommendedVendorId: string, rationale: string) => void;
}) {
    const ranked = useMemo(() => {
        return session.finalOffers.map((o) => ({ vendorId: o.vendorId, total: sumOffer(o) })).sort((a, b) => a.total - b.total);
    }, [session.finalOffers]);

    const [vendorId, setVendorId] = useState<string>(ranked[0]?.vendorId || "");
    const [rationale, setRationale] = useState<string>("Đề xuất theo giá chốt sau đàm phán và điều kiện thương mại phù hợp.");

    return (
        <Card>
            <div>
                <div className="text-sm font-semibold">Đề xuất kết quả lựa chọn nhà thầu (LCNT)</div>
                <div className="text-xs text-slate-500">Chọn nhà thầu đề xuất • nêu lý do • đính kèm biên bản • chuyển Module 08</div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                <Field label="Nhà thầu đề xuất">
                    <select className="input" value={vendorId} onChange={(e) => setVendorId(e.target.value)}>
                        {ranked.map((r) => (
                            <option key={r.vendorId} value={r.vendorId}>
                                {vendorById[r.vendorId]?.name} • {money(r.total)} VND
                            </option>
                        ))}
                    </select>
                </Field>

                <Field label="Tài liệu bắt buộc">
                    <div className="rounded-xl border bg-white px-3 py-2 text-sm">
                        <div>• Biên bản đàm phán: {session.minutes.length ? "Đã có" : "Chưa có"}</div>
                        <div className="text-xs text-slate-500">(Hệ thống sẽ chặn nếu thiếu)</div>
                    </div>
                </Field>

                <div className="md:col-span-2">
                    <Field label="Lý do/giải trình">
                        <textarea className="input min-h-[96px]" value={rationale} onChange={(e) => setRationale(e.target.value)} />
                    </Field>
                </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
                <Button
                    variant="primary"
                    disabled={session.status !== "CLOSED" || session.minutes.length === 0 || !vendorId}
                    onClick={() => onGenerateProposal(vendorId, rationale)}
                >
                    Generate proposal → PROPOSED
                </Button>
                <Button variant="secondary">Xuất tờ trình Word/PDF</Button>
            </div>

            {session.proposal && (
                <div className="mt-4 rounded-xl border bg-white p-4 text-sm">
                    <div className="font-semibold">Đề xuất hiện tại</div>
                    <div className="mt-2">Nhà thầu: {vendorById[session.proposal.recommendedVendorId]?.name}</div>
                    <div className="mt-1 text-slate-700">Lý do: {session.proposal.rationale}</div>
                </div>
            )}
        </Card>
    );
}

function VendorInvitations({
    sessions,
    vendorById,
    selectedVendorId,
    openSession,
}: {
    sessions: NegotiationSession[];
    vendorById: Record<string, Vendor>;
    selectedVendorId: string;
    openSession: (id: string) => void;
}) {
    const invited = sessions.filter((s) => s.rounds.some((r) => r.invitedVendorIds.includes(selectedVendorId)));

    return (
        <Card>
            <div>
                <div className="text-sm font-semibold">Thư mời đàm phán</div>
                <div className="text-xs text-slate-500">Danh sách phiên có thư mời • theo dõi lịch • nộp báo giá sau đàm phán</div>
            </div>

            <div className="mt-4 space-y-2">
                {invited.map((s) => (
                    <div key={s.id} className="rounded-2xl border bg-white p-4">
                        <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                            <div>
                                <div className="text-xs text-slate-500">{s.packageCode}</div>
                                <div className="font-semibold">{s.packageName}</div>
                                <div className="mt-1 text-sm text-slate-600">
                                    Chủ trì: {s.chairName} • Trạng thái: {statusLabel[s.status]}
                                </div>
                            </div>
                            <Button variant="primary" onClick={() => openSession(s.id)}>
                                Xem thư mời
                            </Button>
                        </div>

                        <div className="mt-3 text-sm">
                            <div className="text-xs font-semibold text-slate-600">Lịch đàm phán</div>
                            <div className="mt-1 space-y-1">
                                {s.rounds
                                    .filter((r) => r.invitedVendorIds.includes(selectedVendorId))
                                    .map((r) => (
                                        <div key={r.id} className="flex flex-wrap items-center gap-2">
                                            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs">Vòng {r.no}</span>
                                            <span className="text-slate-700">{r.plannedAt}</span>
                                            <span className="text-slate-500">• {r.location}</span>
                                        </div>
                                    ))}
                            </div>
                        </div>
                    </div>
                ))}

                {invited.length === 0 && <div className="rounded-2xl border bg-white p-6 text-slate-500">Không có thư mời.</div>}
            </div>
        </Card>
    );
}

function VendorInvitationDetail({
    session,
    vendorById,
    selectedVendorId,
}: {
    session: NegotiationSession;
    vendorById: Record<string, Vendor>;
    selectedVendorId: string;
}) {
    const rounds = session.rounds.filter((r) => r.invitedVendorIds.includes(selectedVendorId));

    return (
        <Card>
            <div>
                <div className="text-sm font-semibold">Chi tiết thư mời</div>
                <div className="text-xs text-slate-500">NCC: {vendorById[selectedVendorId]?.name}</div>
            </div>

            <div className="mt-4 rounded-2xl border bg-white p-4">
                <div className="text-xs text-slate-500">Phiên</div>
                <div className="font-semibold">{session.id}</div>
                <div className="mt-1 text-sm text-slate-700">{session.packageName}</div>
                <div className="mt-2 text-sm text-slate-600">Hướng dẫn: tham gia theo lịch và nộp báo giá sau đàm phán trên portal.</div>
            </div>

            <div className="mt-4">
                <div className="text-xs font-semibold text-slate-600">Lịch đàm phán</div>
                <div className="mt-2 space-y-2">
                    {rounds.map((r) => (
                        <div key={r.id} className="rounded-2xl border bg-white p-4">
                            <div className="flex items-center justify-between">
                                <div className="font-semibold">Vòng {r.no}</div>
                                <span className="text-xs text-slate-500">{r.plannedAt}</span>
                            </div>
                            <div className="mt-1 text-sm text-slate-600">{r.location}</div>
                            <div className="mt-2 text-xs text-slate-500">Tài liệu: biên bản sẽ được cập nhật khi phát hành.</div>
                        </div>
                    ))}
                    {rounds.length === 0 && <div className="rounded-2xl border bg-white p-6 text-slate-500">Không thuộc danh sách tham gia.</div>}
                </div>
            </div>
        </Card>
    );
}

function VendorSubmitOffer({
    session,
    vendorById,
    selectedVendorId,
    onSubmit,
}: {
    session: NegotiationSession;
    vendorById: Record<string, Vendor>;
    selectedVendorId: string;
    onSubmit: () => void;
}) {
    const existing = session.finalOffers.find((o) => o.vendorId === selectedVendorId);

    return (
        <Card>
            <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                <div>
                    <div className="text-sm font-semibold">Nộp báo giá sau đàm phán</div>
                    <div className="text-xs text-slate-500">
                        NCC: {vendorById[selectedVendorId]?.name} • Phiên: {session.id}
                    </div>
                </div>
                <Button variant="primary" disabled={session.status !== "IN_NEGOTIATION"} onClick={onSubmit}>
                    Gửi báo giá
                </Button>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                <Field label="Ghi chú">
                    <textarea className="input min-h-[96px]" defaultValue={existing?.note || ""} />
                </Field>
                <Field label="File đính kèm (PDF/XLSX)">
                    <div className="rounded-xl border bg-white px-3 py-2 text-sm text-slate-600">Kéo thả hoặc chọn file (mock)</div>
                </Field>
            </div>

            <div className="mt-4 overflow-auto rounded-xl border bg-white">
                <table className="w-full text-sm">
                    <thead className="bg-slate-50 text-left text-xs text-slate-600">
                        <tr>
                            <th className="px-4 py-3">Hạng mục</th>
                            <th className="px-4 py-3">SL</th>
                            <th className="px-4 py-3">ĐVT</th>
                            <th className="px-4 py-3">Giá tham chiếu</th>
                            <th className="px-4 py-3">Giá chốt</th>
                        </tr>
                    </thead>
                    <tbody>
                        {(existing?.items || []).length === 0 ? (
                            <tr>
                                <td className="px-4 py-6 text-slate-500" colSpan={5}>
                                    Chưa có dữ liệu. Bấm “Gửi báo giá” để tạo báo giá mẫu.
                                </td>
                            </tr>
                        ) : (
                            existing!.items.map((it) => (
                                <tr key={it.id} className="border-t">
                                    <td className="px-4 py-3 font-medium">{it.name}</td>
                                    <td className="px-4 py-3">{it.qty}</td>
                                    <td className="px-4 py-3">{it.uom}</td>
                                    <td className="px-4 py-3">{money(it.refUnitPrice)}</td>
                                    <td className="px-4 py-3">
                                        <input className="input" defaultValue={it.offeredUnitPrice} />
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            <div className="mt-4 rounded-xl border bg-slate-50 p-4 text-sm text-slate-700">
                Thời gian nộp sẽ được hệ thống ghi dấu (timestamp) và lưu log gửi/nhận.
            </div>
        </Card>
    );
}

function KPI({ label, value }: { label: string; value: string }) {
    return (
        <div className="rounded-2xl border bg-white p-4">
            <div className="text-xs text-slate-500">{label}</div>
            <div className="mt-1 text-lg font-semibold">{value}</div>
        </div>
    );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
    return (
        <div>
            <div className="text-xs font-semibold text-slate-600">{label}</div>
            <div className="mt-2">{children}</div>
        </div>
    );
}

function Card({ children }: { children: React.ReactNode }) {
    return <div className="rounded-2xl border bg-white p-4 shadow-sm">{children}</div>;
}

function Button({
    children,
    onClick,
    disabled,
    variant,
}: {
    children: React.ReactNode;
    onClick?: () => void;
    disabled?: boolean;
    variant: "primary" | "secondary";
}) {
    const base = "inline-flex items-center justify-center rounded-xl px-3 py-2 text-sm font-semibold transition";
    const styles = variant === "primary" ? "bg-slate-900 text-white hover:bg-slate-800" : "bg-white text-slate-900 border hover:bg-slate-50";
    const dis = disabled ? "opacity-50 cursor-not-allowed" : "";
    return (
        <button className={`${base} ${styles} ${dis}`} onClick={disabled ? undefined : onClick}>
            {children}
        </button>
    );
}

function HelpBox() {
    return (
        <div className="rounded-2xl border bg-white p-4 text-sm">
            <div className="font-semibold">Gợi ý thao tác nhanh</div>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-slate-700">
                <li>Đổi vai trò “Nội bộ SHB / Nhà thầu” để xem 2 luồng UI.</li>
                <li>Chuyển trạng thái bằng các nút Start/Close/Submit phía trên.</li>
                <li>Vào “Biên bản & ký/xác nhận” để tạo version và ký.</li>
                <li>Vào “Đề xuất LCNT” để Generate proposal sau khi CLOSED.</li>
            </ul>
        </div>
    );
}

function GlobalStyles() {
    return (
        <style>{`
      .input{border:1px solid rgb(226,232,240);border-radius:0.75rem;padding:0.5rem 0.75rem;font-size:0.875rem;outline:none;width:100%;background:white;}
      .input:focus{box-shadow:0 0 0 2px rgba(226,232,240,1);}
    `}</style>
    );
}
