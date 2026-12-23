"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { routes } from "@/components/layout/Sidebar";
export default function Page() {
  const router = useRouter();
  useEffect(() => {
    router.replace(routes[location.hash.slice(1)] || "/rooms");
  }, [router]);
  return <div className="auth">Đang tải HaoPak…</div>;
}
