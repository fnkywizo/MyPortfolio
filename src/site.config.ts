import content from './content/site.json'

/**
 * Site-wide settings. The words you'll change most (intro lines, About, email,
 * Instagram, page intros) live in src/content/site.json, which the /admin editor
 * can change. Filters and layout switches stay here.
 */
export const site = {
  name: 'anzhu.mov',
  url: process.env.NEXT_PUBLIC_SITE_URL,
  tagline: content.tagline,
  subline: content.subline,
  hero: {
    image: content.heroImage as string,
    alt: content.heroAlt as string,
    focus: content.heroFocus as string,
    titleTop: content.heroTitleTop as string,
    titleBottom: content.heroTitleBottom as string,
    labelLeft: content.heroLabelLeft as string,
    labelRight: content.heroLabelRight as string,
    caption: content.heroCaption as string,
  },
  workIntro: content.workIntro,
  dumpIntro: content.dumpIntro,
  filmsIntro: content.filmsIntro,
  contactIntro: content.contactIntro,

  email: content.email,
  instagram: content.instagram,

  // Dump page: 'chronological' (newest first) or 'random'.
  dumpOrder: 'chronological' as 'chronological' | 'random',
  dumpPageSize: 24,
  // Show a download button in the viewer. Off by default.
  allowDownload: false,


  /**
   * HOME COLLAGE: change how the photographs sit. No component edits needed.
   *
   * layout
   *   'flush'  every row is justified edge to edge, tiles in a row share a height.
   *            Clean, contact-sheet feel. Rows still vary in height, so it isn't a grid.
   *   'loose'  tiles in a row have different heights and sit top/middle/bottom, and a
   *            few overlap. More chaotic. `looseOverlap` controls the overlapping.
   *
   * rowHeight     target height of a row in px (mobile / tablet / desktop / wide screens)
   * variation     0 = every row the same height, 0.5 = rows differ a lot (try 0.25 - 0.4)
   * maxPerRow     most photographs allowed in one row
   * gap           space between photographs in px
   * edge          space between the collage and the screen edge in px
   */
  collage: {
    layout: 'flush' as 'flush' | 'loose',
    rowHeight: { mobile: 190, tablet: 250, desktop: 300, wide: 350 },
    variation: 0.32,
    maxPerRow: { mobile: 2, tablet: 3, desktop: 4, wide: 5 },
    gap: 6,
    edge: 6,
    looseOverlap: true,
  },

  /** Home theme filters. `value` must match a token in a photo's `categories`. */
  themeFilters: [
    { value: 'all', label: 'All' },
    { value: 'events', label: 'Events' },
    { value: 'people', label: 'People' },
    { value: 'music', label: 'Music' },
    { value: 'cinema', label: 'Cinema' },
    { value: 'street', label: 'Street' },
    { value: 'automotive', label: 'Automotive' },
    { value: 'travel', label: 'Travel' },
    { value: 'personal', label: 'Personal' },
  ],

  /** Work filters match a token in a project's `categories`. */
  workFilters: [
    { value: 'all', label: 'All' },
    { value: 'events', label: 'Events' },
    { value: 'music', label: 'Music' },
    { value: 'portraits', label: 'Portraits' },
    { value: 'documentary', label: 'Documentary' },
    { value: 'automotive', label: 'Automotive' },
    { value: 'experimental', label: 'Experimental' },
  ],

  /** Dump filters. `recent` is special (newest frames); the rest match `categories`. */
  dumpFilters: [
    { value: 'all', label: 'All' },
    { value: 'recent', label: 'Recent' },
    { value: 'people', label: 'People' },
    { value: 'places', label: 'Places' },
    { value: 'objects', label: 'Objects' },
    { value: 'moments', label: 'Moments' },
  ],
  dumpRecentCount: 20,

  about: {
    portrait: content.aboutPortrait,
    portraitAlt: content.aboutPortraitAlt,
    paragraphs: content.aboutParagraphs,
    interests: content.interests,
  },
}

export type FilterOption = { value: string; label: string }
