"use client";

import { useState } from "react";
import Avatar from "./Avatar";
import { formatTime } from "@/lib/utils";
import { MessageSquare, Smile } from "lucide-react";

interface Reaction {
  id: string;
  emoji: string;
  userId: string;
  user: { id: string; name: string };
}

interface MessageData {
  id: string;
  content: string;
  createdAt: string;
  isEdited: boolean;
  user: { id: string; name: string; avatar: string | null; status: string };
  reactions: Reaction[];
  _count: { replies: number };
  parentId: string | null;
}

interface MessageItemProps {
  message: MessageData;
  currentUserId: string;
  onReaction: (messageId: string, emoji: string) => void;
  onOpenThread?: (messageId: string) => void;
  isThreadView?: boolean;
}

const QUICK_REACTIONS = ["👍", "❤️", "😂", "🎉", "🔥", "👀", "✅", "🚀"];

export default function MessageItem({
  message,
  currentUserId,
  onReaction,
  onOpenThread,
  isThreadView,
}: MessageItemProps) {
  const [showActions, setShowActions] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);

  // Group reactions by emoji
  const reactionGroups = message.reactions.reduce(
    (acc, r) => {
      if (!acc[r.emoji]) acc[r.emoji] = [];
      acc[r.emoji].push(r);
      return acc;
    },
    {} as Record<string, Reaction[]>
  );

  function renderContent(content: string) {
    // Basic markdown-like rendering
    let html = content
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(/_(.+?)_/g, "<em>$1</em>")
      .replace(/`(.+?)`/g, '<code class="bg-slack-hover px-1.5 py-0.5 rounded text-[13px] text-slack-red font-mono">$1</code>')
      .replace(/\n/g, "<br/>");

    return <span dangerouslySetInnerHTML={{ __html: html }} />;
  }

  return (
    <div
      className="group relative px-5 py-1.5 message-hover"
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => {
        setShowActions(false);
        setShowEmojiPicker(false);
      }}
    >
      <div className="flex gap-3">
        <div className="mt-0.5">
          <Avatar name={message.user.name} avatar={message.user.avatar} size="md" />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-baseline gap-2">
            <span className="font-bold text-[15px] text-white hover:underline cursor-pointer">
              {message.user.name}
            </span>
            <span className="text-xs text-slack-text-dim">
              {formatTime(message.createdAt)}
            </span>
            {message.isEdited && (
              <span className="text-xs text-slack-text-dim">(edited)</span>
            )}
          </div>

          <div className="text-[15px] text-slack-text leading-relaxed mt-0.5">
            {renderContent(message.content)}
          </div>

          {/* Reactions */}
          {Object.keys(reactionGroups).length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-2">
              {Object.entries(reactionGroups).map(([emoji, reactions]) => {
                const hasMyReaction = reactions.some((r) => r.userId === currentUserId);
                return (
                  <button
                    key={emoji}
                    onClick={() => onReaction(message.id, emoji)}
                    className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-xs border transition-colors ${
                      hasMyReaction
                        ? "bg-slack-sidebar-active/20 border-slack-sidebar-active/40 text-slack-sidebar-active"
                        : "bg-slack-hover border-slack-border text-slack-text-dim hover:border-slack-text-dim"
                    }`}
                    title={reactions.map((r) => r.user.name).join(", ")}
                  >
                    <span>{emoji}</span>
                    <span>{reactions.length}</span>
                  </button>
                );
              })}
              <button
                onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                className="flex items-center justify-center w-7 h-7 rounded-full border border-slack-border text-slack-text-dim hover:border-slack-text-dim hover:bg-slack-hover transition-colors"
              >
                <Smile className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Thread indicator */}
          {!isThreadView && message._count.replies > 0 && (
            <button
              onClick={() => onOpenThread?.(message.id)}
              className="flex items-center gap-1.5 mt-1.5 text-slack-sidebar-active hover:underline text-[13px] font-medium"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              {message._count.replies} {message._count.replies === 1 ? "reply" : "replies"}
            </button>
          )}
        </div>
      </div>

      {/* Hover actions */}
      {showActions && (
        <div className="absolute -top-3 right-5 flex items-center bg-slack-chat border border-slack-border rounded-lg shadow-lg overflow-hidden">
          <button
            onClick={() => setShowEmojiPicker(!showEmojiPicker)}
            className="p-1.5 hover:bg-slack-hover text-slack-text-dim hover:text-white transition-colors"
            title="Add reaction"
          >
            <Smile className="w-4 h-4" />
          </button>
          {!isThreadView && (
            <button
              onClick={() => onOpenThread?.(message.id)}
              className="p-1.5 hover:bg-slack-hover text-slack-text-dim hover:text-white transition-colors"
              title="Reply in thread"
            >
              <MessageSquare className="w-4 h-4" />
            </button>
          )}
        </div>
      )}

      {/* Quick emoji picker */}
      {showEmojiPicker && (
        <div className="absolute -top-11 right-5 flex items-center gap-0.5 bg-slack-chat border border-slack-border rounded-lg shadow-lg p-1 animate-slide-in z-10">
          {QUICK_REACTIONS.map((emoji) => (
            <button
              key={emoji}
              onClick={() => {
                onReaction(message.id, emoji);
                setShowEmojiPicker(false);
              }}
              className="w-8 h-8 flex items-center justify-center rounded hover:bg-slack-hover transition-colors text-base"
            >
              {emoji}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
