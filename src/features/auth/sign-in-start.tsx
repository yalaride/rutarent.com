"use client";

import { useEffect } from "react";

import { startSignIn } from "@/lib/auth/start";

export function SignInStart() {
  useEffect(() => {
    void startSignIn("/profile");
  }, []);

  return <main className="min-h-dvh bg-background-primary" aria-busy="true" />;
}
