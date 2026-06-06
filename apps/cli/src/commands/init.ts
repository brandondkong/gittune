import { Command } from "commander";
import { makeAuthenticatedRequest, retrieveAccessTokenOrchestrator } from "../lib/auth/auth";
import { getPlaylistDetails } from "../lib/spotify/playlist";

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
            return;
        }

        const playlist = await getPlaylistDetails(playlistId);
        if (!playlist.ok) {
            console.error(playlist.reason);
            return;
        }
        console.log(playlist.data.items);
    })

export default initCommand;
