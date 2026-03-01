import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const dms = await prisma.directMsg.findMany({
    where: {
      participants: { some: { userId: user.id } },
    },
    include: {
      participants: {
        include: {
          user: { select: { id: true, name: true, avatar: true, status: true } },
        },
      },
      messages: {
        orderBy: { createdAt: "desc" },
        take: 1,
        include: {
          user: { select: { id: true, name: true } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ dms });
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { userId } = await req.json();
  if (!userId) return NextResponse.json({ error: "userId is required" }, { status: 400 });

  // Check for existing DM
  const existingDm = await prisma.directMsg.findFirst({
    where: {
      AND: [
        { participants: { some: { userId: user.id } } },
        { participants: { some: { userId } } },
      ],
    },
    include: {
      participants: {
        include: {
          user: { select: { id: true, name: true, avatar: true, status: true } },
        },
      },
    },
  });

  if (existingDm) return NextResponse.json({ dm: existingDm });

  const dm = await prisma.directMsg.create({
    data: {
      participants: {
        createMany: {
          data: [{ userId: user.id }, { userId }],
        },
      },
    },
    include: {
      participants: {
        include: {
          user: { select: { id: true, name: true, avatar: true, status: true } },
        },
      },
    },
  });

  return NextResponse.json({ dm }, { status: 201 });
}
