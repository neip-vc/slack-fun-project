"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { Hash, Users, X, MessageSquare, Info } from "lucide-react";
import MessageItem from "./MessageItem";
import MessageInput from "./MessageInput";

interface MessageData {
  id: string;
  content: string;
  createdAt: string;
  isEdited: boolean;
  user: { id: string; name: string; avatar: string | null; status: string };
  reactions: Array<{ id: string; emoji: string; userId: string; user: { id: string; name: string } }>;
  _count: { replies: number };
  parentId: string | null;
}

interface ChatAreaProps {
  channelId: string | null;
  channelName: string;
  channelDescription?: string;
  currentUserId: string;
  isDm?: boolean;
  dmId?: string | null;
}

export default function ChatArea({
  channelId,
  channelName,
  channelDescription,
  currentUserId,
  isDm,
  dmId,
}: ChatAreaProps) {
  const [messages, setMessages] = useState<MessageData[]>([]);
  const [loading, setLoading] = useState(true);
  const [threadId, setThreadId] = useState<string | null>(null);
  const [threadMessages, setThreadMessages] = useState<MessageData[]>([]);
  const [threadParent, setThreadParent] = useState<MessageData | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  // Fetch messages
  useEffect(() => {
    if (!channelId && !dmId) return;

    setLoading(true);
    setThreadId(null);

    const url = isDm
      ? `/api/dm/${dmId}/messages`
      : `/api/messages?channelId=${channelId}`;

    fetch(url)
      .then((r) => r.json())
      .then((data) => {
        setMessages(data.messages || []);
        setLoading(false);
        setTimeout(scrollToBottom, 100);
      });
  }, [channelId, dmId, isDm, scrollToBottom]);

  // SSE for real-time
  useEffect(() => {
    const eventSource = new EventSource("/api/sse");

    eventSource.addEventListener("new_message", (e) => {
      const msg = JSON.parse(e.data);
      if (msg.channelId === channelId && !msg.parentId) {
        setMessages((prev) => [...prev, msg]);
        setTimeout(scrollToBottom, 50);
      }
      // Update reply count for thread parent
      if (msg.parentId) {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === msg.parentId
              ? { ...m, _count: { ...m._count, replies: m._count.replies + 1 } }
              : m
          )
        );
        if (msg.parentId === threadId) {
          setThreadMessages((prev) => [...prev, msg]);
        }
      }
    });

    eventSource.addEventListener("new_dm_message", (e) => {
      const msg = JSON.parse(e.data);
      if (msg.dmId === dmId) {
        setMessages((prev) => [...prev, msg]);
        setTimeout(scrollToBottom, 50);
      }
    });

    eventSource.addEventListener("reaction_update", (e) => {
      const { messageId, reactions } = JSON.parse(e.data);
      setMessages((prev) =>
        prev.map((m) => (m.id === messageId ? { ...m, reactions } : m))
      );
      setThreadMessages((prev) =>
        prev.map((m) => (m.id === messageId ? { ...m, reactions } : m))
      );
    });

    return () => eventSource.close();
  }, [channelId, dmId, threadId, scrollToBottom]);

  async function handleSend(content: string) {
    if (isDm) {
      await fetch(`/api/dm/${dmId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
      });
    } else {
      await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content, channelId }),
      });
    }
  }

  async function handleThreadSend(content: string) {
    await fetch("/api/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content, channelId, parentId: threadId }),
    });
  }

  async function handleReaction(messageId: string, emoji: string) {
    await fetch(`/api/messages/${messageId}/reactions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ emoji }),
    });
  }

  function openThread(messageId: string) {
    setThreadId(messageId);
    const parent = messages.find((m) => m.id === messageId);
    setThreadParent(parent || null);

    // Fetch thread replies
    fetch(`/api/messages?channelId=${channelId}&parentId=${messageId}`)
      .then((r) => r.json())
      .then((data) => setThreadMessages(data.messages || []));
  }

  if (!channelId && !dmId) {
    return (
      <div className="flex-1 flex items-center justify-center bg-slack-chat">
        <div className="text-center">
          <div className="w-16 h-16 bg-slack-hover rounded-2xl flex items-center justify-center mx-auto mb-4">
            <MessageSquare className="w-8 h-8 text-slack-text-dim" />
          </div>
          <h2 className="text-xl font-bold text-white mb-2">Welcome to SlackFun</h2>
          <p className="text-slack-text-dim">Select a channel or start a conversation</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex bg-slack-chat">
      {/* Main chat */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <div className="h-[52px] px-5 flex items-center justify-between border-b border-slack-border shrink-0">
          <div className="flex items-center gap-2">
            {!isDm && <Hash className="w-4.5 h-4.5 text-slack-text-dim" />}
            <h2 className="font-bold text-lg text-white">{channelName}</h2>
          </div>
          {!isDm && (
            <div className="flex items-center gap-2">
              <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg hover:bg-slack-hover text-slack-text-dim hover:text-white text-sm transition-colors">
                <Users className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {/* Channel description banner */}
        {channelDescription && !isDm && (
          <div className="px-5 py-2 bg-slack-bg/50 border-b border-slack-border">
            <div className="flex items-center gap-2 text-sm text-slack-text-dim">
              <Info className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{channelDescription}</span>
            </div>
          </div>
        )}

        {/* Messages */}
        <div ref={chatContainerRef} className="flex-1 overflow-y-auto py-4">
          {loading ? (
            <div className="flex items-center justify-center h-full">
              <div className="flex gap-1">
                <div className="w-2 h-2 bg-slack-text-dim rounded-full typing-dot" />
                <div className="w-2 h-2 bg-slack-text-dim rounded-full typing-dot" />
                <div className="w-2 h-2 bg-slack-text-dim rounded-full typing-dot" />
              </div>
            </div>
          ) : messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center px-4">
              <div className="w-12 h-12 bg-slack-hover rounded-xl flex items-center justify-center mb-3">
                {isDm ? (
                  <MessageSquare className="w-6 h-6 text-slack-text-dim" />
                ) : (
                  <Hash className="w-6 h-6 text-slack-text-dim" />
                )}
              </div>
              <h3 className="font-bold text-white mb-1">
                {isDm ? `Start a conversation` : `Welcome to #${channelName}`}
              </h3>
              <p className="text-sm text-slack-text-dim max-w-sm">
                {isDm
                  ? "Send a message to get the conversation going."
                  : `This is the very beginning of the #${channelName} channel. Send a message to get started!`}
              </p>
            </div>
          ) : (
            <>
              {messages.map((msg) => (
                <MessageItem
                  key={msg.id}
                  message={msg}
                  currentUserId={currentUserId}
                  onReaction={handleReaction}
                  onOpenThread={openThread}
                />
              ))}
              <div ref={messagesEndRef} />
            </>
          )}
        </div>

        {/* Message input */}
        <div className="px-5 pb-4 pt-1">
          <MessageInput
            placeholder={isDm ? `Message ${channelName}` : `Message #${channelName}`}
            onSend={handleSend}
          />
        </div>
      </div>

      {/* Thread panel */}
      {threadId && (
        <div className="w-[400px] border-l border-slack-border flex flex-col bg-slack-chat">
          <div className="h-[52px] px-4 flex items-center justify-between border-b border-slack-border shrink-0">
            <h3 className="font-bold text-white">Thread</h3>
            <button
              onClick={() => setThreadId(null)}
              className="p-1 rounded hover:bg-slack-hover text-slack-text-dim hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto py-4">
            {/* Parent message */}
            {threadParent && (
              <>
                <MessageItem
                  message={threadParent}
                  currentUserId={currentUserId}
                  onReaction={handleReaction}
                  isThreadView
                />
                {threadMessages.length > 0 && (
                  <div className="mx-5 my-3 flex items-center gap-3">
                    <div className="flex-1 h-px bg-slack-border" />
                    <span className="text-xs text-slack-text-dim">
                      {threadMessages.length} {threadMessages.length === 1 ? "reply" : "replies"}
                    </span>
                    <div className="flex-1 h-px bg-slack-border" />
                  </div>
                )}
              </>
            )}

            {/* Thread replies */}
            {threadMessages.map((msg) => (
              <MessageItem
                key={msg.id}
                message={msg}
                currentUserId={currentUserId}
                onReaction={handleReaction}
                isThreadView
              />
            ))}
          </div>

          <div className="px-4 pb-4 pt-1">
            <MessageInput placeholder="Reply..." onSend={handleThreadSend} />
          </div>
        </div>
      )}
    </div>
  );
}
