"use client";

import { useState, useEffect } from "react";
import Sidebar, { CreateChannelModal, BrowseChannelsModal, StartDmModal } from "@/components/Sidebar";
import ChatArea from "@/components/ChatArea";

interface Channel {
  id: string;
  name: string;
  description?: string;
  isPrivate: boolean;
  _count: { members: number };
}

interface DM {
  id: string;
  participants: Array<{
    user: { id: string; name: string; avatar: string | null; status: string };
  }>;
  messages: Array<{ content: string; user: { name: string } }>;
}

interface User {
  id: string;
  name: string;
  email: string;
  avatar: string | null;
  status: string;
}

interface WorkspaceClientProps {
  initialChannels: Channel[];
  initialDms: DM[];
  currentUser: User;
  defaultChannelId: string | null;
}

export default function WorkspaceClient({
  initialChannels,
  initialDms,
  currentUser,
  defaultChannelId,
}: WorkspaceClientProps) {
  const [channels, setChannels] = useState(initialChannels);
  const [dms, setDms] = useState(initialDms);
  const [activeChannelId, setActiveChannelId] = useState<string | null>(defaultChannelId);
  const [activeDmId, setActiveDmId] = useState<string | null>(null);
  const [showCreateChannel, setShowCreateChannel] = useState(false);
  const [showBrowseChannels, setShowBrowseChannels] = useState(false);
  const [showStartDm, setShowStartDm] = useState(false);

  const activeChannel = channels.find((c) => c.id === activeChannelId);

  const activeDm = dms.find((d) => d.id === activeDmId);
  const dmOtherUser = activeDm?.participants.find(
    (p) => p.user.id !== currentUser.id
  )?.user;

  function handleSelectChannel(channelId: string) {
    setActiveChannelId(channelId);
    setActiveDmId(null);
  }

  function handleSelectDm(dmId: string) {
    setActiveDmId(dmId);
    setActiveChannelId(null);
  }

  function handleChannelCreated(channel: Channel) {
    setChannels((prev) => [...prev, channel].sort((a, b) => a.name.localeCompare(b.name)));
    setActiveChannelId(channel.id);
    setActiveDmId(null);
  }

  function handleChannelJoined(channelId: string) {
    // Refresh channels
    fetch("/api/channels")
      .then((r) => r.json())
      .then((data) => setChannels(data.channels));
    setActiveChannelId(channelId);
    setActiveDmId(null);
  }

  function handleDmCreated(dmId: string) {
    fetch("/api/dm")
      .then((r) => r.json())
      .then((data) => setDms(data.dms));
    setActiveDmId(dmId);
    setActiveChannelId(null);
  }

  // Listen for new channels via SSE
  useEffect(() => {
    const es = new EventSource("/api/sse");
    es.addEventListener("channel_created", () => {
      fetch("/api/channels")
        .then((r) => r.json())
        .then((data) => setChannels(data.channels));
    });
    return () => es.close();
  }, []);

  return (
    <div className="h-screen flex overflow-hidden bg-slack-bg">
      <Sidebar
        channels={channels}
        dms={dms}
        currentUser={currentUser}
        activeChannelId={activeChannelId}
        activeDmId={activeDmId}
        onSelectChannel={handleSelectChannel}
        onSelectDm={handleSelectDm}
        onCreateChannel={() => setShowCreateChannel(true)}
        onBrowseChannels={() => setShowBrowseChannels(true)}
        onStartDm={() => setShowStartDm(true)}
      />

      <ChatArea
        channelId={activeChannelId}
        channelName={
          activeDmId
            ? dmOtherUser?.name || "Direct Message"
            : activeChannel?.name || ""
        }
        channelDescription={activeChannel?.description}
        currentUserId={currentUser.id}
        isDm={!!activeDmId}
        dmId={activeDmId}
      />

      {showCreateChannel && (
        <CreateChannelModal
          onClose={() => setShowCreateChannel(false)}
          onCreated={handleChannelCreated}
        />
      )}
      {showBrowseChannels && (
        <BrowseChannelsModal
          onClose={() => setShowBrowseChannels(false)}
          onJoined={handleChannelJoined}
        />
      )}
      {showStartDm && (
        <StartDmModal
          onClose={() => setShowStartDm(false)}
          currentUserId={currentUser.id}
          onDmCreated={handleDmCreated}
        />
      )}
    </div>
  );
}
