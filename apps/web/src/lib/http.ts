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
