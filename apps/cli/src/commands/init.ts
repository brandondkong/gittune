import { Command } from "commander";
import { ensureAuth, getSpotifyAuthorizationUrl } from "../lib/auth/auth";
import open from "open";
import { generateCodeChallenge, generateSecureString } from "../lib/auth/code";
import { startCallbackServer } from "../lib/auth/server";

function getPlaylistIdFromUrl(urlString: string): string | undefined {
   try {
       const url = new URL(urlString);
       return url.pathname.split("/").pop();
   } 
   catch {
       return undefined;
   }
}

const initCommand = new Command("init")
    .argument("<spotify-url>", "The link to the spotify playlist to be tracked")
    .action(async (playlistUrl) => {
        const playlistId = getPlaylistIdFromUrl(playlistUrl);
        if (!playlistId) {
            console.error("url %s is not a valid Spotify playlist URL", playlistUrl);
        }
        console.log("Playlist id: %s", playlistId);

        const isAuthenticated = ensureAuth();
        if (!isAuthenticated) {
            const state = generateSecureString(16);
            console.log("Not logged in... Authenticating");
            const authUrl = getSpotifyAuthorizationUrl({
                code: await generateCodeChallenge(),
                redirectUri: "http://127.0.0.1:5544/callback",
                state,
            })
            await open(authUrl.toString());

            const code = await startCallbackServer(5544, state);
            console.log(code);
            return;
        }

        await fetch(`https://api.spotify.com/v1/playlists/${playlistId}`, {
            method: "GET",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${2}`
            }
        });
    })

export default initCommand;
