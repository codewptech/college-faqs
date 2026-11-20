import { isDeepStrictEqual } from "node:util";
import type { Prisma, PrismaClient } from "@prisma/client";
import type { ValidatedSubmission } from "../../shared/submission-contracts.ts";
import { getPrisma } from "./prisma.ts";
import { mapSubmission } from "./submission-mapping.ts";

type StoredContact = ReturnType<typeof mapSubmission>;
type StoredRecord = StoredContact & { id: string; createdAt: Date };
type CreateData = Omit<StoredContact, "email" | "details"> & {
  email?: string;
  details: Prisma.InputJsonObject;
  idempotencyKey: string;
};
export type SubmissionDelegate = {
  create(args: { data: CreateData }): Promise<StoredRecord>;
  findUnique(args: {
    where: { idempotencyKey: string };
  }): Promise<StoredRecord | null>;
};

const enquiryModels = {
  mba_mentor: "mbaMentorEnquiry",
  mba_predictor: "mbaPredictorEnquiry",
  mba_application: "mbaApplicationEnquiry",
  mba_start: "mbaStartEnquiry",
  mba_gdpi: "mbaGdpiEnquiry",
  engineering_enquiry: "engineeringEnquiry",
  study_abroad_profile: "studyAbroadProfileEnquiry",
  study_abroad_mentor: "studyAbroadMentorEnquiry",
} as const satisfies Record<ValidatedSubmission["form"], keyof PrismaClient>;

/** The unique DB key arbitrates concurrent retries, across processes/restarts. */
export async function saveWithDelegate(
  delegate: SubmissionDelegate,
  value: ValidatedSubmission,
  idempotencyKey: string,
) {
  const mapped = mapSubmission(value);
  let record: StoredRecord;
  try {
    record = await delegate.create({
      data: {
        name: mapped.name,
        mobile: mapped.mobile,
        ...(mapped.email !== null ? { email: mapped.email } : {}),
        details: mapped.details as Prisma.InputJsonObject,
        idempotencyKey,
      },
    });
  } catch (error) {
    if (
      !error ||
      typeof error !== "object" ||
      !("code" in error) ||
      error.code !== "P2002"
    )
      throw error;
    const previous = await delegate.findUnique({ where: { idempotencyKey } });
    if (!previous) throw error;
    const { name, mobile, email, details } = previous;
    if (!isDeepStrictEqual({ name, mobile, email, details }, mapped)) {
      throw Object.assign(new Error("Request key already used."), {
        code: "IDEMPOTENCY_CONFLICT",
      });
    }
    record = previous;
  }
  return { id: record.id, createdAt: record.createdAt.toISOString() };
}

export async function persistSubmission(
  value: ValidatedSubmission,
  idempotencyKey: string,
) {
  const prisma = await getPrisma();
  // Only a validated form selects a model from the explicit allowlist.
  const delegate = prisma[enquiryModels[value.form]];
  return saveWithDelegate(
    delegate as unknown as SubmissionDelegate,
    value,
    idempotencyKey,
  );
}
