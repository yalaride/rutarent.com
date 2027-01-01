export function JsonLd({ data }: { data: object | null | undefined }) {
  if (!data || Object.keys(data).length === 0) return null;

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}
