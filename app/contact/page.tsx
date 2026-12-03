import type { Metadata } from "next";
import { getStory, getPageBlocks } from "@/lib/storyblok";
import { StoryblokBlocks } from "@/components/storyblok-blocks";
import { lessonVenue } from "@/lib/site-details";
import { ContactForm } from "@/components/contact-form";

export async function generateMetadata(): Promise<Metadata> {
  const content = (await getStory("contact"))?.content || {};
  const title = content.seoTitle || "Contact Tritons Swim Group | Swimming Lessons Chesham";
  const description = content.seoDescription || content.intro || "Contact Tritons Swim Group about swimming lessons in Chesham. Lessons take place at Heritage House School, Cameron Road, Chesham, HP5 3BP.";
  return { title: { absolute: title }, description, alternates: { canonical: "/contact" }, openGraph: { title, description, url: "/contact" } };
}

export default async function ContactPage({ searchParams }: { searchParams: Promise<{ subject?: string; message?: string }> }) {
  const [query, settingsStory, contactStory] = await Promise.all([searchParams, getStory("site-settings"), getStory("contact")]);
  const settings = settingsStory?.content || {};
  const content = contactStory?.content || {};
  const blocks = getPageBlocks(content, []);
  const hasHero = blocks.some((block: any) => block.component === "heroBanner");
  const pageTitle = content.title || "Contact Tritons Swim Group";
  const pageEyebrow = content.eyebrow || "Say hello";
  const pageIntro = content.intro || "Have a question about swimming lessons in Chesham, session availability or getting started? Send the Tritons team a message and we’ll be happy to help.";
  const email = String(settings.contactEmail || "").trim() || "tritonsswimgroup@gmail.com";
  const phone = String(settings.contactPhone || "").trim();

  return (
    <div className="min-h-[50vh]">
      {blocks.map((block: any, index: number) => <StoryblokBlocks key={block._uid || `contact-block-${index}`} blok={block} />)}
      <section className="mx-auto grid max-w-7xl gap-10 px-5 py-16 lg:grid-cols-[1.1fr_.9fr] lg:px-8">
      <div>
        <span className="text-xs font-extrabold uppercase tracking-[.2em] text-violet-700">{pageEyebrow}</span>
        {hasHero ? <h2 className="mt-3 font-display text-4xl font-extrabold text-[#251047] sm:text-5xl">{pageTitle}</h2> : <h1 className="mt-3 font-display text-4xl font-extrabold text-[#251047] sm:text-5xl">{pageTitle}</h1>}
        <p className="mt-4 max-w-2xl leading-8 text-[#777487]">{pageIntro}</p>
        <div className="mt-8"><ContactForm key={`${query.subject || ""}-${query.message || ""}`} recipient={email} initialSubject={query.subject} initialMessage={query.message}/></div>
      </div>
      <aside className="self-start rounded-[2rem] bg-violet-50 p-7 sm:p-9">
        <span className="text-xs font-extrabold uppercase tracking-[.2em] text-violet-700">Find the pool</span>
        <h2 className="mt-3 font-display text-3xl font-extrabold text-[#251047]">Our lesson venue in Chesham</h2>
        <p className="mt-4 text-sm leading-7 text-[#777487]">Tritons Swim Group lessons take place at Heritage House School, on Cameron Road in Chesham.</p>
        <address className="mt-5 whitespace-pre-line not-italic font-semibold leading-7 text-[#251047]">{settings.poolAddress || lessonVenue.displayAddress}</address>
        <a href={lessonVenue.mapUrl} target="_blank" rel="noreferrer" className="mt-5 inline-flex rounded-full bg-violet-800 px-6 py-3 text-sm font-bold text-white hover:bg-violet-700">Get directions</a>
        <div className="mt-8 border-t border-violet-200 pt-6">
          {email && <div><p className="text-xs font-bold uppercase tracking-wider text-violet-700">Email</p><a href={`mailto:${email}`} className="mt-1 block break-all font-semibold text-[#251047]">{email}</a></div>}
          {phone && <div className="mt-5"><p className="text-xs font-bold uppercase tracking-wider text-violet-700">Phone</p><a href={`tel:${phone.replace(/\s/g, "")}`} className="mt-1 block font-semibold text-[#251047]">{phone}</a></div>}
        </div>
      </aside>
      </section>
    </div>
  );
}
