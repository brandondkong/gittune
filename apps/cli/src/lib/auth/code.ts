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
    return Buffer.from(str).toString("base64url");
}

export async function generateCodeChallenge(): Promise<string> {
    const secureString = generateSecureString(64);
    const hashed = await hashSha256(secureString);
    return base64Encode(hashed);
}
