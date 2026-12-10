import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations"
  },
  datasource: {
    // Use conexão direta para executar migrations; a API usa DATABASE_URL.
    url: process.env["DIRECT_URL"] ?? process.env["DATABASE_URL"]
  }
});
