import open from "open";
import { SPOTIFY_CLIENT_ID } from "../constants";
import { Result, ok } from "../result";
import { authFileExists, exchangeCodeForAccessToken, getFieldFromAuthFile, isAccessTokenExpired, refreshAccessToken } from "./token";
import { generateCodeChallenge, generateSecureString } from "./code";
import { startCallbackServer } from "./server";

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

export async function retrieveAccessTokenOrchestrator(): Promise<Result<string>> {
    if (!(await authFileExists())) {
        // user is new
        const { codeVerifier, codeChallenge } = await generateCodeChallenge();
        const state = generateSecureString(16);
        const redirectUri = "http://127.0.0.1:5544/callback";

        const authUrl = getSpotifyAuthorizationUrl({
            code: codeChallenge,
            redirectUri: redirectUri,
            state,
        })
        await open(authUrl.toString());
        const code = await startCallbackServer(5544, state);

        const accessTokenRes = await exchangeCodeForAccessToken({
            code,
            codeVerifier,
            redirectUri
        });
      
        if (!accessTokenRes.ok) {
            return accessTokenRes;
        }
    }

    if (await isAccessTokenExpired()) {
        // refresh their tokens
        const refreshResult = await refreshAccessToken();
        if (!refreshResult.ok) {
            return refreshResult;
        }
        return ok(refreshResult.data.access_token);
    }
    
    return getFieldFromAuthFile("access_token");
}

export async function makeAuthenticatedRequest<T>(callback: (accessToken: string) => Promise<T>): Promise<T> {
    return new Promise(async (resolve, reject) => {
        const accessToken = await retrieveAccessTokenOrchestrator();
        if (!accessToken.ok) {
            reject("Failed to retrieve access token");
            return;
        }

        try {
            resolve(callback(accessToken.data));
        }
        catch (e) {
            if (e instanceof Error) {
                reject(e.message);
            }
            else {
                reject("Failed to make authenticated request");
            }
        }
    })
}
