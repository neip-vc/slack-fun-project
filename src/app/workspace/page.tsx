import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import WorkspaceClient from "./WorkspaceClient";

export default async function WorkspacePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const channels = await prisma.channel.findMany({
    where: { members: { some: { userId: user.id } } },
    include: { _count: { select: { members: true } } },
    orderBy: { name: "asc" },
  });

  const dms = await prisma.directMsg.findMany({
    where: { participants: { some: { userId: user.id } } },
    include: {
      participants: {
        include: {
          user: { select: { id: true, name: true, avatar: true, status: true } },
        },
      },
      messages: {
        orderBy: { createdAt: "desc" },
        take: 1,
        include: { user: { select: { id: true, name: true } } },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  // Default to first channel
  const defaultChannelId = channels[0]?.id || null;

  return (
    <WorkspaceClient
      initialChannels={JSON.parse(JSON.stringify(channels))}
      initialDms={JSON.parse(JSON.stringify(dms))}
      currentUser={JSON.parse(JSON.stringify(user))}
      defaultChannelId={defaultChannelId}
    />
  );
}
