import fs from "node:fs";
import path from "node:path";
import type { Plugin } from "vite";

/**
 * SÓ PARA DESENVOLVIMENTO LOCAL (registrado apenas em vite.config.ts, nunca no build da Vercel).
 * Imita /api/admin-content e /api/admin-upload para testar o painel sem GitHub:
 * nada é gravado em disco, as alterações vivem na memória até reiniciar o servidor.
 * Senha de teste: "dev".
 */
const DEV_PASSWORD = "dev";

function readBody(req: import("node:http").IncomingMessage): Promise<any> {
  return new Promise((resolve) => {
    let raw = "";
    req.on("data", (chunk) => (raw += chunk));
    req.on("end", () => {
      try {
        resolve(JSON.parse(raw || "{}"));
      } catch {
        resolve({});
      }
    });
  });
}

export function adminApiMock(root: string): Plugin {
  const contentPath = path.join(root, "public", "site-content.json");
  let draft: unknown = null;
  let sha = "dev-0";

  return {
    name: "wm-admin-api-mock",
    apply: "serve",
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = (req.url || "").split("?")[0];
        if (req.method !== "POST" || (url !== "/api/admin-content" && url !== "/api/admin-upload")) return next();

        const body = await readBody(req);
        const send = (status: number, payload: unknown) => {
          res.statusCode = status;
          res.setHeader("Content-Type", "application/json");
          res.end(JSON.stringify(payload));
        };

        if (body.password !== DEV_PASSWORD) {
          return send(401, { success: false, message: "Senha incorreta", auth: { maxAttempts: 5, failedAttempts: 1, attemptsRemaining: 4 } });
        }

        if (url === "/api/admin-upload") {
          // Sem GitHub: devolve a própria imagem como endereço.
          return send(200, { success: true, path: body.fileBase64 });
        }

        if (body.action === "login") return send(200, { success: true });

        if (body.action === "load") {
          draft ??= JSON.parse(fs.readFileSync(contentPath, "utf8"));
          return send(200, { success: true, content: draft, sha });
        }

        if (body.action === "save") {
          draft = body.content;
          sha = `dev-${Date.now()}`;
          return send(200, { success: true, sha });
        }

        return send(400, { success: false, message: "Ação desconhecida" });
      });
    },
  };
}
