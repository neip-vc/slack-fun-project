import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { sseManager } from "@/lib/sse";

export async function GET(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const channelId = req.nextUrl.searchParams.get("channelId");
  const parentId = req.nextUrl.searchParams.get("parentId");
  const cursor = req.nextUrl.searchParams.get("cursor");
  const limit = 50;

  if (!channelId) {
    return NextResponse.json({ error: "channelId is required" }, { status: 400 });
  }

  const where: Record<string, unknown> = { channelId };

  if (parentId) {
    where.parentId = parentId;
  } else {
    where.parentId = null;
  }

  if (cursor) {
    where.createdAt = { lt: new Date(cursor) };
  }

  const messages = await prisma.message.findMany({
    where,
    include: {
      user: { select: { id: true, name: true, avatar: true, status: true } },
      reactions: {
        include: { user: { select: { id: true, name: true } } },
      },
      _count: { select: { replies: true } },
    },
    orderBy: { createdAt: "desc" },
    take: limit + 1,
  });

  const hasMore = messages.length > limit;
  if (hasMore) messages.pop();

  return NextResponse.json({
    messages: messages.reverse(),
    hasMore,
    nextCursor: hasMore ? messages[0]?.createdAt?.toISOString() : null,
  });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { content, channelId, parentId } = await req.json();

  if (!content?.trim() || !channelId) {
    return NextResponse.json({ error: "Content and channelId are required" }, { status: 400 });
  }

  const message = await prisma.message.create({
    data: {
      content: content.trim(),
      userId: user.id,
      channelId,
      parentId: parentId || null,
    },
    include: {
      user: { select: { id: true, name: true, avatar: true, status: true } },
      reactions: {
        include: { user: { select: { id: true, name: true } } },
      },
      _count: { select: { replies: true } },
    },
  });

  sseManager.broadcast(channelId, "new_message", message);

  return NextResponse.json({ message }, { status: 201 });
}
