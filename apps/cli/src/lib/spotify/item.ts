import z from "zod";
import { baseSpotifySchema } from "./base";

const artistSchema = baseSpotifySchema.extend({
    type: z.literal("artist"),
});

const trackSchema = baseSpotifySchema.extend({
    type: z.literal("track"),
    artists: z.array(artistSchema),
});

const episodeSchema = baseSpotifySchema.extend({
    type: z.literal("episode"),
})

export const spotifyItemSchema = z.object({
    href: z.url(),
    limit: z.int(),
    next: z.url().nullable(),
    previous: z.url().nullable(),
    total: z.int(),
    items: z.array(z.object({
        item: z.union([trackSchema, episodeSchema]),
    })),
})

export type SpotifyItem = z.infer<typeof spotifyItemSchema>;
