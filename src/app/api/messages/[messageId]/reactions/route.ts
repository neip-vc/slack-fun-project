import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { sseManager } from "@/lib/sse";

export async function POST(req: Request, { params }: { params: Promise<{ messageId: string }> }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { messageId } = await params;
  const { emoji } = await req.json();

  if (!emoji) return NextResponse.json({ error: "Emoji is required" }, { status: 400 });

  const message = await prisma.message.findUnique({ where: { id: messageId } });
  if (!message) return NextResponse.json({ error: "Message not found" }, { status: 404 });

  // Toggle reaction
  const existing = await prisma.reaction.findUnique({
    where: { userId_messageId_emoji: { userId: user.id, messageId, emoji } },
  });

  if (existing) {
    await prisma.reaction.delete({ where: { id: existing.id } });
  } else {
    await prisma.reaction.create({
      data: { emoji, userId: user.id, messageId },
    });
  }

  // Fetch updated reactions
  const reactions = await prisma.reaction.findMany({
    where: { messageId },
    include: { user: { select: { id: true, name: true } } },
  });

  if (message.channelId) {
    sseManager.broadcast(message.channelId, "reaction_update", { messageId, reactions });
  }

  return NextResponse.json({ reactions });
}
