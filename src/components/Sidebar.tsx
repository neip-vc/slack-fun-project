"use client";

import { useState } from "react";
import {
  Hash,
  Plus,
  ChevronDown,
  ChevronRight,
  MessageSquare,
  LogOut,
  Search,
  Zap,
  X,
} from "lucide-react";
import Avatar from "./Avatar";
import { cn } from "@/lib/utils";

interface Channel {
  id: string;
  name: string;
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

interface SidebarProps {
  channels: Channel[];
  dms: DM[];
  currentUser: User;
  activeChannelId: string | null;
  activeDmId: string | null;
  onSelectChannel: (channelId: string) => void;
  onSelectDm: (dmId: string) => void;
  onCreateChannel: () => void;
  onBrowseChannels: () => void;
  onStartDm: () => void;
}

export default function Sidebar({
  channels,
  dms,
  currentUser,
  activeChannelId,
  activeDmId,
  onSelectChannel,
  onSelectDm,
  onCreateChannel,
  onBrowseChannels,
  onStartDm,
}: SidebarProps) {
  const [channelsOpen, setChannelsOpen] = useState(true);
  const [dmsOpen, setDmsOpen] = useState(true);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.href = "/login";
  }

  return (
    <div className="w-[260px] bg-slack-sidebar flex flex-col h-full border-r border-white/5">
      {/* Workspace header */}
      <div className="px-4 py-3 flex items-center justify-between border-b border-white/5">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 bg-slack-purple rounded flex items-center justify-center">
            <Zap className="w-3.5 h-3.5 text-white" />
          </div>
          <span className="font-bold text-white text-[15px]">SlackFun</span>
        </div>
        <button
          onClick={onBrowseChannels}
          className="w-7 h-7 flex items-center justify-center rounded hover:bg-slack-sidebar-hover text-slack-text-dim hover:text-white transition-colors"
        >
          <Search className="w-4 h-4" />
        </button>
      </div>

      {/* Channel list */}
      <div className="flex-1 overflow-y-auto py-2 px-2">
        {/* Channels Section */}
        <div className="mb-1">
          <button
            onClick={() => setChannelsOpen(!channelsOpen)}
            className="flex items-center gap-1 px-2 py-1 w-full text-left text-slack-text-dim hover:text-white text-[13px] font-medium"
          >
            {channelsOpen ? (
              <ChevronDown className="w-3 h-3" />
            ) : (
              <ChevronRight className="w-3 h-3" />
            )}
            Channels
          </button>

          {channelsOpen && (
            <div className="mt-0.5">
              {channels.map((channel) => (
                <button
                  key={channel.id}
                  onClick={() => onSelectChannel(channel.id)}
                  className={cn(
                    "flex items-center gap-2 w-full px-4 py-1 rounded-md text-[15px] transition-colors",
                    activeChannelId === channel.id
                      ? "bg-slack-sidebar-active text-white"
                      : "text-slack-text-dim hover:bg-slack-sidebar-hover hover:text-white"
                  )}
                >
                  <Hash className="w-4 h-4 shrink-0 opacity-70" />
                  <span className="truncate">{channel.name}</span>
                </button>
              ))}
              <button
                onClick={onCreateChannel}
                className="flex items-center gap-2 w-full px-4 py-1 rounded-md text-[15px] text-slack-text-dim hover:bg-slack-sidebar-hover hover:text-white transition-colors"
              >
                <Plus className="w-4 h-4 shrink-0 opacity-70" />
                <span>Add channel</span>
              </button>
            </div>
          )}
        </div>

        {/* DMs Section */}
        <div className="mt-3">
          <button
            onClick={() => setDmsOpen(!dmsOpen)}
            className="flex items-center gap-1 px-2 py-1 w-full text-left text-slack-text-dim hover:text-white text-[13px] font-medium"
          >
            {dmsOpen ? (
              <ChevronDown className="w-3 h-3" />
            ) : (
              <ChevronRight className="w-3 h-3" />
            )}
            Direct Messages
          </button>

          {dmsOpen && (
            <div className="mt-0.5">
              {dms.map((dm) => {
                const otherUser = dm.participants.find(
                  (p) => p.user.id !== currentUser.id
                )?.user;
                if (!otherUser) return null;

                return (
                  <button
                    key={dm.id}
                    onClick={() => onSelectDm(dm.id)}
                    className={cn(
                      "flex items-center gap-2 w-full px-3 py-1 rounded-md text-[15px] transition-colors",
                      activeDmId === dm.id
                        ? "bg-slack-sidebar-active text-white"
                        : "text-slack-text-dim hover:bg-slack-sidebar-hover hover:text-white"
                    )}
                  >
                    <Avatar name={otherUser.name} status={otherUser.status} size="sm" />
                    <span className="truncate">{otherUser.name}</span>
                  </button>
                );
              })}
              <button
                onClick={onStartDm}
                className="flex items-center gap-2 w-full px-4 py-1 rounded-md text-[15px] text-slack-text-dim hover:bg-slack-sidebar-hover hover:text-white transition-colors"
              >
                <Plus className="w-4 h-4 shrink-0 opacity-70" />
                <span>New message</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* User footer */}
      <div className="px-3 py-3 border-t border-white/5 flex items-center gap-2">
        <Avatar name={currentUser.name} status="online" size="md" />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-white truncate">{currentUser.name}</p>
          <p className="text-xs text-slack-text-dim truncate">{currentUser.email}</p>
        </div>
        <button
          onClick={handleLogout}
          className="w-7 h-7 flex items-center justify-center rounded hover:bg-slack-sidebar-hover text-slack-text-dim hover:text-slack-red transition-colors"
          title="Sign out"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

// Modal components
export function CreateChannelModal({
  onClose,
  onCreated,
}: {
  onClose: () => void;
  onCreated: (channel: Channel) => void;
}) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const res = await fetch("/api/channels", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, description }),
    });

    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(data.error);
      return;
    }

    onCreated(data.channel);
    onClose();
  }

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
      <div className="bg-slack-chat border border-slack-border rounded-xl w-full max-w-md p-6 animate-slide-in">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-white">Create a channel</h2>
          <button onClick={onClose} className="text-slack-text-dim hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleCreate} className="space-y-4">
          {error && (
            <div className="bg-slack-red/10 border border-slack-red/30 text-slack-red rounded-lg px-4 py-2 text-sm">
              {error}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-slack-text mb-1">Name</label>
            <div className="flex items-center bg-slack-bg border border-slack-border rounded-lg overflow-hidden">
              <span className="pl-3 text-slack-text-dim">
                <Hash className="w-4 h-4" />
              </span>
              <input
                value={name}
                onChange={(e) => setName(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"))}
                className="flex-1 bg-transparent px-2 py-2.5 text-white placeholder-slack-text-dim focus:outline-none"
                placeholder="e.g. marketing"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slack-text mb-1">
              Description <span className="text-slack-text-dim">(optional)</span>
            </label>
            <input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-slack-bg border border-slack-border rounded-lg px-3 py-2.5 text-white placeholder-slack-text-dim focus:outline-none focus:ring-2 focus:ring-slack-sidebar-active"
              placeholder="What's this channel about?"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-slack-text-dim hover:text-white transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || !name}
              className="bg-slack-green hover:bg-slack-green/90 text-white font-medium px-5 py-2 rounded-lg disabled:opacity-50 transition-colors"
            >
              {loading ? "Creating..." : "Create Channel"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function BrowseChannelsModal({
  onClose,
  onJoined,
}: {
  onClose: () => void;
  onJoined: (channelId: string) => void;
}) {
  const [channels, setChannels] = useState<
    Array<{ id: string; name: string; description: string; isMember: boolean; _count: { members: number } }>
  >([]);
  const [loading, setLoading] = useState(true);

  useState(() => {
    fetch("/api/channels/browse")
      .then((r) => r.json())
      .then((data) => {
        setChannels(data.channels);
        setLoading(false);
      });
  });

  async function handleJoin(channelId: string) {
    await fetch(`/api/channels/${channelId}/join`, { method: "POST" });
    setChannels((prev) =>
      prev.map((ch) => (ch.id === channelId ? { ...ch, isMember: true } : ch))
    );
    onJoined(channelId);
  }

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
      <div className="bg-slack-chat border border-slack-border rounded-xl w-full max-w-lg p-6 animate-slide-in max-h-[70vh] flex flex-col">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-white">Browse channels</h2>
          <button onClick={onClose} className="text-slack-text-dim hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto space-y-2">
          {loading ? (
            <p className="text-slack-text-dim text-center py-8">Loading...</p>
          ) : channels.length === 0 ? (
            <p className="text-slack-text-dim text-center py-8">No channels found</p>
          ) : (
            channels.map((ch) => (
              <div
                key={ch.id}
                className="flex items-center justify-between p-3 rounded-lg hover:bg-slack-hover transition-colors"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <Hash className="w-4 h-4 text-slack-text-dim" />
                    <span className="font-medium text-white">{ch.name}</span>
                    <span className="text-xs text-slack-text-dim">
                      {ch._count.members} member{ch._count.members !== 1 ? "s" : ""}
                    </span>
                  </div>
                  {ch.description && (
                    <p className="text-sm text-slack-text-dim ml-6 mt-0.5">{ch.description}</p>
                  )}
                </div>
                {ch.isMember ? (
                  <span className="text-xs text-slack-green font-medium px-3 py-1 bg-slack-green/10 rounded-full">
                    Joined
                  </span>
                ) : (
                  <button
                    onClick={() => handleJoin(ch.id)}
                    className="text-xs bg-white/10 hover:bg-white/20 text-white px-3 py-1 rounded-full transition-colors"
                  >
                    Join
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export function StartDmModal({
  onClose,
  currentUserId,
  onDmCreated,
}: {
  onClose: () => void;
  currentUserId: string;
  onDmCreated: (dmId: string) => void;
}) {
  const [users, setUsers] = useState<
    Array<{ id: string; name: string; avatar: string | null; status: string }>
  >([]);
  const [loading, setLoading] = useState(true);

  useState(() => {
    fetch("/api/users")
      .then((r) => r.json())
      .then((data) => {
        setUsers(data.users.filter((u: { id: string }) => u.id !== currentUserId));
        setLoading(false);
      });
  });

  async function handleSelect(userId: string) {
    const res = await fetch("/api/dm", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId }),
    });
    const data = await res.json();
    onDmCreated(data.dm.id);
    onClose();
  }

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
      <div className="bg-slack-chat border border-slack-border rounded-xl w-full max-w-md p-6 animate-slide-in max-h-[70vh] flex flex-col">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-white">New message</h2>
          <button onClick={onClose} className="text-slack-text-dim hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto space-y-1">
          {loading ? (
            <p className="text-slack-text-dim text-center py-8">Loading...</p>
          ) : (
            users.map((u) => (
              <button
                key={u.id}
                onClick={() => handleSelect(u.id)}
                className="flex items-center gap-3 w-full p-3 rounded-lg hover:bg-slack-hover transition-colors"
              >
                <Avatar name={u.name} status={u.status} size="md" />
                <span className="text-white font-medium">{u.name}</span>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
