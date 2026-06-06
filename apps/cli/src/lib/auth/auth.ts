const SPOTIFY_CLIENT_ID = "68db2e7feaaa48b896cb25c551493d2e";

export function ensureAuth(): boolean {
    return false;
}

export function getSpotifyAuthorizationUrl({ code, state, redirectUri }: {
    code: string;
    state: string;
    redirectUri: string;
}): URL {
    const params = {
        client_id: SPOTIFY_CLIENT_ID,
        state: state,
        response_type: "code",
        scope: "user-read-private playlist-read-private",
        code_challenge_method: "S256",
        code_challenge: code,
        redirect_uri: redirectUri,

    }
    const baseUrl = new URL("https://accounts.spotify.com/authorize");
    baseUrl.search = new URLSearchParams(params).toString();
    return baseUrl;
}
