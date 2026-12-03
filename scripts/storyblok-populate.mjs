import { readFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import ts from "typescript";

const token = process.env.STORYBLOK_MANAGEMENT_TOKEN;
const spaceId = process.env.STORYBLOK_SPACE_ID;
const region = process.env.STORYBLOK_REGION || "eu";
const apply = process.argv.includes("--apply");
const publish = process.argv.includes("--publish");

if (!token || !spaceId) {
  console.error("Missing STORYBLOK_MANAGEMENT_TOKEN or STORYBLOK_SPACE_ID in .env.local.");
  process.exit(1);
}

const hosts = {
  eu: "https://mapi.storyblok.com/v1",
  us: "https://api-us.storyblok.com/v1",
  ca: "https://api-ca.storyblok.com/v1",
  ap: "https://api-ap.storyblok.com/v1",
  cn: "https://app.storyblokchina.cn/v1",
};
const baseUrl = hosts[region];
if (!baseUrl) throw new Error(`Unsupported STORYBLOK_REGION: ${region}`);

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function request(path, options = {}) {
  const response = await fetch(`${baseUrl}/spaces/${spaceId}/${path}`, {
    ...options,
    headers: {
      Authorization: token,
      Accept: "application/json",
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...options.headers,
    },
  });
  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`Storyblok API ${response.status} for ${path}: ${detail.slice(0, 700)}`);
  }
  return response.status === 204 ? null : response.json();
}

async function loadTsModule(path) {
  const source = await readFile(new URL(path, import.meta.url), "utf8");
  const output = ts.transpileModule(source, {
    compilerOptions: {
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.ESNext,
      jsx: ts.JsxEmit.ReactJSX,
    },
  }).outputText;
  return import(`data:text/javascript;base64,${Buffer.from(output).toString("base64")}`);
}

async function extractArray(path, variableName) {
  const source = await readFile(new URL(path, import.meta.url), "utf8");
  const file = ts.createSourceFile(path, source, ts.ScriptTarget.Latest, true, path.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  let initializer;
  const visit = (node) => {
    if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && node.name.text === variableName) {
      initializer = node.initializer;
    }
    ts.forEachChild(node, visit);
  };
  visit(file);
  if (!initializer) throw new Error(`Could not find ${variableName} in ${path}`);
  const moduleSource = `export const value = ${initializer.getText(file)};`;
  return import(`data:text/javascript;base64,${Buffer.from(moduleSource).toString("base64")}`).then((module) => module.value);
}

const [demo, lessons, homepageBlocks, footerExplore, footerHelpful] = await Promise.all([
  loadTsModule("../lib/demo-content.ts"),
  loadTsModule("../lib/lesson-content.ts"),
  extractArray("../app/page.tsx", "homepageDemoBlocks"),
  extractArray("../components/site-footer.tsx", "fallbackExplore"),
  extractArray("../components/site-footer.tsx", "fallbackHelpful"),
]);

