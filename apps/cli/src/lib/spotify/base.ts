import z from "zod";

export const baseSpotifySchema = z.object({
    id: z.string(),
    name: z.string(),
    uri: z.string(),
    type: z.string(),
    href: z.url(),
});

export type BaseSpotifyObject = z.infer<typeof baseSpotifySchema>;
