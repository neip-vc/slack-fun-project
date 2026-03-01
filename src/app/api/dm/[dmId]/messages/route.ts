import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { sseManager } from "@/lib/sse";

export async function GET(req: NextRequest, { params }: { params: Promise<{ dmId: string }> }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { dmId } = await params;

  const messages = await prisma.message.findMany({
    where: { dmId, parentId: null },
    include: {
      user: { select: { id: true, name: true, avatar: true, status: true } },
      reactions: {
        include: { user: { select: { id: true, name: true } } },
      },
      _count: { select: { replies: true } },
    },
    orderBy: { createdAt: "asc" },
    take: 100,
  });

  return NextResponse.json({ messages });
}

export async function POST(req: Request, { params }: { params: Promise<{ dmId: string }> }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { dmId } = await params;
  const { content } = await req.json();

  if (!content?.trim()) {
    return NextResponse.json({ error: "Content is required" }, { status: 400 });
  }

  const message = await prisma.message.create({
    data: {
      content: content.trim(),
      userId: user.id,
      dmId,
    },
    include: {
      user: { select: { id: true, name: true, avatar: true, status: true } },
      reactions: {
        include: { user: { select: { id: true, name: true } } },
      },
      _count: { select: { replies: true } },
    },
  });

  sseManager.broadcastAll("new_dm_message", { ...message, dmId });

  return NextResponse.json({ message }, { status: 201 });
}