const pageContent = {
  home: { eyebrow: homepageBlocks[0]?.eyebrow || "", title: homepageBlocks[0]?.title || "Home", intro: homepageBlocks[0]?.intro || "" },
  ...demo.pageContent,
};
const seoPages = {
  home: { title: "Swimming lessons in Chesham | Tritons Swim Group", description: "Discover swimming lessons in Chesham with Tritons Swim Group. Explore water confidence, learn-to-swim, stroke development and adult swimming pathways." },
  about: { title: "About Tritons Swim Group | Swimming in Chesham", description: "Get to know Tritons Swim Group in Chesham, our approach to swimming, and how we help swimmers build confidence, develop skills and enjoy time in the water." },
  lessons: { title: "Swimming Lessons in Chesham | Tritons Swim Group", description: "Explore swimming lessons in Chesham, including water confidence, learn to swim, stroke development and adult swimming. Find a suitable next step with Tritons." },
  timetable: { title: "Swimming Timetable | Tritons Swim Group, Chesham", description: "Find Tritons Swim Group session times in Chesham. Check the latest swimming timetable, availability and term information with the team." },
  events: { title: "Swimming Club Events | Tritons Swim Group Chesham", description: "Keep up with Tritons Swim Group events, swimming activities, club updates and important dates in Chesham." },
  gallery: { title: "Swimming Club Gallery | Tritons Swim Group Chesham", description: "See photos and moments from Tritons Swim Group in Chesham, celebrating swimming, confidence, progress and club activities." },
  news: { title: "Swimming News and Advice | Tritons Swim Group Chesham", description: "Read swimming news, helpful advice, club announcements and updates from Tritons Swim Group in Chesham." },
  "join-us": { title: "Join Tritons Swim Group | Swimming in Chesham", description: "Find out how to join Tritons Swim Group in Chesham. Tell us about your swimming experience and we can help you explore suitable sessions." },
  contact: { title: "Contact Tritons Swim Group | Swimming Lessons Chesham", description: "Contact Tritons Swim Group in Chesham with questions about swimming lessons, session availability, the timetable or getting started." },
  "parent-information": { title: "Parent Information | Tritons Swim Group Chesham", description: "Helpful information for parents and carers about swimming lessons with Tritons Swim Group in Chesham, from preparing for a first session to supporting progress." },
};
const pageSlugs = Object.keys(pageContent);
const fallbackPages = demo.fallbackPageBlocks || {};
const lessonTypes = lessons.lessonTypes || [];
const newsArticles = demo.demoNewsArticles || [];
const navigation = demo.navigation || [];

function isEmpty(value) {
  return value === undefined || value === null || value === "";
}

function fillMissing(target, source) {
  let changed = false;
  for (const [key, value] of Object.entries(source)) {
    if (isEmpty(target[key]) && !isEmpty(value)) {
      target[key] = value;
      changed = true;
    }
  }
  return changed;
}

function cleanPageBlocks(blocks) {
  return (blocks || []).map((block) => {
    if (block?.component !== "heroBanner") return block;
    const cleaned = { ...block };
    delete cleaned.eyebrow;
    delete cleaned.title;
    delete cleaned.intro;
    return cleaned;
  });
}

