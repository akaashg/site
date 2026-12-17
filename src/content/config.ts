import { defineCollection, z } from 'astro:content';

const projects = defineCollection({
  type: 'content',
  schema: z.object({
    // Scannable header fields
    title: z.string(),
    company: z.string(),
    role: z.string(),
    timeframe: z.string(),
    stack: z.array(z.string()),

    // One-line summary shown on cards and in <head> description
    summary: z.string().max(200),

    // Short outcome line shown on the project card (not the full "what I'd do
    // differently" section -- that lives in the body copy)
    outcome: z.string().max(200).optional(),

    // Store / demo link for anything publicly playable, surfaced as a button
    // on the case study. Omit for client work that was never public or has
    // since been delisted -- use `availability` to explain that instead.
    liveUrl: z.string().url().optional(),
    liveLabel: z.string().optional(),

    // Short status line shown next to the live link (e.g. "Delisted 2024")
    availability: z.string().optional(),

    // Two or three words for the project list, e.g. "Android game"
    kind: z.string().optional(),

    // Base path of a real capture, without the -800/-1600 suffix. Omit it when
    // nothing publishable exists and set `coverText` instead: the list then
    // shows that line large rather than a picture pretending to be one.
    cover: z.string().optional(),
    // Show the whole picture on a dark ground instead of cropping (portraits)
    coverFit: z.boolean().default(false),
    coverText: z.string().optional(),

    // Set to lead the case study with the cover, full width. Needs its own alt
    // text. Leave the same picture out of the body copy.
    heroAlt: z.string().optional(),

    // Manual sort order on the projects index (lower = higher)
    order: z.number().default(0),

    // Set true to hide from listings without deleting the file
    draft: z.boolean().default(false),
  }),
});

export const collections = { projects };
