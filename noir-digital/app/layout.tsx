import type { Metadata, Viewport } from "next";
import Script from "next/script";
import type { ReactNode } from "react";
import { preload } from "react-dom";

import { JsonLd } from "@/components/seo/JsonLd";
import { RouteTransition } from "@/components/transitions/RouteTransition";
import { LanguageProvider } from "@/features/i18n/LanguageProvider";
import { languageBootstrapScript } from "@/features/i18n/language-bootstrap";
import {
  DEFAULT_SITE_URL,
  organizationJsonLd,
  resolveSiteUrl,
  SITE_NAME,
  siteDescription,
  siteTitle,
  websiteJsonLd,
} from "@/features/seo/site";

import "./globals.css";

const enableDevInspectors =
  process.env["NODE_ENV"] === "development" && process.env["DEV_INSPECTORS_ENABLED"] !== "0";

const devScriptSources = [
  {
    id: "source-context-inspector",
    integrity: process.env["DEV_SOURCE_CONTEXT_INTEGRITY"],
    src: process.env["DEV_SOURCE_CONTEXT_URL"],
  },
  {
    id: "render-diagnostics",
    integrity: process.env["DEV_RENDER_DIAGNOSTICS_INTEGRITY"],
    src: process.env["DEV_RENDER_DIAGNOSTICS_URL"],
  },
];

const title = siteTitle;
const description = siteDescription;
const siteUrl = resolveSiteUrl(process.env["NEXT_PUBLIC_SITE_URL"] ?? DEFAULT_SITE_URL);

export const metadata: Metadata = {
  title,
  description,
  icons: {
    icon: [{ url: "/stickers/noir-face.png", type: "image/png" }],
    apple: [{ url: "/stickers/noir-face.png", type: "image/png" }],
  },
  robots: {
    index: true,
    follow: true,
  },
  ...(siteUrl === undefined
    ? {}
    : {
        metadataBase: siteUrl,
        alternates: {
          canonical: siteUrl,
        },
        openGraph: {
          type: "website",
          url: siteUrl,
          title,
          description,
          siteName: SITE_NAME,
          locale: "pt_BR",
          images: [
            {
              url: new URL("/stickers/noir-face.png", siteUrl),
              width: 359,
              height: 405,
              alt: SITE_NAME,
            },
          ],
        },
      }),
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  colorScheme: "dark",
  themeColor: "#030303",
};

type RootLayoutProps = {
  readonly children: ReactNode;
};

export default function RootLayout({ children }: RootLayoutProps): ReactNode {
  preload("/assets/v1/fonts/TikTokSans-latin.woff2", {
    as: "font",
    type: "font/woff2",
    crossOrigin: "anonymous",
  });
  preload("/assets/v1/fonts/DepartureMono.woff2", {
    as: "font",
    type: "font/woff2",
    crossOrigin: "anonymous",
  });

  return (
    <html lang="pt-BR" className="dark" data-theme="dark" suppressHydrationWarning>
      <head>
        <script
          id="language-bootstrap"
          // biome-ignore lint/security/noDangerouslySetInnerHtml: Static local bootstrap resolves language before the first paint.
          dangerouslySetInnerHTML={{ __html: languageBootstrapScript }}
        />
        {siteUrl === undefined ? null : (
          <>
            <JsonLd id="organization-data" data={organizationJsonLd(siteUrl)} />
            <JsonLd id="website-data" data={websiteJsonLd(siteUrl)} />
          </>
        )}
        {enableDevInspectors
          ? devScriptSources.map(({ id, integrity, src }) =>
              integrity === undefined || src === undefined ? null : (
                <Script
                  key={id}
                  id={id}
                  src={src}
                  integrity={integrity}
                  crossOrigin="anonymous"
                  strategy="beforeInteractive"
                />
              ),
            )
          : null}
      </head>
      <body>
        <LanguageProvider>
          {children}
          <RouteTransition />
        </LanguageProvider>
      </body>
    </html>
  );
}
