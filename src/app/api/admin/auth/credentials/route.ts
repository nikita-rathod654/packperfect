import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import {
  ADMIN_COOKIE_NAME,
  getAdminSession,
  signSessionToken,
  USER_COOKIE_NAME,
} from "@/lib/auth";

export async function PATCH(req: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const currentPassword = String(body.currentPassword || "");
    const rawUsername = body.username !== undefined ? String(body.username).trim().toLowerCase() : undefined;
    const rawFullName = body.fullName !== undefined ? String(body.fullName).trim() : undefined;
    const newPassword = body.newPassword !== undefined ? String(body.newPassword) : "";

    const existing = await prisma.user.findUnique({ where: { id: session.userId } });
    if (!existing || existing.role !== "ADMIN") {
      return NextResponse.json({ error: "Admin account not found." }, { status: 404 });
    }

    if (!currentPassword) {
      return NextResponse.json(
        { error: "Current password is required to update admin credentials." },
        { status: 400 }
      );
    }

    const valid = await bcrypt.compare(currentPassword, existing.passwordHash);
    if (!valid) {
      return NextResponse.json({ error: "Current password is incorrect." }, { status: 400 });
    }

    let nextUsername: string | undefined;
    if (rawUsername !== undefined && rawUsername !== existing.username) {
      if (rawUsername.length < 3 || !/^[a-z0-9_.-]+$/.test(rawUsername)) {
        return NextResponse.json(
          {
            error:
              "Username must be at least 3 characters and contain only letters, numbers, '.', '_' or '-'.",
          },
          { status: 400 }
        );
      }
      const conflict = await prisma.user.findFirst({
        where: { username: rawUsername, NOT: { id: existing.id } },
      });
      if (conflict) {
        return NextResponse.json(
          { error: "That username is already in use by another account." },
          { status: 409 }
        );
      }
      nextUsername = rawUsername;
    }

    let nextPasswordHash: string | undefined;
    if (newPassword.length > 0) {
      if (newPassword.length < 6) {
        return NextResponse.json(
          { error: "New password must be at least 6 characters long." },
          { status: 400 }
        );
      }
      nextPasswordHash = await bcrypt.hash(newPassword, 10);
    }

    const updated = await prisma.user.update({
      where: { id: existing.id },
      data: {
        username: nextUsername,
        fullName: rawFullName || undefined,
        passwordHash: nextPasswordHash,
      },
      select: {
        id: true,
        username: true,
        fullName: true,
        role: true,
      },
    });

    const token = await signSessionToken({
      userId: updated.id,
      username: updated.username,
      fullName: updated.fullName,
      role: "ADMIN",
    });

    const res = NextResponse.json({ admin: updated });
    res.cookies.set(ADMIN_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    res.cookies.set(USER_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch (err) {
    console.error("Admin credentials update error:", err);
    return NextResponse.json({ error: "Failed to update admin credentials." }, { status: 500 });
  }
}
