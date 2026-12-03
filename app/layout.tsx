import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { AquaMotion } from "@/components/aqua-motion";
import { getStory } from "@/lib/storyblok";
import { lessonVenue } from "@/lib/site-details";
import "./globals.css";

const siteUrl = "https://www.tritonsswimgroup.co.uk";

export async function generateMetadata(): Promise<Metadata> {
  const settings = (await getStory("site-settings"))?.content || {};
  const siteName = settings.siteName || "Tritons Swim Group";
  const description = settings.siteDescription || "Tritons Swim Group provides swimming lessons in Chesham, with lessons taking place at Heritage House School on Cameron Road.";
  return {
    metadataBase: new URL(siteUrl),
    title: { default: "Swimming Lessons in Chesham | Tritons Swim Group", template: `%s | ${siteName}` },
    description,
    applicationName: siteName,
    alternates: { canonical: "/" },
    openGraph: { type: "website", locale: "en_GB", url: siteUrl, siteName, title: "Swimming Lessons in Chesham | Tritons Swim Group", description },
    twitter: { card: "summary_large_image", title: "Swimming Lessons in Chesham | Tritons Swim Group", description },
    robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 } }
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const settings = (await getStory("site-settings"))?.content || {};
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "SportsActivityLocation",
    "@id": `${siteUrl}/#organisation`,
    name: settings.siteName || "Tritons Swim Group",
    url: siteUrl,
    description: "Swimming lessons in Chesham with Tritons Swim Group. Lessons take place at Heritage House School, Cameron Road, Chesham, Buckinghamshire, HP5 3BP.",
    logo: settings.logo?.filename || `${siteUrl}/tritons-logo.jpg`,
    email: settings.contactEmail || "tritonsswimgroup@gmail.com",
    telephone: settings.contactPhone || undefined,
    areaServed: { "@type": "City", name: "Chesham" },
    sport: "Swimming",
    knowsAbout: ["Swimming lessons", "Learn to swim", "Water confidence", "Stroke development", "Adult swimming"],
    sameAs: [settings.facebookUrl?.url || settings.facebookUrl?.cached_url || settings.facebookUrl, settings.instagramUrl?.url || settings.instagramUrl?.cached_url || settings.instagramUrl]
      .filter((url: unknown): url is string => typeof url === "string" && (url.startsWith("https://") || url.startsWith("http://"))),
    address: {
      "@type": "PostalAddress",
      streetAddress: lessonVenue.streetAddress,
      addressLocality: lessonVenue.addressLocality,
      addressRegion: lessonVenue.addressRegion,
      postalCode: lessonVenue.postalCode,
      addressCountry: lessonVenue.addressCountry
    },
    hasMap: lessonVenue.mapUrl
  };
  return <html lang="en-GB"><body><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}/><SiteHeader settings={settings}/><main><AquaMotion>{children}</AquaMotion></main><SiteFooter settings={settings}/></body></html>;
}
