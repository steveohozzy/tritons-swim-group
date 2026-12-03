# Storyblok setup

The site uses one Storyblok Delivery API token. Use the Preview token while building so the site can read draft stories.

## Environment variables

Add to `.env.local`:

```env
STORYBLOK_DELIVERY_API_TOKEN=your_preview_token
STORYBLOK_REGION=eu
STORYBLOK_REVALIDATE_SECRET=your_long_random_secret
RESEND_API_KEY=re_your_api_key
RESEND_FROM_EMAIL=Tritons Swim Group <contact@your-verified-domain.co.uk>
NEXT_PUBLIC_SITE_URL=https://tritons-swim-group.vercel.app
# Optional: set STORYBLOK_VERSION=draft or published to override the automatic environment selection
```

Add the same variable names in Vercel. Keep the Preview token private and never commit it.

To synchronise the component fields safely without changing any stories, add `STORYBLOK_MANAGEMENT_TOKEN` and `STORYBLOK_SPACE_ID` to your local `.env.local`, then run `npm run storyblok:schema`. This updates only component schemas: it adds the missing SEO/category/lesson fields and removes the duplicate `eyebrow`, `title`, and `intro` fields from the legacy `heroBanner` component. It does not edit or publish any stories.

## Component schemas

Create these components in Storyblok's Block Library. Component names and field keys are case-sensitive.

### Content types

**page** (content type)
- `title` — Text
- `seoTitle` — Text (optional; custom search/browser title)
- `seoDescription` — Textarea (optional; custom search description)
- `eyebrow` — Text
- `intro` — Textarea
- `heroImage` — Asset (optional image shown in the shared page hero)
- `heroEyebrow` — Text (legacy fallback only; use `eyebrow` for new edits)
- `heroTitle` — Text (legacy fallback only; use `title` for new edits)
- `heroIntro` — Textarea (legacy fallback only; use `intro` for new edits)
- `body` — Blocks; allow `heroBanner`, `richTextSection`, `imageTextBlock`, `callToAction`, `featureGrid`, `eventListing`, `galleryListing`, `lessonListing`, `timetableListing`, `newsListing`, `faqSection`, and `contactPanel`

Every Page story uses the root-level `title`, `eyebrow`, and `intro` fields for its visible hero text. The `body` field controls the sections below the hero. A legacy `heroBanner` block may remain in Body for its image, image alt text, caption and optional buttons, but its text fields are not used. The legacy root-level `heroEyebrow`, `heroTitle`, and `heroIntro` fields remain supported as fallbacks for older stories; use the standard root fields for all new edits.

Create page stories with these root-level slugs: `home`, `about`, `lessons`, `timetable`, `events`, `gallery`, `news`, `join-us`, `contact`, `parent-information`.

**Important — the `lessons` page:** its root Page fields are the actual editable hero and SEO controls:
- `title` — visible H1 heading
- `eyebrow` — small text above the H1
- `intro` — introductory paragraph below the H1
- `seoTitle` — browser/search result title (falls back to “Swimming Lessons in Chesham | Tritons Swim Group”)
- `seoDescription` — search description (falls back to the page intro)
- `body` — all sections below the hero; add, edit, remove and reorder nestable blocks here

The website renders those root fields directly on the Lessons page, just as it does on the homepage, Contact and general pages. The Body is rendered below the hero; an intentionally empty Body stays empty.

**Event** (content type)
- `title` — Text
- `seoTitle` — Text (optional; browser/search result title)
- `seoDescription` — Textarea (optional; search description)
- `startDate` — Date
- `endDate` — Date (optional; shown on event detail pages as the end of a date range)
- `startTime` — Text
- `endTime` — Text
- `category` — Text
- `description` — Textarea
- `image` — Asset
- `location` — Text
- `bookingUrl` — Link

Create one story per event. Events can be organised in an `events` folder.

**timetableSession** (content type)
- `sessionName` — Text
- `description` — Textarea
- `day` — Text
- `startTime` — Text
- `endTime` — Text
- `ageGroup` — Text
- `level` — Text
- `location` — Text
- `instructor` — Text
- `termStart` — Date
- `termEnd` — Date
- `bookingUrl` — Link
- `active` — Boolean

Create one story per recurring session. Use 24-hour time (for example, `16:00`). Sessions can be in a `timetable-sessions` folder. Set `active` to false to hide a session.

