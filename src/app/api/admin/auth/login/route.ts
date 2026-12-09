import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { ensureBootstrapped } from "@/lib/bootstrap";
import {
  verifyPassword,
  signSessionToken,
  getSessionCookieConfig,
  checkRateLimit,
  type AdminRole,
} from "@/lib/auth";
import { logAudit } from "@/lib/audit";

const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(6),
});

export async function POST(req: NextRequest) {
  await ensureBootstrapped();
  const ip = req.headers.get("x-forwarded-for") || "local";

  if (!checkRateLimit(`admin-login:${ip}`, 10, 60_000)) {
    return NextResponse.json(
      { error: "Too many login attempts. Please try again in a minute." },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Valid email and password are required." },
        { status: 400 }
      );
    }

    const user = await prisma.adminUser.findUnique({
      where: { email: parsed.data.email.toLowerCase() },
    });

    if (!user || !user.isActive || !verifyPassword(parsed.data.password, user.passwordHash)) {
      await logAudit({
        actorEmail: parsed.data.email,
        action: "ADMIN_LOGIN_FAILED",
        entityType: "AdminUser",
        summary: `Failed login attempt for ${parsed.data.email}`,
        ipAddress: ip,
      });
      return NextResponse.json(
        { error: "Invalid credentials or inactive account." },
        { status: 401 }
      );
    }

    await prisma.adminUser.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    const token = signSessionToken({
      userId: user.id,
      email: user.email,
      name: user.name,
      role: user.role as AdminRole,
    });

    await logAudit({
      actorId: user.id,
      actorEmail: user.email,
      action: "ADMIN_LOGIN_SUCCESS",
      entityType: "AdminUser",
      entityId: user.id,
      summary: `Admin ${user.email} (${user.role}) signed in`,
      ipAddress: ip,
    });

    const res = NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    });
    const isHttps =
      req.nextUrl.protocol === "https:" ||
      req.headers.get("x-forwarded-proto") === "https";
    res.cookies.set(getSessionCookieConfig(token, isHttps));
    return res;
  } catch (err) {
    console.error("Admin login error:", err);
    return NextResponse.json({ error: "Login failed." }, { status: 500 });
  }
}
