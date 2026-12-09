import { prisma } from "./prisma";

interface AuditInput {
  actorId?: string | null;
  actorEmail: string;
  action: string;
  entityType: string;
  entityId?: string | null;
  summary: string;
  previousData?: unknown;
  newData?: unknown;
  ipAddress?: string | null;
}

export async function logAudit(input: AuditInput) {
  try {
    await prisma.auditLog.create({
      data: {
        actorId: input.actorId ?? null,
        actorEmail: input.actorEmail,
        action: input.action,
        entityType: input.entityType,
        entityId: input.entityId ?? null,
        summary: input.summary,
        previousData: input.previousData
          ? JSON.stringify(input.previousData)
          : null,
        newData: input.newData ? JSON.stringify(input.newData) : null,
        ipAddress: input.ipAddress ?? null,
      },
    });
  } catch (err) {
    console.error("Failed to write immutable audit log:", err);
  }
}
