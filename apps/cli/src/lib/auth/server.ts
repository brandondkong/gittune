import { createServer } from "node:http"

export async function startCallbackServer(port: number, expectedState: string): Promise<string> {
    return new Promise((resolve, reject) => {
        const server = createServer((req, res) => {
            const url = new URL(req.url ?? "/", `http://127.0.0.1:${port}`);

            if (url.pathname !== "/callback") {
                res.writeHead(404);
                res.end();
                return;
            }

            const code = url.searchParams.get("code");
            const state = url.searchParams.get("state");

            if (!(code && state === expectedState)) {
                res.writeHead(400);
                res.end("Invalid callback");
                reject(new Error("Invalid state or missing code in callback"));
                return; 
            }

            res.writeHead(200, { "content-type": "text/html" });
            server.close();
            resolve(code);
        });

        const timer = setTimeout(() => {
            server.close();
            reject("Server timed out after 5 minutes");
        }, 1000 * 60 * 5);

        server.on("close", () => {
            clearTimeout(timer);
        });

        server.on("error", (err) => {
            clearTimeout(timer);
            reject(err);
        });

        server.listen(port, "127.0.0.1");
    })
}
