import { type JsonLd as JsonLdData, serializeJsonLd } from "@/features/seo/site";

type JsonLdProps = {
  readonly data: JsonLdData;
  readonly id: string;
};

export function JsonLd({ data, id }: JsonLdProps) {
  return (
    <script
      id={id}
      type="application/ld+json"
      // biome-ignore lint/security/noDangerouslySetInnerHtml: Structured data is built from repository content and escaped by serializeJsonLd.
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }}
    />
  );
}
