import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export async function POST(_req: Request, { params }: { params: Promise<{ channelId: string }> }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { channelId } = await params;

  const channel = await prisma.channel.findUnique({ where: { id: channelId } });
  if (!channel) return NextResponse.json({ error: "Channel not found" }, { status: 404 });

  const existing = await prisma.channelMember.findUnique({
    where: { userId_channelId: { userId: user.id, channelId } },
  });

  if (existing) return NextResponse.json({ message: "Already a member" });

  await prisma.channelMember.create({
    data: { userId: user.id, channelId },
  });

  return NextResponse.json({ message: "Joined channel" });
}
