import { PrismaClient } from "@prisma/client";

// One pool per Node/Nitro process, including hot reload. Never import from app/.
const databaseGlobal = globalThis as typeof globalThis & {
  collegeFaqsPrisma?: PrismaClient;
};

export async function getPrisma(): Promise<PrismaClient> {
  const datasourceUrl = process.env.DATABASE_URL?.trim();
  if (!datasourceUrl) {
    throw Object.assign(new Error("Database is not configured."), {
      code: "DATABASE_URL_MISSING",
    });
  }
  const prisma = (databaseGlobal.collegeFaqsPrisma ??= new PrismaClient({
    datasourceUrl,
    log: [],
    errorFormat: "minimal",
  }));
  // Connecting explicitly preserves Prisma's initialization code. Once
  // connected, the process-wide client reuses its engine and connection pool.
  await prisma.$connect();
  return prisma;
}
