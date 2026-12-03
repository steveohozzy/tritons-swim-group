import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { SiteHero } from "@/components/site-hero";
import { storyblokLink } from "@/lib/storyblok";

type Crumb = { label: string; href?: string };

export function StoryblokPageHero({
  content,
  fallback,
  breadcrumbs,
}: {
  content: any;
  fallback?: { title?: string; eyebrow?: string; intro?: string };
  breadcrumbs: Crumb[];
}) {
  const body = Array.isArray(content?.body) ? content.body : Array.isArray(content?.blocks) ? content.blocks : [];
  const hero = body.find((block: any) => block?.component === "heroBanner") || {};
  const image = content?.heroImage?.filename || hero.image?.filename || "";
  const imageAlt = content?.heroImage?.alt || hero.imageAlt || hero.image?.alt || "";
  const primary = hero.showPrimaryButton && hero.primaryButtonText && (hero.primaryButtonLink?.url || hero.primaryButtonLink?.cached_url);
  const secondary = hero.showSecondaryButton && hero.secondaryButtonText && (hero.secondaryButtonLink?.url || hero.secondaryButtonLink?.cached_url);

  return (
    <SiteHero
      eyebrow={content?.eyebrow || content?.heroEyebrow || hero.eyebrow || fallback?.eyebrow || ""}
      title={content?.title || content?.heroTitle || hero.title || fallback?.title || "Tritons Swim Group"}
      intro={content?.intro || content?.heroIntro || hero.intro || fallback?.intro || ""}
      image={image}
      imageAlt={imageAlt}
      imageCaption={hero.imageCaption}
      breadcrumbs={breadcrumbs}
    >
      {primary && <Link href={storyblokLink(hero.primaryButtonLink)} className="site-hero-primary-button">{hero.primaryButtonText}<ArrowUpRight size={17}/></Link>}
      {secondary && <Link href={storyblokLink(hero.secondaryButtonLink)} className="site-hero-secondary-button">{hero.secondaryButtonText}</Link>}
    </SiteHero>
  );
}