**lessonType** (content type)
- `title` — Text
- `eyebrow` — Text (optional; shown above the lesson title)
- `summary` — Textarea (the lesson introduction)
- `seoTitle` — Text (optional; browser/search result title)
- `seoDescription` — Textarea (optional; search description)
- `ageRange` — Text
- `abilityLevel` — Text
- `image` — Asset
- `displayOrder` — Number
- `focus` — Textarea (one item per line)
- `suitableFor` — Textarea
- `nextSteps` — Textarea
- `enquiryLink` — Link
- `enquiryButtonText` — Text (optional; defaults to “Ask about lesson”)

Create these four stories at the root of the space (not inside a folder), using exact slugs: `water-confidence`, `learn-to-swim`, `stroke-development`, `adult-swimming`. The root-level slugs are used by the lesson detail URLs.

**galleryAlbum** (content type)
- `title` — Text
- `date` — Date
- `coverImage` — Asset
- `photos` — Multi-asset
- `description` — Textarea

Create one story per album. Upload photos into `photos`; the homepage uses album photos and the gallery page opens them in a lightbox.

**newsArticle** (content type)
- `title` — Text
- `category` — Text (optional; displayed on news cards)
- `seoTitle` — Text (optional)
- `seoDescription` — Textarea (optional)
- `publishedDate` — Date
- `excerpt` — Textarea
- `coverImage` — Asset
- `imageCaption` — Text (optional caption displayed over the article cover image)
- `body` — Richtext

Create one story per article inside a `news` folder. Use a unique story slug for each article.

**siteSettings** (content type)
- `siteName` — Text
- `siteTagline` — Text
- `siteDescription` — Textarea
- `logo` — Asset
- `brandPurple` — Text
- `brandDark` — Text
- `contactEmail` — Text
- `contactPhone` — Text
- `facebookUrl` — Link
- `instagramUrl` — Link
- `poolAddress` — Textarea (displayed in the contact details and footer; falls back to the configured venue address)
- `navigationItems` — Blocks; allow `navigationItem`
- `headerButtonText` — Text
- `headerButtonLink` — Link
- `footerIntro` — Textarea
- `footerExploreTitle` — Text
- `footerExploreLinks` — Blocks; allow `navigationItem`
- `footerHelpfulTitle` — Text
- `footerHelpfulLinks` — Blocks; allow `navigationItem`
- `footerContactTitle` — Text
- `footerContactText` — Textarea
- `copyrightText` — Text
- `footerBottomText` — Text

Create one story with the slug `site-settings`. These fields power the shared site header and footer, not just individual page content.

### Nestable blocks

Create the following components as nestable blocks and allow them in `page.body`. The component names and field keys must match exactly because the frontend maps them by the `component` value.

**navigationItem** (nested block for site settings)
- `label` — Text
- `link` — Link
- `openInNewTab` — Boolean

**heroBanner** (optional legacy hero media and action settings; visible hero text always comes from the Page root fields. Do not use this as a normal Body section.)
- `image` — Asset
- `imageAlt` — Text
- `imageCaption` — Text
- `showPrimaryButton` — Boolean
- `primaryButtonText` — Text
- `primaryButtonLink` — Link
- `showSecondaryButton` — Boolean
- `secondaryButtonText` — Text
- `secondaryButtonLink` — Link

**richTextSection**
- `eyebrow` — Text
- `title` — Text
- `body` — Richtext
- `alignment` — Option (left, center)

**imageTextBlock**
- `eyebrow` — Text
- `title` — Text
- `text` — Textarea
- `image` — Asset
- `imagePosition` — Option (left, right)
- `showLink` — Boolean
- `linkText` — Text
- `link` — Link

**callToAction**
- `eyebrow` — Text
- `title` — Text
- `text` — Textarea
- `showButton` — Boolean
- `buttonText` — Text
- `link` — Link

**featureGrid**
- `eyebrow` — Text
- `title` — Text
- `intro` — Textarea
- `columns` — Option (2, 3, 4)
- `items` — Blocks; allow `featureCard`

**featureCard** (nested block)
- `number` — Text
- `title` — Text
- `text` — Textarea
- `image` — Asset
- `linkText` — Text
- `link` — Link

**eventListing**
- `eyebrow` — Text
- `title` — Text
- `intro` — Textarea
- `displayLimit` — Number
- `displayMode` — Option (list, calendar)
- `showViewAll` — Boolean
- `viewAllText` — Text
- `viewAllLink` — Link

**galleryListing**
- `eyebrow` — Text
- `title` — Text
- `intro` — Textarea
- `displayLimit` — Number
- `showViewAll` — Boolean
- `viewAllText` — Text
- `viewAllLink` — Link

**lessonListing**
- `eyebrow` — Text
- `title` — Text
- `intro` — Textarea
- `displayLimit` — Number

