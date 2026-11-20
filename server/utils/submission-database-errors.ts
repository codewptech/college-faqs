const databaseCodes = new Set([
  "DATABASE_URL_MISSING",
  "P1000",
  "P1001",
  "P1002",
  "P1003",
  "P1008",
  "P1010",
  "P1011",
  "P1012",
  "P1013",
  "P1017",
  "P2021",
  "P2022",
  "P2024",
  "P2037",
]);

export function submissionErrorCode(error: unknown): string | undefined {
  if (!error || typeof error !== "object") return;
  if ("code" in error && typeof error.code === "string") return error.code;
  if ("errorCode" in error && typeof error.errorCode === "string")
    return error.errorCode;
}

export function databaseFailureReason(error: unknown): string | undefined {
  const code = submissionErrorCode(error);
  if (code && databaseCodes.has(code)) return code;
  if (
    error &&
    typeof error === "object" &&
    "name" in error &&
    error.name === "PrismaClientInitializationError"
  )
    return "PRISMA_INITIALIZATION_FAILED";
}
