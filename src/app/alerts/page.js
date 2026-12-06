"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

// /alerts → redirect to /analytics (absorbed into the main nav)
export default function AlertsRedirect() {
  const router = useRouter();
  useEffect(() => { router.replace("/analytics"); }, [router]);
  return null;
}
