"use client";

import { useState, useEffect } from "react";

export function useMLStatus() {
  const [online, setOnline] = useState(false);
  const [checking, setChecking] = useState(true);

  const check = async () => {
    try {
      const res = await fetch("/api/ml-health", { cache: "no-store" });
      const data = await res.json();
      setOnline(data.ok === true);
    } catch {
      setOnline(false);
    } finally {
      setChecking(false);
    }
  };

  useEffect(() => {
    check();
    const id = setInterval(check, 30000); // re-check every 30s
    return () => clearInterval(id);
  }, []);

  return { online, checking };
}
