import z, { prettifyError } from "zod";
import { baseSpotifySchema } from "./base";
import { spotifyItemSchema } from "./item";
import { makeAuthenticatedRequest } from "../auth/auth";
import { err, Result, ok } from "../result";

export const spotifyPlaylistSchema = baseSpotifySchema.extend({
    type: z.literal("playlist"),
    items: spotifyItemSchema,
});

export type SpotifyPlaylist = z.infer<typeof spotifyPlaylistSchema>;

export async function getPlaylistDetails(playlistId: string): Promise<Result<SpotifyPlaylist>> {
   return makeAuthenticatedRequest(async (accessToken) => {
        const res = await fetch(`https://api.spotify.com/v1/playlists/${playlistId}`, {
            method: "GET",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${accessToken}`,
            }
        });
        const body = await res.json();
        if (!res.ok) {
            return err(JSON.stringify(body));
        }
       
        const parsedSchema = spotifyPlaylistSchema.safeParse(body);
        if (!parsedSchema.success) {
            return err((parsedSchema.error.message));
        }
        return ok(parsedSchema.data);
    });
}
