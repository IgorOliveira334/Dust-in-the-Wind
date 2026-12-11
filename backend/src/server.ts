import { app } from "./app.js";
import { env } from "./config/env.js";
import { prisma } from "./lib/prisma.js";

const server = app.listen(env.PORT, "0.0.0.0", () => {
  console.log(`API Dust in the Wind iniciada na porta ${env.PORT}`);
});

let shuttingDown = false;

async function shutdown(signal: string, exitCode = 0) {
  if (shuttingDown) return;
  shuttingDown = true;

  console.log(`Recebido ${signal}. Encerrando servidor...`);

  // Se houver conexões presas, não deixa o processo pendurado para sempre.
  const forceExit = setTimeout(() => {
    console.error("Encerramento forçado após 10 segundos.");
    process.exit(1);
  }, 10_000);
  forceExit.unref();

  server.close(async () => {
    await prisma.$disconnect().catch(() => undefined);
    process.exit(exitCode);
  });
}

process.on("SIGTERM", () => void shutdown("SIGTERM"));
process.on("SIGINT", () => void shutdown("SIGINT"));

process.on("unhandledRejection", (reason) => {
  console.error(
    "Promise rejeitada sem tratamento:",
    reason instanceof Error ? reason.message : "motivo desconhecido"
  );
  void shutdown("unhandledRejection", 1);
});
