"use client";
import { useState } from "react";
import { House } from "lucide-react";
export async function request(path: string, body?: object) {
  const res = await fetch(
    "/api/" + path,
    body
      ? {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        }
      : { cache: "no-store" },
  );
  if (!res.ok) {
    if (res.status === 401 && path === "rooms") return null;
    const info = await res.json().catch(() => null);
    throw Error(info?.message || "Không kết nối được máy chủ. Hãy thử lại.");
  }
  return res.json();
}
export function Account({
  onLogin,
  message,
}: {
  onLogin: () => Promise<void>;
  message: string;
}) {
  const [register, toggle] = useState(false),
    [error, warn] = useState(""),
    [busy, wait] = useState(false);
  return (
    <div className="auth">
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          wait(true);
          warn("");
          try {
            await request(register ? "register" : "login", {
              email: f.get("email"),
              password: f.get("password"),
              sample: f.has("sample"),
            });
            await onLogin();
          } catch (err) {
            warn((err as Error).message);
          } finally {
            wait(false);
          }
        }}
      >
        <b>
          <House /> HaoPak
        </b>
        <h1>{register ? "Tạo tài khoản" : "Đăng nhập"}</h1>
        <p>Quản lý nhà cho thuê · Bản local</p>
        <label>
          Email
          <input
            name="email"
            type="email"
            autoComplete="username"
            required
            placeholder="ten@example.com"
          />
        </label>
        <label>
          Mật khẩu
          <input
            name="password"
            type="password"
            required
            minLength={8}
            maxLength={128}
            placeholder="Tối thiểu 8 ký tự"
            autoComplete={register ? "new-password" : "current-password"}
          />
        </label>
        {register && (
          <label>
            <input type="checkbox" name="sample" defaultChecked /> Bắt đầu với
            12 phòng mẫu
          </label>
        )}
        {(error || message) && <p role="alert">{error || message}</p>}
        <button disabled={busy} className="primary">
          {register ? "Tạo tài khoản" : "Đăng nhập"}
        </button>
        <button
          disabled={busy}
          type="button"
          onClick={() => {
            toggle(!register);
            warn("");
          }}
        >
          {register
            ? "Đã có tài khoản? Đăng nhập"
            : "Lần đầu sử dụng? Tạo tài khoản"}
        </button>
      </form>
    </div>
  );
}
