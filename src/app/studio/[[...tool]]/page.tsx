import { NextStudio } from "next-sanity/studio";
import { redirect } from "next/navigation";

import { isSanityConfigured, sanityDataset } from "@/sanity/env";
import config from "../../../../sanity.config";

export const dynamic = "force-static";

export { metadata, viewport } from "next-sanity/studio";

export default async function StudioPage({
  params,
}: {
  params: Promise<{ tool?: string[] }>;
}) {
  if (!isSanityConfigured) {
    return (
      <main style={{ fontFamily: "sans-serif", padding: 32, maxWidth: 640 }}>
        <h1>Sanity Studio</h1>
        <p>
          Set <code>NEXT_PUBLIC_SANITY_PROJECT_ID</code> in <code>.env</code>,
          then restart the dev server. Use dataset <code>staging</code> locally
          and <code>production</code> on the live site.
        </p>
      </main>
    );
  }

  const { tool } = await params;
  if (!tool?.length) {
    redirect(`/studio/${sanityDataset}`);
  }

  return <NextStudio config={config} />;
}
