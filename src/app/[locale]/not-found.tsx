import { Suspense } from "react";

import { NotFoundScreen } from "@/features/errors/not-found-screen";

export default function LocaleNotFound() {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-background-primary" />}>
      <NotFoundScreen />
    </Suspense>
  );
}
