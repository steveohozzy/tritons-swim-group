import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarDays } from "lucide-react";
import { getStory, getStories } from "@/lib/storyblok";
import { RichText } from "@/components/storyblok-blocks";
import { demoNewsArticles } from "@/lib/demo-content";

type Props = { params: Promise<{ slug: string }> };

async function getNewsStory(slug: string) {
  return await getStory(`news/${slug}`) || await getStory(slug);
}

function getArticleData(story: any, slug: string) {
  const fallback = demoNewsArticles.find((article: any) => article.slug === slug || article.full_slug === `news/${slug}`);
  if (!story && !fallback) return null;
  const content = story?.content || fallback?.content || {};
  return {
    story,
    content,
    title: content.title || story?.name || fallback?.name || "Tritons news",
    excerpt: content.excerpt || "",
    date: content.publishedDate || "",
    image: content.coverImage?.filename || "",
    imageAlt: content.coverImage?.alt || content.title || "Tritons Swim Group",
    imageCaption: content.imageCaption || "",
    body: content.body || null,
  };
}

export async function generateStaticParams() {
  const stories = await getStories("newsArticle");
  const slugs = [
    ...stories.map((story: any) => String(story.slug || "").replace(/^news\//, "")).filter(Boolean),
    ...demoNewsArticles.map((article: any) => String(article.slug || "").replace(/^news\//, "")).filter(Boolean),
  ];
  return Array.from(new Set(slugs)).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const story = await getNewsStory(slug);
  const article = getArticleData(story, slug);
  if (!article) return { title: "Tritons news | Tritons Swim Group" };
  const title = article.content.seoTitle || `${article.title} | Tritons Swim Group`;
  const description = article.content.seoDescription || article.excerpt || `Read the latest from Tritons Swim Group in Chesham: ${article.title}.`;
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: `/news/${slug}` },
    openGraph: { title, description, url: `/news/${slug}`, images: article.image ? [article.image] : undefined },
  };
}

export default async function NewsArticlePage({ params }: Props) {
  const { slug } = await params;
  const story = await getNewsStory(slug);
  const article = getArticleData(story, slug);
  if (!article) notFound();

  const dateLabel = article.date
    ? new Date(`${article.date}T12:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })
    : "";

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.excerpt,
    datePublished: article.date || undefined,
    image: article.image ? [article.image] : undefined,
    author: { "@type": "Organization", name: "Tritons Swim Group" },
    publisher: { "@type": "Organization", name: "Tritons Swim Group" },
    mainEntityOfPage: `https://www.tritonsswimgroup.co.uk/news/${slug}`,
  };

  return (
    <article className="min-h-[60vh]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
      <header className="relative overflow-hidden bg-[#251047] text-white">
        <div className="pointer-events-none absolute -right-24 -top-32 h-96 w-96 rounded-full bg-violet-600/30 blur-3xl" />
        <div className="relative mx-auto max-w-7xl px-5 py-16 md:py-24 lg:px-8">
          <Link href="/news" className="mb-10 inline-flex items-center gap-2 text-sm font-semibold text-violet-200 hover:text-white">
            <ArrowLeft size={16} /> All news
          </Link>
          <p className="text-xs font-extrabold uppercase tracking-[.22em] text-violet-200">Tritons journal</p>
          <h1 className="mt-4 max-w-4xl font-display text-4xl font-extrabold leading-tight sm:text-6xl">{article.title}</h1>
          {article.excerpt && <p className="mt-6 max-w-3xl text-lg leading-8 text-white/80">{article.excerpt}</p>}
          {dateLabel && <p className="mt-6 flex items-center gap-2 text-sm font-semibold text-white/65"><CalendarDays size={16} />{dateLabel}</p>}
        </div>
      </header>
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 lg:grid-cols-[minmax(0,1fr)_18rem] lg:px-8 lg:py-20">
        <div className="min-w-0 max-w-3xl">
          {article.image && <figure className="mb-10 overflow-hidden rounded-3xl"><img src={article.image} alt={article.imageAlt} className="max-h-[34rem] w-full object-cover"/>{article.imageCaption && <figcaption className="bg-violet-50 px-5 py-3 text-sm text-[#625d70]">{article.imageCaption}</figcaption>}</figure>}
          {article.body ? <RichText document={article.body}/> : <p className="leading-8 text-[#777487]">{article.excerpt}</p>}
          <Link href="/news" className="mt-12 inline-flex items-center gap-2 text-sm font-bold text-violet-800 hover:text-violet-600"><ArrowLeft size={16}/> Back to all news</Link>
        </div>
        <aside className="h-fit rounded-3xl border border-violet-100 bg-[#f7f4ff] p-7">
          <h2 className="font-display text-xl font-extrabold text-[#251047]">More from Tritons</h2>
          <p className="mt-4 text-sm leading-7 text-[#625d70]">Explore swimming updates, helpful advice and news from the Tritons Swim Group community in Chesham.</p>
          <Link href="/lessons" className="mt-6 inline-flex font-bold text-violet-800 hover:text-violet-600">Explore swimming lessons</Link>
        </aside>
      </div>
    </article>
  );
}
