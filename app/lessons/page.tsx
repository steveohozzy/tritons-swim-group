import type { Metadata } from "next";
import { getStory, getPageBodyBlocks } from "@/lib/storyblok";
import { fallbackPageBlocks } from "@/lib/demo-content";
import { StoryblokBlocks } from "@/components/storyblok-blocks";
import { StoryblokPageHero } from "@/components/storyblok-page-hero";

export async function generateMetadata(): Promise<Metadata> {
  const story = await getStory("lessons");
  const content = story?.content || {};
  const title = content.seoTitle || "Swimming Lessons in Chesham | Tritons Swim Group";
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
  const blocks = getPageBodyBlocks(content, fallbackPageBlocks.lessons || []);

  return (
    <div className="min-h-[50vh]">
      <StoryblokPageHero content={content} fallback={{ title: "Swimming Lessons in Chesham", eyebrow: "Tritons Swim Group", intro: "Explore swimming lessons in Chesham with Tritons Swim Group, from water confidence and learn-to-swim foundations to stroke development and adult swimming. Lessons take place at Heritage House School, Cameron Road, Chesham." }} breadcrumbs={[{ label: "Home", href: "/" }, { label: "Lessons" }]}/>
      {blocks.map((block: any, index: number) => <StoryblokBlocks key={block._uid || `lessons-block-${index}`} blok={block} />)}
    </div>
  );
}
