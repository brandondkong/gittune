import z, { prettifyError } from "zod";
import { SPOTIFY_CLIENT_ID } from "../constants";
import { err, ok, Result } from "../result";
import { homedir } from "node:os";
import { join } from "node:path";
import { writeFile, mkdir, readFile, access, constants } from "node:fs/promises";

const folderDirectory = join(homedir(), ".gittune");
const authFile = join(folderDirectory, ".auth.json");

const accessTokenResponsePayloadSchema = z.object({
    access_token: z.string(),
    token_type: z.literal("Bearer"),
    scope: z.string(),
    expires_in: z.int(),
    refresh_token: z.string(),
});

export type AccessTokenResponsePayload = z.infer<typeof accessTokenResponsePayloadSchema>;

async function retrieveTokenFromApi(headers: RequestInit): Promise<Result<AccessTokenResponsePayload>> {
    const res = await fetch("https://accounts.spotify.com/api/token", headers);
    const resPayload = await res.json();
    if (!res.ok) {
        if (resPayload.error && resPayload.error_description) {
            return err(resPayload.error_description);
        }
        else {
            return err("Something went wrong");
        }
    }

    const parsedRes = accessTokenResponsePayloadSchema.safeParse(resPayload);
    if (!parsedRes.success) {
        return err(z.prettifyError(parsedRes.error));
    }
    // transform the data so expires_in is the Epoch time
    parsedRes.data.expires_in = Math.floor(Date.now() / 1000) + parsedRes.data.expires_in;

    const saveRes = await saveTokenToFile(parsedRes.data);
    if (!saveRes.ok) {
        return saveRes;
    }

    return ok(parsedRes.data);
}

export async function exchangeCodeForAccessToken({ code, redirectUri, codeVerifier }: {
    code: string;
    redirectUri: string;
    codeVerifier: string;
}): Promise<Result<AccessTokenResponsePayload>> {
    const headers: RequestInit = {
       method: "POST",
       headers: {
           "Content-Type": "application/x-www-form-urlencoded",
       },
       body: new URLSearchParams({
            grant_type: "authorization_code",
            code,
            redirect_uri: redirectUri,
            code_verifier: codeVerifier,
            client_id: SPOTIFY_CLIENT_ID,
       }),
    };
    return retrieveTokenFromApi(headers);
}

export async function saveTokenToFile(token: AccessTokenResponsePayload): Promise<Result<undefined>> {
    await mkdir(folderDirectory, { recursive: true });

    try {
        await writeFile(authFile, JSON.stringify(token));
        return ok(undefined);
    } 
    catch {
        return err(`Failed to write to file ${authFile.toString()}`);
    }
}

export async function getFieldFromAuthFile<K extends keyof AccessTokenResponsePayload>(field: K): Promise<Result<AccessTokenResponsePayload[K]>> {
    try {
        const file = await readFile(authFile, "utf-8"); 
        const parsed = accessTokenResponsePayloadSchema.safeParse(JSON.parse(file));
        if (parsed.success) {
            return ok(parsed.data[field]);
        }
        else {
            return err(prettifyError(parsed.error));
        }
    }
    catch (e) {
        if (e instanceof Error) {
            return err(e.message);
        }
        else {
            return err("Failed to retrieve access token from file")
        }
    }
}

export async function refreshAccessToken(): Promise<Result<AccessTokenResponsePayload>> {
    const refreshToken = await getFieldFromAuthFile("refresh_token");
    if (!refreshToken.ok) {
        return err("Failed to retrieve refresh token");
    }

    const headers: RequestInit = {
       method: "POST",
       headers: {
           "Content-Type": "application/x-www-form-urlencoded",
       },
       body: new URLSearchParams({
            grant_type: "refresh_token",
            refresh_token: refreshToken.data,        
            client_id: SPOTIFY_CLIENT_ID,
       }),
    }

    return retrieveTokenFromApi(headers);
}

export async function getAccessToken(): Promise<Result<string>> {
    return getFieldFromAuthFile("access_token");
}

export async function authFileExists(): Promise<boolean> {
    try {
        await access(authFile, constants.F_OK);
        return true;
    }
    catch {
        return false;
    }
}

export async function isAccessTokenExpired(): Promise<boolean> {
    const expiresIn = await getFieldFromAuthFile("expires_in");
    if (!expiresIn.ok) {
        return true;
    }

    return Math.floor(Date.now() / 1000) > expiresIn.data;
}

export async function isAuthenticated(): Promise<boolean> {
    return await authFileExists() && !(await isAccessTokenExpired());
}
