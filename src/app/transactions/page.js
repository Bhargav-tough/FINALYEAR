"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
// /transactions → redirect to /history
export default function TransactionsRedirect() {
  const router = useRouter();
  useEffect(() => { router.replace("/history"); }, [router]);
  return null;
}
