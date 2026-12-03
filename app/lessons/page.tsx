import type { Metadata } from "next";
import { getStory } from "@/lib/storyblok";
import { fallbackPageBlocks } from "@/lib/demo-content";
import { StoryblokBlocks } from "@/components/storyblok-blocks";
import { SiteHero } from "@/components/site-hero";

export async function generateMetadata(): Promise<Metadata> {
  const story = await getStory("lessons");
  const content = story?.content || {};
  const title = content.seoTitle || content.title || "Swimming Lessons in Chesham | Tritons Swim Group";
  const description = content.seoDescription || content.intro || "Looking for swimming lessons in Chesham? Tritons Swim Group runs lessons at Heritage House School on Cameron Road. Explore our swimming pathways and contact the team about getting started.";
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: "/lessons" },
    openGraph: { title, description, url: "/lessons" }
  };
}

export default async function LessonsPage() {
  const story = await getStory("lessons");
  const content = story?.content || {};
  // The Page content type's root fields are the editable page hero.
  // The Body field is the editable, reorderable content below that hero.
  // An empty Body array is respected so editors can intentionally remove sections.
  const rawBody = Array.isArray(content.body)
    ? content.body
    : Array.isArray(content.blocks)
      ? content.blocks
      : fallbackPageBlocks.lessons || [];
  const blocks = rawBody.filter((block: any) => block?.component !== "heroBanner");
  const title = content.title || "Swimming Lessons in Chesham";
  const eyebrow = content.eyebrow || "Tritons Swim Group";
  const intro = content.intro || "Explore swimming lessons in Chesham with Tritons Swim Group, from water confidence and learn-to-swim foundations to stroke development and adult swimming. Lessons take place at Heritage House School, Cameron Road, Chesham.";

  return (
    <div className="min-h-[50vh]">
      <SiteHero
        eyebrow={eyebrow}
        title={title}
        intro={intro}
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Lessons" }]}
      />
      {blocks.map((block: any, index: number) => <StoryblokBlocks key={block._uid || `lessons-block-${index}`} blok={block} />)}
    </div>
  );
}
