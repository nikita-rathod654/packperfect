import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import {
  ADMIN_COOKIE_NAME,
  getAnySession,
  signSessionToken,
  USER_COOKIE_NAME,
} from "@/lib/auth";

export async function GET() {
  const session = await getAnySession();
  if (!session) {
    return NextResponse.json({ user: null });
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id: session.userId },
      select: {
        id: true,
        username: true,
        fullName: true,
        email: true,
        phone: true,
        companyName: true,
        gstin: true,
        address: true,
        role: true,
        wishlistItems: { select: { productId: true } },
      },
    });
    if (!user) return NextResponse.json({ user: null });
    return NextResponse.json({
      user: {
        ...user,
        wishlistIds: user.wishlistItems.map((w) => w.productId),
      },
    });
  } catch {
    return NextResponse.json({ user: null });
  }
}

export async function PATCH(req: Request) {
  const session = await getAnySession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = await req.json();
    const existing = await prisma.user.findUnique({
      where: { id: session.userId },
    });
    if (!existing) {
      return NextResponse.json({ error: "Account not found." }, { status: 404 });
    }

    let nextUsername: string | undefined;
    if (body.username !== undefined) {
      const cleaned = String(body.username).trim().toLowerCase();
      if (cleaned.length < 3 || !/^[a-z0-9_.-]+$/.test(cleaned)) {
        return NextResponse.json(
          {
            error:
              "Username must be at least 3 characters and contain only letters, numbers, '.', '_' or '-'.",
          },
          { status: 400 }
        );
      }
      if (cleaned !== existing.username) {
        const conflict = await prisma.user.findFirst({
          where: { username: cleaned, NOT: { id: existing.id } },
        });
        if (conflict) {
          return NextResponse.json(
            { error: "This username is already taken. Please choose another." },
            { status: 409 }
          );
        }
        nextUsername = cleaned;
      }
    }

    let nextPasswordHash: string | undefined;
    if (body.newPassword !== undefined && String(body.newPassword).length > 0) {
      const currentPassword = String(body.currentPassword || "");
      const newPassword = String(body.newPassword || "");
      if (!currentPassword) {
        return NextResponse.json(
          { error: "Please enter your current password to set a new password." },
          { status: 400 }
        );
      }
      const valid = await bcrypt.compare(currentPassword, existing.passwordHash);
      if (!valid) {
        return NextResponse.json(
          { error: "Current password is incorrect." },
          { status: 400 }
        );
      }
      if (newPassword.length < 6) {
        return NextResponse.json(
          { error: "New password must be at least 6 characters long." },
          { status: 400 }
        );
      }
      nextPasswordHash = await bcrypt.hash(newPassword, 10);
    }

    const updated = await prisma.user.update({
      where: { id: session.userId },
      data: {
        username: nextUsername,
        passwordHash: nextPasswordHash,
        fullName: body.fullName ? String(body.fullName).trim() : undefined,
        email: body.email !== undefined ? String(body.email).trim() || null : undefined,
        phone: body.phone !== undefined ? String(body.phone).trim() || null : undefined,
        companyName:
          body.companyName !== undefined ? String(body.companyName).trim() || null : undefined,
        gstin:
          body.gstin !== undefined
            ? String(body.gstin).trim().toUpperCase() || null
            : undefined,
        address: body.address !== undefined ? String(body.address).trim() || null : undefined,
      },
      select: {
        id: true,
        username: true,
        fullName: true,
        email: true,
        phone: true,
        companyName: true,
        gstin: true,
        address: true,
        role: true,
      },
    });

    const token = await signSessionToken({
      userId: updated.id,
      username: updated.username,
      fullName: updated.fullName,
      role: updated.role === "ADMIN" ? "ADMIN" : "CUSTOMER",
    });

    const res = NextResponse.json({ user: updated });
    res.cookies.set(USER_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    if (updated.role === "ADMIN") {
      res.cookies.set(ADMIN_COOKIE_NAME, token, {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 7,
      });
    }
    return res;
  } catch (err) {
    console.error("Update profile error:", err);
    return NextResponse.json({ error: "Failed to update account." }, { status: 500 });
  }
}
