import crypto from "crypto";

 export function generateSecureString(length: number): string {
    const alphanumeric = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz01234567890";
    const values = crypto.getRandomValues(new Uint8Array(length));
    return values.reduce((acc, x) => acc + alphanumeric[x % alphanumeric.length], "")
}

 async function hashSha256(str: string): Promise<string> {
    const encoder = new TextEncoder();
    const data = encoder.encode(str);
    const buffer = await crypto.subtle.digest("SHA-256", data);
    return btoa(String.fromCharCode(...new Uint8Array(buffer)));
}

 async function base64Encode(str: string): Promise<string> {
     return str.replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
}

export async function generateCodeChallenge(): Promise<{
    codeChallenge: string;
    codeVerifier: string;
}> {
    const codeVerifier = generateSecureString(64);
    const hashed = await hashSha256(codeVerifier);
    return {
        codeChallenge: await base64Encode(hashed),
        codeVerifier,
    };
}
