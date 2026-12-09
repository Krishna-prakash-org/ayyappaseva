import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { AuthError, hashPassword, requireAdmin } from "@/lib/auth";
import { logAudit } from "@/lib/audit";

type Resource =
  | "milestone"
  | "pooja"
  | "event"
  | "gallery"
  | "trustMember"
  | "announcement"
  | "review"
  | "irumudiEnquiry"
  | "annadanamSponsorship"
  | "contactEnquiry"
  | "setting"
  | "adminUser";

export async function POST(req: NextRequest) {
  try {
    const session = await requireAdmin();
    const body = await req.json();
    const { resource, action, id, data } = body as {
      resource: Resource;
      action: "CREATE" | "UPDATE" | "DELETE";
      id?: string;
      data?: Record<string, unknown>;
    };

    // Role enforcement for sensitive resources
    if (resource === "adminUser" && session.role !== "SUPER_ADMIN") {
      throw new AuthError("Only SUPER_ADMIN can manage admin users.", 403);
    }
    if (
      resource === "setting" &&
      data?.category === "BANK" &&
      !["SUPER_ADMIN", "TREASURER"].includes(session.role)
    ) {
      throw new AuthError("Only SUPER_ADMIN or TREASURER can update bank settings.", 403);
    }

    let result: unknown = null;

    if (resource === "milestone") {
      if (action === "CREATE") {
        result = await prisma.constructionMilestone.create({
          data: {
            title: String(data?.title || ""),
            titleTe: String(data?.titleTe || data?.title || ""),
            description: String(data?.description || ""),
            descriptionTe: String(data?.descriptionTe || data?.description || ""),
            stage: String(data?.stage || "ONGOING"),
            progressPercent: Number(data?.progressPercent || 0),
            targetAmount: Number(data?.targetAmount || 0),
            spentAmount: Number(data?.spentAmount || 0),
            targetDate: data?.targetDate ? String(data.targetDate) : null,
            completedDate: data?.completedDate ? String(data.completedDate) : null,
            photoUrl: data?.photoUrl ? String(data.photoUrl) : null,
            displayOrder: Number(data?.displayOrder || 0),
            isDemo: Boolean(data?.isDemo),
          },
        });
      } else if (action === "UPDATE" && id) {
        result = await prisma.constructionMilestone.update({
          where: { id },
          data: {
            title: data?.title !== undefined ? String(data.title) : undefined,
            titleTe: data?.titleTe !== undefined ? String(data.titleTe) : undefined,
            description:
              data?.description !== undefined ? String(data.description) : undefined,
            descriptionTe:
              data?.descriptionTe !== undefined
                ? String(data.descriptionTe)
                : undefined,
            stage: data?.stage !== undefined ? String(data.stage) : undefined,
            progressPercent:
              data?.progressPercent !== undefined
                ? Number(data.progressPercent)
                : undefined,
            targetAmount:
              data?.targetAmount !== undefined
                ? Number(data.targetAmount)
                : undefined,
            spentAmount:
              data?.spentAmount !== undefined ? Number(data.spentAmount) : undefined,
            photoUrl: data?.photoUrl !== undefined ? String(data.photoUrl) : undefined,
            isDemo: data?.isDemo !== undefined ? Boolean(data.isDemo) : undefined,
          },
        });
      } else if (action === "DELETE" && id) {
        result = await prisma.constructionMilestone.delete({ where: { id } });
      }
    } else if (resource === "pooja") {
      if (action === "CREATE") {
        result = await prisma.pooja.create({
          data: {
            name: String(data?.name || ""),
            nameTe: String(data?.nameTe || data?.name || ""),
            scheduleLabel: String(data?.scheduleLabel || ""),
            scheduleLabelTe: String(data?.scheduleLabelTe || data?.scheduleLabel || ""),
            timing: String(data?.timing || ""),
            timingTe: String(data?.timingTe || data?.timing || ""),
            description: String(data?.description || ""),
            descriptionTe: String(data?.descriptionTe || data?.description || ""),
            sevaAmount: data?.sevaAmount ? Number(data.sevaAmount) : null,
            category: String(data?.category || "DAILY"),
            isTentative: data?.isTentative !== undefined ? Boolean(data.isTentative) : true,
            isActive: true,
            isDemo: Boolean(data?.isDemo),
          },
        });
      } else if (action === "UPDATE" && id) {
        result = await prisma.pooja.update({
          where: { id },
          data: {
            name: data?.name !== undefined ? String(data.name) : undefined,
            nameTe: data?.nameTe !== undefined ? String(data.nameTe) : undefined,
            timing: data?.timing !== undefined ? String(data.timing) : undefined,
            timingTe: data?.timingTe !== undefined ? String(data.timingTe) : undefined,
            sevaAmount:
              data?.sevaAmount !== undefined
                ? data.sevaAmount
                  ? Number(data.sevaAmount)
                  : null
                : undefined,
            isTentative:
              data?.isTentative !== undefined ? Boolean(data.isTentative) : undefined,
            isActive: data?.isActive !== undefined ? Boolean(data.isActive) : undefined,
          },
        });
      } else if (action === "DELETE" && id) {
        result = await prisma.pooja.delete({ where: { id } });
      }
    } else if (resource === "event") {
      if (action === "CREATE") {
        result = await prisma.event.create({
          data: {
            title: String(data?.title || ""),
            titleTe: String(data?.titleTe || data?.title || ""),
            eventDate: new Date(String(data?.eventDate || new Date().toISOString())),
            timeLabel: String(data?.timeLabel || ""),
            timeLabelTe: String(data?.timeLabelTe || data?.timeLabel || ""),
            description: String(data?.description || ""),
            descriptionTe: String(data?.descriptionTe || data?.description || ""),
            category: String(data?.category || "FESTIVAL"),
            posterUrl: data?.posterUrl ? String(data.posterUrl) : null,
            contactInfo: data?.contactInfo ? String(data.contactInfo) : null,
            isTentative: data?.isTentative !== undefined ? Boolean(data.isTentative) : true,
            isFeatured: Boolean(data?.isFeatured),
            isDemo: Boolean(data?.isDemo),
          },
        });
      } else if (action === "UPDATE" && id) {
        result = await prisma.event.update({
          where: { id },
          data: {
            title: data?.title !== undefined ? String(data.title) : undefined,
            titleTe: data?.titleTe !== undefined ? String(data.titleTe) : undefined,
            eventDate: data?.eventDate ? new Date(String(data.eventDate)) : undefined,
            timeLabel: data?.timeLabel !== undefined ? String(data.timeLabel) : undefined,
            timeLabelTe:
              data?.timeLabelTe !== undefined ? String(data.timeLabelTe) : undefined,
            isTentative:
              data?.isTentative !== undefined ? Boolean(data.isTentative) : undefined,
          },
        });
      } else if (action === "DELETE" && id) {
        result = await prisma.event.delete({ where: { id } });
      }
    } else if (resource === "gallery") {
      if (action === "CREATE") {
        result = await prisma.galleryItem.create({
          data: {
            title: String(data?.title || ""),
            titleTe: String(data?.titleTe || data?.title || ""),
            caption: data?.caption ? String(data.caption) : null,
            captionTe: data?.captionTe ? String(data.captionTe) : null,
            category: String(data?.category || "TEMPLE"),
            mediaType: String(data?.mediaType || "IMAGE"),
            mediaUrl: String(data?.mediaUrl || ""),
            thumbnailUrl: data?.thumbnailUrl ? String(data.thumbnailUrl) : null,
            isDemo: Boolean(data?.isDemo),
            isPublished: true,
          },
        });
      } else if (action === "DELETE" && id) {
        result = await prisma.galleryItem.delete({ where: { id } });
      }
    } else if (resource === "trustMember") {
      if (action === "CREATE") {
        result = await prisma.trustMember.create({
          data: {
            fullName: String(data?.fullName || ""),
            fullNameTe: String(data?.fullNameTe || data?.fullName || ""),
            designation: String(data?.designation || ""),
            designationTe: String(data?.designationTe || data?.designation || ""),
            bio: String(data?.bio || ""),
            bioTe: String(data?.bioTe || data?.bio || ""),
            photoUrl: data?.photoUrl ? String(data.photoUrl) : null,
            phone: data?.phone ? String(data.phone) : null,
            email: data?.email ? String(data.email) : null,
            showContact: Boolean(data?.showContact),
            displayOrder: Number(data?.displayOrder || 0),
            isDemo: Boolean(data?.isDemo),
          },
        });
      } else if (action === "UPDATE" && id) {
        result = await prisma.trustMember.update({
          where: { id },
          data: {
            fullName: data?.fullName !== undefined ? String(data.fullName) : undefined,
            fullNameTe:
              data?.fullNameTe !== undefined ? String(data.fullNameTe) : undefined,
            designation:
              data?.designation !== undefined ? String(data.designation) : undefined,
            designationTe:
              data?.designationTe !== undefined
                ? String(data.designationTe)
                : undefined,
            bio: data?.bio !== undefined ? String(data.bio) : undefined,
            bioTe: data?.bioTe !== undefined ? String(data.bioTe) : undefined,
            photoUrl: data?.photoUrl !== undefined ? String(data.photoUrl) : undefined,
            phone: data?.phone !== undefined ? String(data.phone) : undefined,
            email: data?.email !== undefined ? String(data.email) : undefined,
            showContact:
              data?.showContact !== undefined ? Boolean(data.showContact) : undefined,
            isDemo: data?.isDemo !== undefined ? Boolean(data.isDemo) : undefined,
          },
        });
      } else if (action === "DELETE" && id) {
        result = await prisma.trustMember.delete({ where: { id } });
      }
    } else if (resource === "announcement") {
      if (action === "CREATE") {
        result = await prisma.announcement.create({
          data: {
            title: String(data?.title || ""),
            titleTe: String(data?.titleTe || data?.title || ""),
            body: String(data?.body || ""),
            bodyTe: String(data?.bodyTe || data?.body || ""),
            category: String(data?.category || "ANNOUNCEMENT"),
            linkUrl: data?.linkUrl ? String(data.linkUrl) : null,
            priority: Number(data?.priority || 5),
            isActive: true,
          },
        });
      } else if (action === "UPDATE" && id) {
        result = await prisma.announcement.update({
          where: { id },
          data: {
            isActive: data?.isActive !== undefined ? Boolean(data.isActive) : undefined,
            title: data?.title !== undefined ? String(data.title) : undefined,
            titleTe: data?.titleTe !== undefined ? String(data.titleTe) : undefined,
          },
        });
      } else if (action === "DELETE" && id) {
        result = await prisma.announcement.delete({ where: { id } });
      }
    } else if (resource === "review") {
      if (action === "UPDATE" && id) {
        result = await prisma.review.update({
          where: { id },
          data: { isApproved: Boolean(data?.isApproved) },
        });
      } else if (action === "DELETE" && id) {
        result = await prisma.review.delete({ where: { id } });
      }
    } else if (resource === "irumudiEnquiry" && action === "UPDATE" && id) {
      result = await prisma.irumudiEnquiry.update({
        where: { id },
        data: { status: String(data?.status || "CONTACTED") },
      });
    } else if (resource === "annadanamSponsorship" && action === "UPDATE" && id) {
      result = await prisma.annadanamSponsorship.update({
        where: { id },
        data: { status: String(data?.status || "CONTACTED") },
      });
    } else if (resource === "contactEnquiry" && action === "UPDATE" && id) {
      result = await prisma.contactEnquiry.update({
        where: { id },
        data: {
          status: String(data?.status || "RESOLVED"),
          adminNotes: data?.adminNotes ? String(data.adminNotes) : undefined,
        },
      });
    } else if (resource === "setting" && action === "UPDATE") {
      const entries = (data?.entries as Array<{ key: string; value: string }>) || [];
      const updatedList = [];
      for (const item of entries) {
        const up = await prisma.siteSetting.upsert({
          where: { key: item.key },
          update: { value: item.value, updatedById: session.userId },
          create: {
            key: item.key,
            value: item.value,
            label: item.key,
            category: String(data?.category || "GENERAL"),
            updatedById: session.userId,
          },
        });
        updatedList.push(up);
      }
      result = updatedList;
    } else if (resource === "adminUser") {
      if (action === "CREATE") {
        result = await prisma.adminUser.create({
          data: {
            email: String(data?.email || "").toLowerCase(),
            name: String(data?.name || ""),
            passwordHash: hashPassword(String(data?.password || "ChangeMe@2026")),
            role: String(data?.role || "CONTENT_EDITOR"),
            isActive: true,
          },
          select: { id: true, email: true, name: true, role: true, isActive: true },
        });
      } else if (action === "UPDATE" && id) {
        result = await prisma.adminUser.update({
          where: { id },
          data: {
            role: data?.role ? String(data.role) : undefined,
            isActive: data?.isActive !== undefined ? Boolean(data.isActive) : undefined,
          },
          select: { id: true, email: true, name: true, role: true, isActive: true },
        });
      }
    }

    await logAudit({
      actorId: session.userId,
      actorEmail: session.email,
      action: `${resource.toUpperCase()}_${action}`,
      entityType: resource,
      entityId: id || null,
      summary: `Admin ${action} on ${resource}${id ? ` (${id})` : ""}`,
      newData: data,
    });

    return NextResponse.json({ ok: true, result });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("Admin content error:", err);
    return NextResponse.json(
      { error: "Failed to process admin update." },
      { status: 500 }
    );
  }
}