function navigationBlocks(items, prefix) {
  return items.map((item, index) => ({
    _uid: `${prefix}-${index + 1}-${randomUUID().slice(0, 8)}`,
    component: "navigationItem",
    label: item.label,
    link: { linktype: "url", url: item.href, cached_url: item.href.replace(/^\//, "") },
    openInNewTab: false,
  }));
}

async function getAllStorySummaries() {
  const all = [];
  let page = 1;
  let total = Infinity;
  while (all.length < total) {
    const response = await fetch(`${baseUrl}/spaces/${spaceId}/stories?per_page=100&page=${page}`, {
      headers: { Authorization: token, Accept: "application/json" },
    });
    if (!response.ok) throw new Error(`Could not list Storyblok stories (${response.status}): ${(await response.text()).slice(0, 500)}`);
    const data = await response.json();
    const batch = data.stories || [];
    all.push(...batch);
    total = Number(response.headers.get("total")) || all.length;
    if (!batch.length) break;
    page += 1;
  }
  return all;
}

async function getStory(id) {
  const data = await request(`stories/${id}`);
  return data.story;
}

const summaries = await getAllStorySummaries();
const stories = [];
for (let i = 0; i < summaries.length; i += 1) {
  stories.push(await getStory(summaries[i].id));
  if (i < summaries.length - 1) await sleep(400);
}

const bySlug = new Map(stories.filter((story) => !story.is_folder).map((story) => [story.slug, story]));
const operations = [];

function queueUpdate(story, content, reason) {
  if (JSON.stringify(story.content) === JSON.stringify(content)) return;
  operations.push({ action: "update", id: story.id, slug: story.slug, name: story.name, content, reason });
}

function queueCreate(name, slug, content, reason) {
  operations.push({ action: "create", name, slug, parent_id: 0, content, reason });
}

// Pages: refresh SEO titles, descriptions and maintained component copy while
// retaining existing media, identifiers and additional editor-only fields.
for (const slug of pageSlugs) {
  const page = bySlug.get(slug);
  const pageInfo = pageContent[slug];
  const seo = seoPages[slug] || { title: `${pageInfo.title} | Tritons Swim Group`, description: pageInfo.intro };
  if (!page) {
    const body = cleanPageBlocks(slug === "home" ? homepageBlocks : (fallbackPages[slug] || []));
    const content = {
      component: "page",
      _uid: randomUUID(),
      title: pageInfo.title,
      eyebrow: pageInfo.eyebrow,
      intro: pageInfo.intro,
      seoTitle: seo.title,
      seoDescription: seo.description,
      ...(body.length ? { body } : {}),
    };
    queueCreate(pageInfo.title, slug, content, "Create missing page from existing fallback page content");
    continue;
  }

  if (page.content?.component !== "page") continue;
  const content = structuredClone(page.content || { component: "page" });
  let changed = false;
  // Add defaults only when a field is blank. Never replace copy already
  // maintained by an editor in Storyblok.
  if (fillMissing(content, {
    title: pageInfo.title,
    eyebrow: pageInfo.eyebrow,
    intro: pageInfo.intro,
    seoTitle: seo.title,
    seoDescription: seo.description,
  })) changed = true;
  // The page's visible H1 lives in its Hero Banner block. Build a maintained
  // hero for every page, then refresh the existing block by component/position
  // even when its old title differs from the new SEO copy.
  const fallbackBody = cleanPageBlocks(slug === "home" ? homepageBlocks : [
    {
      _uid: `${slug}-hero`,
      component: "heroBanner",
      eyebrow: pageInfo.eyebrow,
      title: pageInfo.title,
      intro: pageInfo.intro,
    },
    ...(fallbackPages[slug] || []),
  ]);
  if (fallbackBody.length) {
    if (!Array.isArray(content.body)) content.body = [];
    const existingBlocks = [...content.body];
    const used = new Set();
    const componentCounts = new Map();
    const refreshedBlocks = fallbackBody.map((fallbackBlock) => {
      let index = existingBlocks.findIndex((existingBlock, i) =>
        !used.has(i) && existingBlock._uid && existingBlock._uid === fallbackBlock._uid
      );
      if (index === -1) {
        const occurrence = componentCounts.get(fallbackBlock.component) || 0;
        componentCounts.set(fallbackBlock.component, occurrence + 1);
        const candidates = existingBlocks
          .map((block, i) => ({ block, i }))
          .filter(({ block, i }) => !used.has(i) && block.component === fallbackBlock.component);
        index = candidates[occurrence]?.i ?? candidates[0]?.i ?? -1;
      }
      if (index === -1) return fallbackBlock;
      used.add(index);
      const existingBlock = existingBlocks[index];
      // Refresh maintained copy while preserving image assets, block UIDs,
      // custom fields and any other editor-managed values.
      const refreshed = { ...fallbackBlock, ...existingBlock, _uid: existingBlock._uid || fallbackBlock._uid };
      if (refreshed.component === "heroBanner") {
        delete refreshed.eyebrow;
        delete refreshed.title;
        delete refreshed.intro;
      }
      // Preserve every non-empty editor-authored field; use fallback values
      // only to complete fields that have not been filled in yet.
      if (fillMissing(refreshed, fallbackBlock)) changed = true;
      existingBlocks[index] = refreshed;
      return refreshed;
    });
    const missingBlocks = refreshedBlocks.filter((block) =>
      !existingBlocks.some((existing) => existing._uid === block._uid)
    );
    const body = [...existingBlocks, ...missingBlocks];
    if (JSON.stringify(body) !== JSON.stringify(content.body)) { content.body = body; changed = true; }
  }
  if (changed) queueUpdate(page, content, "Refresh page SEO metadata and maintained component copy while preserving media and additional blocks");
}

// Lesson detail stories: add the missing pathways and fill only blank fields
// on any lesson story that already exists.
for (let index = 0; index < lessonTypes.length; index += 1) {
  const lesson = lessonTypes[index];
  const existing = bySlug.get(lesson.slug);
  const content = {
    component: "lessonType",
    title: lesson.title,
    seoTitle: `${lesson.title} in Chesham | Tritons Swim Group`,
    seoDescription: `${lesson.intro} Explore ${lesson.title.toLowerCase()} with Tritons Swim Group in Chesham.`,
    eyebrow: lesson.eyebrow,
    summary: lesson.intro,
    focus: Array.isArray(lesson.focus) ? lesson.focus.join("\n") : lesson.focus,
    suitableFor: lesson.suitableFor,
    nextSteps: lesson.nextSteps,
    displayOrder: index + 1,
    enquiryLink: { linktype: "url", url: "/contact", cached_url: "contact" },
  };
  if (!existing) {
    queueCreate(lesson.title, lesson.slug, { ...content, _uid: randomUUID() }, "Create missing lesson pathway from existing lesson fallback copy");
  } else if (existing.content?.component === "lessonType") {
    const merged = { ...content, ...structuredClone(existing.content), _uid: existing.content._uid };
    if (fillMissing(merged, content)) queueUpdate(existing, merged, "Fill missing lesson fields and SEO metadata without replacing editor-authored content");
  }
}

// News articles: create missing fallback articles; never replace existing articles.
for (const article of newsArticles) {
  const existing = bySlug.get(article.slug);
  const source = article.content || {};
  const content = {
    component: "newsArticle",
    title: source.title || article.name,
    excerpt: source.excerpt || "",
    seoTitle: `${source.title || article.name} | Tritons Swim Group`,
    seoDescription: source.excerpt || "",
    body: source.body || { type: "doc", content: [] },
    ...(source.publishedDate ? { publishedDate: source.publishedDate } : {}),
    ...(source.coverImage ? { coverImage: source.coverImage } : {}),
    ...(source.imageCaption ? { imageCaption: source.imageCaption } : {}),
    ...(source.category ? { category: source.category } : {}),
  };
  if (!existing) {
    queueCreate(content.title, article.slug, { ...content, _uid: randomUUID() }, "Create missing news article from existing fallback article copy");
  } else if (existing.content?.component === "newsArticle") {
    const merged = { ...content, ...structuredClone(existing.content), _uid: existing.content._uid };
    if (fillMissing(merged, content)) queueUpdate(existing, merged, "Fill missing news fields and SEO metadata without replacing editor-authored content");
  }
}

// Site settings: centralise the current navigation, footer, header CTA and
// known contact details. Existing values always win.
const settings = bySlug.get("site-settings");
if (settings?.content?.component === "siteSettings") {
  const content = structuredClone(settings.content);
  let changed = fillMissing(content, {
    siteName: "Tritons Swim Group",
    siteTagline: "SWIM GROUP",
    brandPurple: "#7135a8",
    brandDark: "#251047",
    contactEmail: "tritonsswimgroup@gmail.com",
    contactPhone: "0 7976572836",
    siteDescription: "Discover swimming lessons in Chesham with Tritons Swim Group. Explore water confidence, learn-to-swim, stroke development and adult swimming, and contact the team about suitable sessions.",
    footerIntro: "Building confidence, skills and happy memories in the water.",
    footerExploreTitle: "Explore",
    footerHelpfulTitle: "Helpful links",
    footerContactTitle: "Get in touch",
    footerContactText: "Questions about lessons or availability? We'd love to help.",
    copyrightText: "© {year} Tritons Swim Group",
    headerButtonText: "Join the group",
    headerButtonLink: { linktype: "url", url: "/join-us", cached_url: "join-us" },
  });
  if (!Array.isArray(content.navigationItems) || content.navigationItems.length === 0) {
    content.navigationItems = navigationBlocks(navigation, "nav");
    changed = true;
  }
  if (!Array.isArray(content.footerExploreLinks) || content.footerExploreLinks.length === 0) {
    content.footerExploreLinks = navigationBlocks(footerExplore, "footer-explore");
    changed = true;
  }
  if (!Array.isArray(content.footerHelpfulLinks) || content.footerHelpfulLinks.length === 0) {
    content.footerHelpfulLinks = navigationBlocks(footerHelpful, "footer-helpful");
    changed = true;
  }
  if (changed) queueUpdate(settings, content, "Populate missing Site Settings defaults while preserving configured values");
}

const componentData = await request("components");
const componentByName = new Map((componentData.components || []).map((component) => [component.name, component]));
const schemaOperations = [];

function addSchemaFields(componentName, fields) {
  const component = componentByName.get(componentName);
  if (!component) throw new Error(`Required Storyblok component not found: ${componentName}`);
  const schema = structuredClone(component.schema || {});
  let pos = Math.max(-1, ...Object.values(schema).map((field) => Number(field.pos ?? -1)));
  let changed = false;
  for (const [name, type] of Object.entries(fields)) {
    if (!schema[name]) {
      schema[name] = { type, pos: ++pos };
      changed = true;
    }
  }
  if (changed) {
    const { created_at, updated_at, ...componentFields } = component;
    schemaOperations.push({ ...componentFields, schema });
  }
}

function removeSchemaFields(componentName, fieldNames) {
  const component = componentByName.get(componentName);
  if (!component) throw new Error(`Required Storyblok component not found: ${componentName}`);
  const schema = structuredClone(component.schema || {});
  let changed = false;
  for (const name of fieldNames) {
    if (schema[name]) {
      delete schema[name];
      changed = true;
    }
  }
  if (changed) {
    const { created_at, updated_at, ...componentFields } = component;
    schemaOperations.push({ ...componentFields, schema });
  }
}

addSchemaFields("page", { seoTitle: "text", seoDescription: "textarea" });
removeSchemaFields("heroBanner", ["eyebrow", "title", "intro"]);
addSchemaFields("newsArticle", {
  category: "text",
  seoTitle: "text",
  seoDescription: "textarea",
});
addSchemaFields("lessonType", {
  eyebrow: "text",
  seoTitle: "text",
  seoDescription: "textarea",
  enquiryButtonText: "text",
});
addSchemaFields("Event", { seoTitle: "text", seoDescription: "textarea" });
addSchemaFields("siteSettings", {
  siteDescription: "textarea",
  footerExploreTitle: "text",
  footerHelpfulTitle: "text",
});

const creates = operations.filter((item) => item.action === "create");
const updates = operations.filter((item) => item.action === "update");

console.log(`Storyblok population plan for space ${spaceId} (${region})`);
console.log(`Stories checked: ${stories.length}`);
console.log(`Schema updates: ${schemaOperations.length} · Create: ${creates.length} · Update: ${updates.length} · Publish: ${publish ? "yes" : "no"}`);
for (const operation of operations) {
  console.log(`- ${operation.action.toUpperCase()} ${operation.slug}: ${operation.reason}`);
}

if (!apply) {
  console.log("\nDry run only. No Storyblok content was changed.");
  console.log("Review this plan, then run: npm run storyblok:populate -- --apply --publish");
  process.exit(0);
}

for (const component of schemaOperations) {
  await request(`components/${component.id}`, { method: "PUT", body: JSON.stringify({ component }) });
  console.log(`Updated component schema: ${component.name}`);
  await sleep(400);
}

if (process.argv.includes("--schema-only")) {
  console.log("Schema-only update complete. No stories were changed or published.");
  process.exit(0);
}

for (const operation of operations) {
  let storyId = operation.id;
  if (operation.action === "create") {
    const data = await request("stories", {
      method: "POST",
      body: JSON.stringify({
        publish,
        story: {
          name: operation.name,
          slug: operation.slug,
          parent_id: operation.parent_id,
          is_folder: false,
          content: operation.content,
        },
      }),
    });
    storyId = data.story.id;
    console.log(`Created ${operation.slug} (ID ${storyId})`);
  } else {
    await request(`stories/${operation.id}`, {
      method: "PUT",
      body: JSON.stringify({
        publish,
        story: {
          name: operation.name,
          slug: operation.slug,
          content: operation.content,
        },
      }),
    });
    console.log(`Updated ${operation.slug} (ID ${storyId})`);
  }

  if (publish) console.log(`Published ${operation.slug}`);
  await sleep(400);
}

console.log(`\nComplete. ${schemaOperations.length} component schemas updated, ${creates.length} stories created and ${updates.length} stories updated.`);
console.log(publish ? "Changed stories have been published." : "Changes are saved as drafts; publish them in Storyblok when ready.");