**timetableListing**
- `eyebrow` — Text
- `title` — Text
- `intro` — Textarea
- `disclaimer` — Textarea

**newsListing**
- `eyebrow` — Text
- `title` — Text
- `intro` — Textarea
- `displayLimit` — Number

**faqSection**
- `eyebrow` — Text
- `title` — Text
- `intro` — Textarea
- `items` — Blocks; allow `faqItem`

**faqItem** (nested block)
- `question` — Text
- `answer` — Richtext

**contactPanel**
- `eyebrow` — Text
- `title` — Text
- `text` — Richtext
- `showButton` — Boolean
- `buttonText` — Text
- `buttonLink` — Link
- `secondaryTitle` — Text
- `secondaryText` — Richtext
- `secondaryLinkText` — Text
- `secondaryLink` — Link

## Automatic publishing updates

The production site (including `tritons-swim-group.vercel.app`) uses the published Storyblok version. Local development and actual Vercel Preview deployments use drafts by default. The project’s `STORYBLOK_DELIVERY_API_TOKEN` and `STORYBLOK_REGION` must be available in both Production and Preview; `STORYBLOK_VERSION=draft` is set for Preview only. Set `STORYBLOK_REVALIDATE_SECRET` in Vercel Production to a long random secret for the webhook setup. If you explicitly need draft content in a Vercel Preview deployment, set `STORYBLOK_VERSION=draft` for Preview only.

In Storyblok, open **Settings → Webhooks → + New Webhook** and configure:

- Name: `Tritons website cache refresh`
- Endpoint: `https://tritons-swim-group.vercel.app/api/storyblok/revalidate?secret=YOUR_SAME_SECRET`
- Events: Story published, Story unpublished, Story deleted, Story moved, Asset created, Asset replaced, Asset deleted

The endpoint checks the secret and the Tritons Storyblok space ID, then invalidates the root layout so all site pages refresh from published Storyblok content on their next visit. No Vercel build or deployment is triggered by a content publish.

## Connected website features

- Homepage, Lessons, Contact and all general pages: the same editable Page root fields drive the visible hero and SEO metadata; `body` drives the sections underneath.
- A legacy `heroBanner` block is only read for its image, alt text, caption and optional hero buttons. Its old text fields are removed from the component schema by the schema maintenance script.
- Lessons: lesson overview cards and individual detail pages from `lessonType`.
- Timetable: recurring sessions from `timetableSession`; inactive sessions are hidden.
- Events: calendar entries from `event`.
- Gallery: album cover photos and multi-asset photos with a click-to-open lightbox.
- News: article listing and individual article pages.
- Header/footer: logo, contact information and social links from `siteSettings`.

If no content has been added yet, the site retains its demo/fallback content where available.


## Suggested page content

The website also includes locally maintained fallback content so the public pages remain useful before every Storyblok story has been populated. Published Storyblok page blocks take priority over these fallbacks.

For the Parent Information page, use a mixture of:
- `featureGrid` cards for first-session preparation, kit, poolside arrangements and progress.
- `imageTextBlock` for health, wellbeing and additional needs.
- `faqSection` with `faqItem` entries for attendance, fees, viewing, progression and questions.
- `richTextSection` for policy notes and practical details.
- `callToAction` linking to Contact.

For News, create `newsArticle` stories in the `news` folder. Use a strong cover image, a short excerpt and a structured Richtext body with headings, paragraphs, lists, quotes and inline images. The site includes four editorial fallback examples covering the welcome, first-session preparation, swimming progress and water safety. Replace or supplement these with approved club news and photography.

**Important:** confirm real session times, venue arrangements, prices, cancellation terms, supervision rules, safeguarding contacts and club policies with the club before publishing those specifics. The fallback copy deliberately directs families to the team where those operational details have not yet been supplied.


## SEO content guidance

The canonical public domain is https://www.tritonsswimgroup.co.uk.

- Use a unique, descriptive title and an accurate description for every important page.
- The homepage should naturally explain that Tritons offers swimming lessons and sessions in Chesham.
- The Lessons page should explain the actual lesson types, who each is suitable for, confirmed age/ability ranges, how to enquire and where sessions take place.
- Give each lesson story a useful title, a specific summary, clear ability information and descriptive image alt text.
- Use the optional `seoTitle` and `seoDescription` fields on page and news stories to override automatic metadata. Leave them blank to use the page title and content summary.
- Only publish accurate venue, prices, session times, instructor qualifications, safeguarding details and availability. Do not invent claims or guarantees.
- Use genuine club photographs with meaningful alt text. Avoid keyword-stuffed alt text.
- Keep the Google Business Profile, website name, phone, email and venue details consistent wherever they are published.
