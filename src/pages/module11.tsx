import React, { useMemo, useState } from "react";

// DTMSHH – Module 11 (Kho nhà cung cấp & Vendor Portal)
// Single-file preview: lightweight routing + a few key pages (Internal SHB + Vendor Portal)

const Badge = ({ children, tone = "gray" }) => {
    const tones = {
        gray: "bg-slate-100 text-slate-700 ring-slate-200",
        green: "bg-emerald-50 text-emerald-700 ring-emerald-200",
        yellow: "bg-amber-50 text-amber-700 ring-amber-200",
        red: "bg-rose-50 text-rose-700 ring-rose-200",
        blue: "bg-sky-50 text-sky-700 ring-sky-200",
        purple: "bg-violet-50 text-violet-700 ring-violet-200",
    };
    return (
        <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${tones[tone] || tones.gray}`}>
            {children}
        </span>
    );
};

const Card = ({ title, subtitle, actions, children }) => (
    <div className="rounded-2xl bg-white shadow-sm ring-1 ring-slate-200">
        {(title || subtitle || actions) && (
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 px-4 py-3">
                <div>
                    {title && <div className="text-sm font-semibold text-slate-900">{title}</div>}
                    {subtitle && <div className="mt-0.5 text-xs text-slate-500">{subtitle}</div>}
                </div>
                {actions && <div className="shrink-0">{actions}</div>}
            </div>
        )}
        <div className="px-4 py-4">{children}</div>
    </div>
);

const Input = ({ label, ...props }) => (
    <label className="block">
        {label && <div className="mb-1 text-xs font-medium text-slate-600">{label}</div>}
        <input
            {...props}
            className={`w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-200 ${
                props.className || ""
            }`}
        />
    </label>
);

const Select = ({ label, children, ...props }) => (
    <label className="block">
        {label && <div className="mb-1 text-xs font-medium text-slate-600">{label}</div>}
        <select
            {...props}
            className={`w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-200 ${
                props.className || ""
            }`}
        >
            {children}
        </select>
    </label>
);

const Button = ({ variant = "primary", children, ...props }) => {
    const base = "inline-flex items-center justify-center rounded-xl px-3 py-2 text-sm font-medium focus:outline-none focus:ring-2";
    const variants = {
        primary: "bg-slate-900 text-white hover:bg-slate-800 focus:ring-slate-300",
        secondary: "bg-white text-slate-900 ring-1 ring-slate-200 hover:bg-slate-50 focus:ring-slate-200",
        danger: "bg-rose-600 text-white hover:bg-rose-500 focus:ring-rose-200",
    };
    return (
        <button {...props} className={`${base} ${variants[variant] || variants.primary} ${props.className || ""}`}>
            {children}
        </button>
    );
};

const Divider = () => <div className="my-4 h-px bg-slate-100" />;

const statusTone = (s) => {
    switch (s) {
        case "QUALIFIED":
            return "green";
        case "VERIFIED":
            return "blue";
        case "NEW":
            return "gray";
        case "SUSPENDED":
            return "yellow";
        case "BLACKLISTED":
            return "red";
        default:
            return "gray";
    }
};

const mockVendors = [
    {
        id: "VND-00012",
        taxCode: "0101234567",
        name: "Công ty ABC",
        status: "QUALIFIED",
        rating: "A",
        categories: ["CNTT", "Thiết bị"],
        updatedAt: "2025-12-15",
    },
    { id: "VND-00021", taxCode: "0109988776", name: "Công ty Minh Long", status: "VERIFIED", rating: "B", categories: ["Xây lắp"], updatedAt: "2025-11-28" },
    {
        id: "VND-00033",
        taxCode: "0102233445",
        name: "Công ty Sao Việt",
        status: "SUSPENDED",
        rating: "C",
        categories: ["Văn phòng phẩm"],
        updatedAt: "2025-10-05",
    },
    { id: "VND-00040", taxCode: "0106677889", name: "Công ty Delta", status: "BLACKLISTED", rating: "D", categories: ["Dịch vụ"], updatedAt: "2025-09-02" },
];

const mockLoginHistory = [
    { ts: "2025-12-27 09:12", ip: "10.10.12.8", ua: "Chrome/143", result: "SUCCESS" },
    { ts: "2025-12-20 21:03", ip: "10.10.12.8", ua: "Chrome/142", result: "SUCCESS" },
    { ts: "2025-12-18 07:55", ip: "10.10.99.3", ua: "Edge/143", result: "FAILED" },
];

function Sidebar({ title, items, activeKey, onSelect }) {
    return (
        <div className="rounded-2xl bg-white shadow-sm ring-1 ring-slate-200">
            <div className="border-b border-slate-100 px-4 py-3">
                <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">{title}</div>
            </div>
            <div className="p-2">
                {items.map((it) => {
                    const active = it.key === activeKey;
                    return (
                        <button
                            key={it.key}
                            onClick={() => onSelect(it.key)}
                            className={`w-full rounded-xl px-3 py-2 text-left text-sm transition ${
                                active ? "bg-slate-900 text-white" : "text-slate-700 hover:bg-slate-50"
                            }`}
                        >
                            <div className="flex items-center justify-between gap-2">
                                <span className="truncate">{it.label}</span>
                                {it.badge && <span className={`${active ? "text-white/80" : "text-slate-400"} text-xs`}>{it.badge}</span>}
                            </div>
                            {it.desc && <div className={`mt-0.5 text-xs ${active ? "text-white/80" : "text-slate-500"}`}>{it.desc}</div>}
                        </button>
                    );
                })}
            </div>
        </div>
    );
}

// ---------------------------
// Internal (SHB) – Vendor Warehouse
// ---------------------------

function InternalVendorList({ onOpenDetail }) {
    const [q, setQ] = useState("");
    const [status, setStatus] = useState("ALL");

    const filtered = useMemo(() => {
        return mockVendors.filter((v) => {
            const hit = `${v.id} ${v.taxCode} ${v.name}`.toLowerCase().includes(q.toLowerCase());
            const ok = status === "ALL" ? true : v.status === status;
            return hit && ok;
        });
    }, [q, status]);

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-end gap-3">
                <div className="min-w-[260px] flex-1">
                    <Input label="Tìm NCC" placeholder="Mã NCC / MST / Tên" value={q} onChange={(e) => setQ(e.target.value)} />
                </div>
                <div className="w-[220px]">
                    <Select label="Trạng thái" value={status} onChange={(e) => setStatus(e.target.value)}>
                        <option value="ALL">Tất cả</option>
                        <option value="NEW">NEW</option>
                        <option value="VERIFIED">VERIFIED</option>
                        <option value="QUALIFIED">QUALIFIED</option>
                        <option value="SUSPENDED">SUSPENDED</option>
                        <option value="BLACKLISTED">BLACKLISTED</option>
                    </Select>
                </div>
                <div className="flex gap-2">
                    <Button onClick={() => alert("Tạo mới NCC (demo)")}>Tạo NCC</Button>
                    <Button variant="secondary" onClick={() => alert("Import Excel (demo)")}>
                        Import Excel
                    </Button>
                    <Button variant="secondary" onClick={() => alert("Export (demo)")}>
                        Export
                    </Button>
                </div>
            </div>

            <Card title="Danh sách nhà cung cấp" subtitle="Kho NCC nội bộ: hồ sơ pháp lý, năng lực, trạng thái đủ điều kiện/blacklist, đánh giá/xếp hạng.">
                <div className="overflow-auto">
                    <table className="min-w-full text-sm">
                        <thead>
                            <tr className="text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                                <th className="py-2 pr-4">Mã NCC</th>
                                <th className="py-2 pr-4">Tên NCC</th>
                                <th className="py-2 pr-4">MST</th>
                                <th className="py-2 pr-4">Nhóm HH/DV</th>
                                <th className="py-2 pr-4">Xếp loại</th>
                                <th className="py-2 pr-4">Trạng thái</th>
                                <th className="py-2 pr-4">Cập nhật</th>
                                <th className="py-2">Thao tác</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {filtered.map((v) => (
                                <tr key={v.id} className="hover:bg-slate-50">
                                    <td className="py-3 pr-4 font-medium text-slate-900">{v.id}</td>
                                    <td className="py-3 pr-4 text-slate-800">{v.name}</td>
                                    <td className="py-3 pr-4 text-slate-700">{v.taxCode}</td>
                                    <td className="py-3 pr-4">
                                        <div className="flex flex-wrap gap-1">
                                            {v.categories.map((c) => (
                                                <Badge key={c} tone="purple">
                                                    {c}
                                                </Badge>
                                            ))}
                                        </div>
                                    </td>
                                    <td className="py-3 pr-4">
                                        <Badge tone={v.rating === "A" ? "green" : v.rating === "B" ? "blue" : v.rating === "C" ? "yellow" : "red"}>
                                            {v.rating}
                                        </Badge>
                                    </td>
                                    <td className="py-3 pr-4">
                                        <Badge tone={statusTone(v.status)}>{v.status}</Badge>
                                    </td>
                                    <td className="py-3 pr-4 text-slate-600">{v.updatedAt}</td>
                                    <td className="py-3">
                                        <div className="flex gap-2">
                                            <Button variant="secondary" onClick={() => onOpenDetail(v.id)}>
                                                Chi tiết
                                            </Button>
                                            <Button variant="secondary" onClick={() => alert("Khóa/Ngừng hiệu lực (demo)")}>
                                                Khóa
                                            </Button>
                                            <Button variant="danger" onClick={() => alert("Blacklist (demo)")}>
                                                Blacklist
                                            </Button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {filtered.length === 0 && (
                                <tr>
                                    <td colSpan={8} className="py-6 text-center text-slate-500">
                                        Không có dữ liệu phù hợp.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </Card>
        </div>
    );
}

function InternalVendorDetail({ vendorId, onBack }) {
    const vendor = mockVendors.find((x) => x.id === vendorId) || mockVendors[0];
    const [status, setStatus] = useState(vendor.status);
    const [rating, setRating] = useState(vendor.rating);

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between gap-3">
                <div>
                    <div className="text-lg font-semibold text-slate-900">Hồ sơ NCC: {vendor.name}</div>
                    <div className="mt-0.5 text-sm text-slate-500">
                        {vendor.id} • MST {vendor.taxCode}
                    </div>
                </div>
                <div className="flex gap-2">
                    <Button variant="secondary" onClick={onBack}>
                        Quay lại
                    </Button>
                    <Button onClick={() => alert("Lưu thay đổi (demo)")}>Lưu</Button>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                <Card title="Trạng thái & xếp loại" subtitle="NEW → VERIFIED → QUALIFIED / BLACKLISTED; có thể SUSPENDED.">
                    <div className="space-y-3">
                        <Select label="Trạng thái" value={status} onChange={(e) => setStatus(e.target.value)}>
                            <option value="NEW">NEW</option>
                            <option value="VERIFIED">VERIFIED</option>
                            <option value="QUALIFIED">QUALIFIED</option>
                            <option value="SUSPENDED">SUSPENDED</option>
                            <option value="BLACKLISTED">BLACKLISTED</option>
                        </Select>
                        <Select label="Xếp loại" value={rating} onChange={(e) => setRating(e.target.value)}>
                            <option value="A">A</option>
                            <option value="B">B</option>
                            <option value="C">C</option>
                            <option value="D">D</option>
                        </Select>
                        <div className="flex flex-wrap gap-2">
                            <Button variant="secondary" onClick={() => alert("Gửi yêu cầu xác minh (demo)")}>
                                Verify
                            </Button>
                            <Button variant="secondary" onClick={() => alert("Tạm ngưng (demo)")}>
                                Suspend
                            </Button>
                            <Button variant="danger" onClick={() => alert("Đưa vào blacklist (demo)")}>
                                Blacklist
                            </Button>
                        </div>
                    </div>
                </Card>

                <Card title="Nhóm hàng hóa/dịch vụ" subtitle="Phạm vi cung ứng, phục vụ lọc khi mời thầu.">
                    <div className="flex flex-wrap gap-2">
                        {vendor.categories.map((c) => (
                            <span key={c} className="rounded-xl bg-slate-50 px-3 py-2 text-sm text-slate-700 ring-1 ring-slate-200">
                                {c}
                            </span>
                        ))}
                        <Button variant="secondary" onClick={() => alert("Chỉnh nhóm hàng (demo)")}>
                            Chỉnh sửa
                        </Button>
                    </div>
                </Card>

                <Card title="Tài khoản Vendor Portal" subtitle="Tạo/gắn tài khoản portal, mời kích hoạt qua email; reset/mở khóa.">
                    <div className="space-y-2">
                        <div className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 ring-1 ring-slate-200">
                            <div>
                                <div className="text-sm font-medium text-slate-900">portal.admin@abc.vn</div>
                                <div className="text-xs text-slate-500">MFA: Enabled • Last login: 2025-12-27</div>
                            </div>
                            <Badge tone="green">ACTIVE</Badge>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            <Button variant="secondary" onClick={() => alert("Gửi email mời kích hoạt (demo)")}>
                                Mời kích hoạt
                            </Button>
                            <Button variant="secondary" onClick={() => alert("Reset mật khẩu (demo)")}>
                                Reset mật khẩu
                            </Button>
                            <Button variant="secondary" onClick={() => alert("Mở khóa tài khoản (demo)")}>
                                Mở khóa
                            </Button>
                        </div>
                    </div>
                </Card>
            </div>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                <Card
                    title="Tài liệu hồ sơ NCC"
                    subtitle="Upload giấy phép/năng lực/hồ sơ kèm theo; quản lý hiệu lực."
                    actions={
                        <Button variant="secondary" onClick={() => alert("Upload (demo)")}>
                            Upload
                        </Button>
                    }
                >
                    <div className="space-y-3">
                        {[
                            { name: "Giấy phép kinh doanh.pdf", type: "LEGAL", validTo: "2027-06-30" },
                            { name: "Chứng chỉ năng lực.docx", type: "CAPABILITY", validTo: "2026-12-31" },
                        ].map((d) => (
                            <div key={d.name} className="flex items-center justify-between rounded-xl border border-slate-200 px-3 py-2">
                                <div>
                                    <div className="text-sm font-medium text-slate-900">{d.name}</div>
                                    <div className="text-xs text-slate-500">
                                        Loại: {d.type} • Hiệu lực tới: {d.validTo}
                                    </div>
                                </div>
                                <div className="flex gap-2">
                                    <Button variant="secondary" onClick={() => alert("Tải về (demo)")}>
                                        Tải
                                    </Button>
                                    <Button variant="secondary" onClick={() => alert("Cập nhật hiệu lực (demo)")}>
                                        Sửa
                                    </Button>
                                </div>
                            </div>
                        ))}
                    </div>
                </Card>

                <Card title="Liên kết gói thầu / hợp đồng" subtitle="Dữ liệu NCC được dùng ở Module 03 (mời thầu) và Module 10 (thực hiện hợp đồng).">
                    <div className="space-y-3">
                        {[
                            { ref: "PKG-2025-0012", type: "Gói thầu", status: "Đang mời thầu" },
                            { ref: "CTR-2025-0071", type: "Hợp đồng", status: "Đang thực hiện" },
                        ].map((x) => (
                            <div key={x.ref} className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 ring-1 ring-slate-200">
                                <div>
                                    <div className="text-sm font-medium text-slate-900">{x.ref}</div>
                                    <div className="text-xs text-slate-500">
                                        {x.type} • {x.status}
                                    </div>
                                </div>
                                <Button variant="secondary" onClick={() => alert("Mở chi tiết (demo)")}>
                                    Mở
                                </Button>
                            </div>
                        ))}
                    </div>
                </Card>
            </div>
        </div>
    );
}

// ---------------------------
// Vendor Portal
// ---------------------------

function PortalLogin({ onLogin }) {
    const [email, setEmail] = useState("vendor.admin@abc.vn");
    const [password, setPassword] = useState("••••••••");
    const [needOtp, setNeedOtp] = useState(true);
    const [otp, setOtp] = useState("");

    return (
        <div className="mx-auto max-w-md">
            <Card title="Vendor Portal – Đăng nhập" subtitle="Đăng nhập/Đăng xuất, quên mật khẩu, và 2FA (OTP/Authenticator) theo chính sách bảo mật.">
                <div className="space-y-3">
                    <Input label="Email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@vendor.com" />
                    <Input label="Mật khẩu" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" />

                    {needOtp && <Input label="Mã OTP (2FA)" value={otp} onChange={(e) => setOtp(e.target.value)} placeholder="123456" />}

                    <div className="flex flex-wrap gap-2">
                        <Button onClick={() => onLogin({ email, mfa: needOtp })}>Đăng nhập</Button>
                        <Button variant="secondary" onClick={() => setNeedOtp((v) => !v)}>
                            {needOtp ? "Tắt yêu cầu OTP (demo)" : "Bật yêu cầu OTP (demo)"}
                        </Button>
                        <Button variant="secondary" onClick={() => alert("Quên mật khẩu: gửi OTP/email (demo)")}>
                            Quên mật khẩu
                        </Button>
                    </div>

                    <Divider />
                    <div className="text-xs text-slate-500">
                        Gợi ý luồng: Email mời kích hoạt → thiết lập mật khẩu lần đầu → đăng nhập → bật/tắt 2FA → quản lý recovery codes.
                    </div>
                </div>
            </Card>
        </div>
    );
}

function PortalDashboard() {
    return (
        <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                <Card title="Hồ sơ NCC" subtitle="Tự cập nhật thông tin liên hệ và theo dõi trạng thái xử lý yêu cầu cập nhật.">
                    <div className="space-y-2 text-sm text-slate-700">
                        <div className="flex items-center justify-between">
                            <span>Trạng thái NCC</span>
                            <Badge tone="green">QUALIFIED</Badge>
                        </div>
                        <div className="flex items-center justify-between">
                            <span>Nhóm cung ứng</span>
                            <span className="text-slate-900">CNTT, Thiết bị</span>
                        </div>
                        <div className="flex items-center justify-between">
                            <span>Xếp loại</span>
                            <Badge tone="blue">A</Badge>
                        </div>
                    </div>
                </Card>
                <Card title="Thông báo" subtitle="Thiết lập nhận thông báo mời thầu/nhắc hạn qua email/portal.">
                    <div className="space-y-2 text-sm text-slate-700">
                        <div className="flex items-center justify-between">
                            <span>Mời thầu</span>
                            <Badge tone="green">ON</Badge>
                        </div>
                        <div className="flex items-center justify-between">
                            <span>Nhắc hạn hồ sơ</span>
                            <Badge tone="green">ON</Badge>
                        </div>
                        <div className="flex items-center justify-between">
                            <span>Chính sách bảo mật</span>
                            <span className="text-slate-900">Mật khẩu mạnh + 2FA</span>
                        </div>
                    </div>
                </Card>
                <Card title="Bảo mật" subtitle="Xem lịch sử đăng nhập, bật/tắt 2FA, quản lý chứng thư số (nếu áp dụng).">
                    <div className="text-sm text-slate-700">
                        <div className="flex items-center justify-between">
                            <span>2FA</span>
                            <Badge tone="green">Enabled</Badge>
                        </div>
                        <div className="mt-2 text-xs text-slate-500">Kiểm soát: nhật ký đăng nhập + cảnh báo bất thường.</div>
                    </div>
                </Card>
            </div>

            <Card title="Hoạt động gần đây" subtitle="Tổng hợp sự kiện portal: đăng nhập, thay đổi hồ sơ, quản trị người dùng con.">
                <div className="space-y-2 text-sm">
                    {[
                        { ts: "2025-12-27 09:12", msg: "Đăng nhập thành công" },
                        { ts: "2025-12-20 21:03", msg: "Bật 2FA" },
                        { ts: "2025-12-15 15:40", msg: "Gửi yêu cầu cập nhật email liên hệ" },
                    ].map((e) => (
                        <div key={e.ts} className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 ring-1 ring-slate-200">
                            <div className="text-slate-900">{e.msg}</div>
                            <div className="text-xs text-slate-500">{e.ts}</div>
                        </div>
                    ))}
                </div>
            </Card>
        </div>
    );
}

function PortalSecurity2FA() {
    const [enabled, setEnabled] = useState(true);
    const [showCodes, setShowCodes] = useState(false);

    return (
        <div className="space-y-4">
            <Card title="Bật/Tắt 2FA" subtitle="OTP/Authenticator; hỗ trợ recovery codes để khôi phục khi mất thiết bị.">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="text-sm text-slate-700">
                        Trạng thái hiện tại: <span className="font-semibold text-slate-900">{enabled ? "Đang bật" : "Đang tắt"}</span>
                    </div>
                    <div className="flex gap-2">
                        <Button variant={enabled ? "danger" : "primary"} onClick={() => setEnabled((v) => !v)}>
                            {enabled ? "Tắt 2FA" : "Bật 2FA"}
                        </Button>
                        <Button variant="secondary" onClick={() => setShowCodes((v) => !v)}>
                            {showCodes ? "Ẩn recovery codes" : "Xem recovery codes"}
                        </Button>
                    </div>
                </div>
                {showCodes && (
                    <div className="mt-4 rounded-2xl bg-slate-50 p-4 ring-1 ring-slate-200">
                        <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">Recovery codes (demo)</div>
                        <div className="mt-2 grid grid-cols-2 gap-2 text-sm text-slate-800">
                            {["A1B2-C3D4", "E5F6-G7H8", "I9J0-K1L2", "M3N4-O5P6", "Q7R8-S9T0", "U1V2-W3X4"].map((c) => (
                                <div key={c} className="rounded-xl bg-white px-3 py-2 ring-1 ring-slate-200">
                                    {c}
                                </div>
                            ))}
                        </div>
                        <div className="mt-3 flex gap-2">
                            <Button variant="secondary" onClick={() => alert("Tạo lại recovery codes (demo)")}>
                                Tạo lại
                            </Button>
                            <Button variant="secondary" onClick={() => alert("Tải xuống (demo)")}>
                                Tải xuống
                            </Button>
                        </div>
                    </div>
                )}
            </Card>

            <Card title="Lịch sử đăng nhập" subtitle="Theo dõi IP, user-agent, kết quả; hỗ trợ cảnh báo bất thường.">
                <div className="overflow-auto">
                    <table className="min-w-full text-sm">
                        <thead>
                            <tr className="text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                                <th className="py-2 pr-4">Thời gian</th>
                                <th className="py-2 pr-4">IP</th>
                                <th className="py-2 pr-4">User-Agent</th>
                                <th className="py-2">Kết quả</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {mockLoginHistory.map((l) => (
                                <tr key={l.ts}>
                                    <td className="py-3 pr-4 text-slate-800">{l.ts}</td>
                                    <td className="py-3 pr-4 text-slate-800">{l.ip}</td>
                                    <td className="py-3 pr-4 text-slate-600">{l.ua}</td>
                                    <td className="py-3">
                                        <Badge tone={l.result === "SUCCESS" ? "green" : "red"}>{l.result}</Badge>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </Card>
        </div>
    );
}

function PortalUsers() {
    const [users, setUsers] = useState([
        { id: "U-01", email: "portal.admin@abc.vn", role: "Admin NCC", status: "ACTIVE" },
        { id: "U-02", email: "bidder@abc.vn", role: "Nộp thầu", status: "ACTIVE" },
        { id: "U-03", email: "accounting@abc.vn", role: "Kế toán", status: "LOCKED" },
    ]);

    return (
        <div className="space-y-4">
            <Card
                title="Người dùng con (Sub-users)"
                subtitle="Tạo/sửa/khóa và phân quyền nội bộ NCC trên portal (Admin NCC/Nộp thầu/Kế toán…)."
                actions={
                    <Button
                        onClick={() =>
                            setUsers((u) => [{ id: `U-${u.length + 1}`.padStart(4, "0"), email: "new.user@abc.vn", role: "Nộp thầu", status: "ACTIVE" }, ...u])
                        }
                    >
                        Tạo user
                    </Button>
                }
            >
                <div className="space-y-2">
                    {users.map((u) => (
                        <div key={u.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 px-3 py-3">
                            <div>
                                <div className="text-sm font-medium text-slate-900">{u.email}</div>
                                <div className="text-xs text-slate-500">Vai trò: {u.role}</div>
                            </div>
                            <div className="flex items-center gap-2">
                                <Badge tone={u.status === "ACTIVE" ? "green" : "yellow"}>{u.status}</Badge>
                                <Button variant="secondary" onClick={() => alert("Sửa role (demo)")}>
                                    Sửa
                                </Button>
                                <Button
                                    variant={u.status === "ACTIVE" ? "danger" : "primary"}
                                    onClick={() =>
                                        setUsers((arr) => arr.map((x) => (x.id === u.id ? { ...x, status: x.status === "ACTIVE" ? "LOCKED" : "ACTIVE" } : x)))
                                    }
                                >
                                    {u.status === "ACTIVE" ? "Khóa" : "Mở"}
                                </Button>
                            </div>
                        </div>
                    ))}
                </div>
            </Card>
        </div>
    );
}

function PortalCertificates() {
    const [certs, setCerts] = useState([
        { serial: "01A2B3C4D5", validFrom: "2025-01-01", validTo: "2027-01-01", isDefault: true, status: "VALID" },
        { serial: "09Z8Y7X6W5", validFrom: "2024-06-01", validTo: "2025-06-01", isDefault: false, status: "EXPIRED" },
    ]);

    return (
        <div className="space-y-4">
            <Card
                title="Chứng thư số / chữ ký số"
                subtitle="Thêm/xóa/đặt mặc định/kiểm tra hiệu lực; nếu áp dụng theo quy định nghiệp vụ."
                actions={
                    <Button
                        variant="secondary"
                        onClick={() =>
                            setCerts((c) => [{ serial: "NEW-SERIAL", validFrom: "2026-01-01", validTo: "2028-01-01", isDefault: false, status: "VALID" }, ...c])
                        }
                    >
                        Thêm chứng thư
                    </Button>
                }
            >
                <div className="space-y-2">
                    {certs.map((c) => (
                        <div key={c.serial} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 px-3 py-3">
                            <div>
                                <div className="text-sm font-medium text-slate-900">Serial: {c.serial}</div>
                                <div className="text-xs text-slate-500">
                                    {c.validFrom} → {c.validTo}
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <Badge tone={c.status === "VALID" ? "green" : "red"}>{c.status}</Badge>
                                {c.isDefault && <Badge tone="blue">DEFAULT</Badge>}
                                <Button variant="secondary" onClick={() => setCerts((arr) => arr.map((x) => ({ ...x, isDefault: x.serial === c.serial })))}>
                                    Đặt mặc định
                                </Button>
                                <Button variant="danger" onClick={() => setCerts((arr) => arr.filter((x) => x.serial !== c.serial))}>
                                    Xóa
                                </Button>
                            </div>
                        </div>
                    ))}
                </div>
            </Card>
        </div>
    );
}

function PortalProfileUpdateRequest() {
    const [email, setEmail] = useState("contact@abc.vn");
    const [phone, setPhone] = useState("090xxxxxxx");
    const [rep, setRep] = useState("Nguyễn Văn A");
    const [note, setNote] = useState("");

    return (
        <div className="space-y-4">
            <Card
                title="Yêu cầu cập nhật thông tin liên hệ"
                subtitle="NCC gửi yêu cầu; cán bộ mua sắm (SHB) tiếp nhận/thẩm định và phản hồi."
                actions={<Button onClick={() => alert("Gửi yêu cầu (demo)")}>Gửi</Button>}
            >
                <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                    <Input label="Email liên hệ" value={email} onChange={(e) => setEmail(e.target.value)} />
                    <Input label="SĐT" value={phone} onChange={(e) => setPhone(e.target.value)} />
                    <Input label="Người đại diện" value={rep} onChange={(e) => setRep(e.target.value)} />
                    <Input
                        label="Ghi chú"
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        placeholder="Ví dụ: cập nhật email mới để nhận thông báo mời thầu"
                    />
                </div>
                <Divider />
                <div className="rounded-2xl bg-slate-50 p-4 ring-1 ring-slate-200">
                    <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">Trạng thái xử lý (demo)</div>
                    <div className="mt-2 flex items-center gap-2">
                        <Badge tone="blue">SUBMITTED</Badge>
                        <span className="text-sm text-slate-700">Đang chờ cán bộ mua sắm thẩm định</span>
                    </div>
                </div>
            </Card>
        </div>
    );
}

// ---------------------------
// App Shell + Fake Router
// ---------------------------

export default function App() {
    const [mode, setMode] = useState("INTERNAL"); // INTERNAL | PORTAL
    const [route, setRoute] = useState("internal/vendors");
    const [vendorDetailId, setVendorDetailId] = useState(mockVendors[0].id);

    const [portalAuthed, setPortalAuthed] = useState(false);
    const [portalUser, setPortalUser] = useState(null);

    const internalNav = [
        { key: "internal/vendors", label: "Kho nhà cung cấp", desc: "Danh sách NCC + import/export" },
        { key: "internal/vendor-detail", label: "Hồ sơ NCC", desc: "Trạng thái, tài liệu, portal account" },
    ];

    const portalNav = [
        { key: "portal/dashboard", label: "Tổng quan", desc: "Hồ sơ, thông báo, bảo mật" },
        { key: "portal/profile", label: "Cập nhật liên hệ", desc: "Gửi yêu cầu cập nhật" },
        { key: "portal/users", label: "Người dùng con", desc: "Tạo/sửa/khóa/role" },
        { key: "portal/security", label: "Bảo mật (2FA)", desc: "2FA + login history" },
        { key: "portal/certs", label: "Chứng thư số", desc: "Thêm/xóa/đặt mặc định" },
    ];

    const headerTitle = mode === "INTERNAL" ? "SHB – DTMSHH (Internal)" : "Vendor Portal";
    const headerSub = mode === "INTERNAL" ? "Module 11: Kho NCC" : "Module 11: Kênh tự phục vụ NCC";

    const content = useMemo(() => {
        if (mode === "PORTAL" && !portalAuthed) {
            return (
                <PortalLogin
                    onLogin={(u) => {
                        setPortalUser(u);
                        setPortalAuthed(true);
                        setRoute("portal/dashboard");
                    }}
                />
            );
        }

        switch (route) {
            case "internal/vendors":
                return (
                    <InternalVendorList
                        onOpenDetail={(id) => {
                            setVendorDetailId(id);
                            setRoute("internal/vendor-detail");
                        }}
                    />
                );
            case "internal/vendor-detail":
                return <InternalVendorDetail vendorId={vendorDetailId} onBack={() => setRoute("internal/vendors")} />;

            case "portal/dashboard":
                return <PortalDashboard />;
            case "portal/security":
                return <PortalSecurity2FA />;
            case "portal/users":
                return <PortalUsers />;
            case "portal/certs":
                return <PortalCertificates />;
            case "portal/profile":
                return <PortalProfileUpdateRequest />;

            default:
                return (
                    <Card title="Không tìm thấy trang" subtitle="Demo router">
                        <Button variant="secondary" onClick={() => setRoute(mode === "INTERNAL" ? "internal/vendors" : "portal/dashboard")}>
                            Về trang chính
                        </Button>
                    </Card>
                );
        }
    }, [mode, portalAuthed, route, vendorDetailId]);

    const activeKey = route;

    return (
        <div className="min-h-screen bg-slate-50">
            <div className="mx-auto max-w-7xl px-4 py-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <div className="text-xl font-semibold text-slate-900">{headerTitle}</div>
                        <div className="mt-0.5 text-sm text-slate-500">{headerSub}</div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <div className="rounded-2xl bg-white p-1 ring-1 ring-slate-200">
                            <button
                                className={`rounded-xl px-3 py-2 text-sm font-medium ${mode === "INTERNAL" ? "bg-slate-900 text-white" : "text-slate-700 hover:bg-slate-50"}`}
                                onClick={() => {
                                    setMode("INTERNAL");
                                    setRoute("internal/vendors");
                                }}
                            >
                                Nội bộ SHB
                            </button>
                            <button
                                className={`rounded-xl px-3 py-2 text-sm font-medium ${mode === "PORTAL" ? "bg-slate-900 text-white" : "text-slate-700 hover:bg-slate-50"}`}
                                onClick={() => {
                                    setMode("PORTAL");
                                    setRoute(portalAuthed ? "portal/dashboard" : "portal/login");
                                }}
                            >
                                Vendor Portal
                            </button>
                        </div>

                        {mode === "PORTAL" && portalAuthed && (
                            <div className="flex items-center gap-2">
                                <Badge tone="blue">{portalUser?.email || "vendor"}</Badge>
                                <Button
                                    variant="secondary"
                                    onClick={() => {
                                        setPortalAuthed(false);
                                        setPortalUser(null);
                                        setRoute("portal/login");
                                    }}
                                >
                                    Đăng xuất
                                </Button>
                            </div>
                        )}
                    </div>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-12">
                    <div className="lg:col-span-3">
                        <Sidebar
                            title={mode === "INTERNAL" ? "Sitemap (Internal)" : "Sitemap (Portal)"}
                            items={mode === "INTERNAL" ? internalNav : portalNav}
                            activeKey={activeKey}
                            onSelect={(k) => setRoute(k)}
                        />

                        <div className="mt-4 rounded-2xl bg-white p-4 text-xs text-slate-600 shadow-sm ring-1 ring-slate-200">
                            <div className="font-semibold text-slate-900">Ghi chú demo</div>
                            <ul className="mt-2 list-disc space-y-1 pl-5">
                                <li>Đây là bản UI mẫu để bám use cases Module 11.</li>
                                <li>Internal: quản lý NCC, tài liệu, trạng thái, portal account.</li>
                                <li>Portal: login/2FA, sub-users, login history, certificates.</li>
                            </ul>
                        </div>
                    </div>

                    <div className="lg:col-span-9">{content}</div>
                </div>
            </div>

            <div className="border-t border-slate-200 bg-white">
                <div className="mx-auto max-w-7xl px-4 py-3 text-xs text-slate-500">DTMSHH • Module 11 demo UI • (Preview only)</div>
            </div>
        </div>
    );
}
