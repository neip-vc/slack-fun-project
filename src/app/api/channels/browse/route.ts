import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const channels = await prisma.channel.findMany({
    where: { isPrivate: false },
    include: {
      _count: { select: { members: true } },
      members: {
        where: { userId: user.id },
        select: { id: true },
      },
    },
    orderBy: { name: "asc" },
  });

  const result = channels.map((ch) => ({
    ...ch,
    isMember: ch.members.length > 0,
    members: undefined,
  }));

  return NextResponse.json({ channels: result });
}
