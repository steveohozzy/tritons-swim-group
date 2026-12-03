import type { Metadata } from "next";
import Link from "next/link";
import { getStory, dedupeStoryBlocks } from "@/lib/storyblok";\nimport { fallbackPageBlocks } from "@/lib/demo-content";
import { lessonVenue } from "@/lib/site-details";
import { StoryblokBlocks } from "@/components/storyblok-blocks";
import { SiteHero } from "@/components/site-hero";

export async function generateMetadata(): Promise<Metadata> {
  const story = await getStory("lessons");
  const content = story?.content || {};
  const title = content.seoTitle || "Swimming Lessons in Chesham | Tritons Swim Group";
  const description = "Looking for swimming lessons in Chesham? Tritons Swim Group runs lessons at Heritage House School on Cameron Road. Explore our swimming pathways and contact the team about getting started.";
  return {
    title: { absolute: title },
    description: content.seoDescription || description,
    alternates: { canonical: "/lessons" },
    openGraph: { title, description: content.seoDescription || description, url: "/lessons" }
  };
}

export default async function LessonsPage() {
  const story = await getStory("lessons");
  const content = story?.content || {};
  const cmsBlocks = Array.isArray(content.body) ? content.body : Array.isArray(content.blocks) ? content.blocks : [];
  const sourceBlocks = cmsBlocks.length ? cmsBlocks : fallbackPageBlocks.lessons || [];
  const blocks = dedupeStoryBlocks(sourceBlocks).map((block: any, index: number) => {
    if (block.component === "heroBanner" && index === 0) {
      return {
        ...block,
        title: "Swimming Lessons in Chesham",
        intro: "Tritons Swim Group runs swimming lessons in Chesham at Heritage House School on Cameron Road. Explore the lesson pathways and contact the team to discuss a suitable starting point."
      };
    }
    return block;
  });
  const hasHero = blocks.some((block: any) => block.component === "heroBanner");

  return (
    <div className="min-h-[50vh]">
      {!hasHero && (
        <SiteHero
          eyebrow={content.eyebrow || "Find your level"}
          title="Swimming Lessons in Chesham"
          intro="Tritons Swim Group runs swimming lessons in Chesham at Heritage House School on Cameron Road. Explore the lesson pathways and contact the team to discuss a suitable starting point."
          breadcrumbs={[{ label: "Home", href: "/" }, { label: "Swimming lessons" }]}
        />
      )}
      {blocks.map((block: any) => <StoryblokBlocks key={block._uid} blok={block} />)}
      <section className="bg-violet-50 py-16">
        <div className="mx-auto grid max-w-7xl gap-8 px-5 md:grid-cols-[1fr_.8fr] lg:px-8">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-[.2em] text-violet-700">Where lessons take place</span>
            <h2 className="mt-3 font-display text-3xl font-extrabold text-[#251047] sm:text-4xl">Swimming lessons at Heritage House School, Chesham</h2>
            <p className="mt-4 max-w-2xl leading-8 text-[#777487]">Tritons Swim Group’s swimming lessons take place at Heritage House School, on Cameron Road in Chesham. Use the full address below when planning your journey, and contact Tritons if you need session-specific arrival information.</p>
            <address className="mt-5 whitespace-pre-line not-italic font-semibold leading-7 text-[#251047]">{lessonVenue.displayAddress}</address>
            <a href={lessonVenue.mapUrl} target="_blank" rel="noreferrer" className="mt-5 inline-flex items-center justify-center rounded-full bg-violet-800 px-6 py-3 text-sm font-bold text-white transition hover:bg-violet-700">Get directions to the pool</a>
          </div>
          <div className="rounded-3xl border border-violet-100 bg-white p-7 sm:p-9">
            <h3 className="font-display text-2xl font-extrabold text-[#251047]">Ask about swimming lessons</h3>
            <p className="mt-3 leading-7 text-[#777487]">Tell us about the swimmer’s experience and what they would like help with. The Tritons team can advise on the most suitable next step and current session information.</p>
            <Link href="/contact" className="mt-5 inline-flex rounded-full border border-violet-300 px-6 py-3 text-sm font-bold text-violet-800 hover:bg-violet-50">Contact Tritons</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
