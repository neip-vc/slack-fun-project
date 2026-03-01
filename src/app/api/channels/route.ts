import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { sseManager } from "@/lib/sse";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const channels = await prisma.channel.findMany({
    where: {
      members: { some: { userId: user.id } },
    },
    include: {
      _count: { select: { members: true } },
    },
    orderBy: { name: "asc" },
  });

  return NextResponse.json({ channels });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { name, description, isPrivate } = await req.json();

  if (!name || name.trim().length === 0) {
    return NextResponse.json({ error: "Channel name is required" }, { status: 400 });
  }

  const slugName = name.toLowerCase().replace(/[^a-z0-9-]/g, "-").replace(/-+/g, "-");

  const existing = await prisma.channel.findUnique({ where: { name: slugName } });
  if (existing) {
    return NextResponse.json({ error: "Channel already exists" }, { status: 400 });
  }

  const channel = await prisma.channel.create({
    data: {
      name: slugName,
      description: description || "",
      isPrivate: isPrivate || false,
      members: {
        create: { userId: user.id, role: "admin" },
      },
    },
    include: { _count: { select: { members: true } } },
  });

  sseManager.broadcastAll("channel_created", channel);

  return NextResponse.json({ channel }, { status: 201 });
}
