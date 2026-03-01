"use client";

import { useState, useRef, useCallback } from "react";
import { Send, Smile, Paperclip, Bold, Italic, Code } from "lucide-react";

interface MessageInputProps {
  placeholder?: string;
  onSend: (content: string) => void;
  disabled?: boolean;
}

export default function MessageInput({ placeholder = "Type a message...", onSend, disabled }: MessageInputProps) {
  const [content, setContent] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleSend = useCallback(() => {
    if (!content.trim() || disabled) return;
    onSend(content.trim());
    setContent("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  }, [content, onSend, disabled]);

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  function handleInput(e: React.ChangeEvent<HTMLTextAreaElement>) {
    setContent(e.target.value);
    // Auto-resize
    const el = e.target;
    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, 200) + "px";
  }

  function wrapSelection(prefix: string, suffix: string) {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const text = content;
    const selected = text.substring(start, end);

    const newText = text.substring(0, start) + prefix + selected + suffix + text.substring(end);
    setContent(newText);

    setTimeout(() => {
      textarea.focus();
      textarea.selectionStart = start + prefix.length;
      textarea.selectionEnd = end + prefix.length;
    }, 0);
  }

  return (
    <div className="border border-slack-border rounded-xl bg-slack-bg overflow-hidden focus-within:ring-1 focus-within:ring-slack-sidebar-active focus-within:border-slack-sidebar-active transition-all">
      <textarea
        ref={textareaRef}
        value={content}
        onChange={handleInput}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        rows={1}
        disabled={disabled}
        className="w-full bg-transparent px-4 pt-3 pb-1 text-[15px] text-white placeholder-slack-text-dim focus:outline-none resize-none"
      />

      <div className="flex items-center justify-between px-3 pb-2">
        <div className="flex items-center gap-0.5">
          <button
            type="button"
            onClick={() => wrapSelection("**", "**")}
            className="p-1.5 rounded hover:bg-slack-hover text-slack-text-dim hover:text-white transition-colors"
            title="Bold"
          >
            <Bold className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => wrapSelection("_", "_")}
            className="p-1.5 rounded hover:bg-slack-hover text-slack-text-dim hover:text-white transition-colors"
            title="Italic"
          >
            <Italic className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => wrapSelection("`", "`")}
            className="p-1.5 rounded hover:bg-slack-hover text-slack-text-dim hover:text-white transition-colors"
            title="Code"
          >
            <Code className="w-4 h-4" />
          </button>
          <div className="w-px h-5 bg-slack-border mx-1" />
          <button
            type="button"
            className="p-1.5 rounded hover:bg-slack-hover text-slack-text-dim hover:text-white transition-colors"
            title="Add emoji"
          >
            <Smile className="w-4 h-4" />
          </button>
          <button
            type="button"
            className="p-1.5 rounded hover:bg-slack-hover text-slack-text-dim hover:text-white transition-colors"
            title="Attach file"
          >
            <Paperclip className="w-4 h-4" />
          </button>
        </div>

        <button
          onClick={handleSend}
          disabled={!content.trim() || disabled}
          className={`p-2 rounded-lg transition-all ${
            content.trim()
              ? "bg-slack-green text-white hover:bg-slack-green/90"
              : "bg-slack-hover text-slack-text-dim"
          }`}
        >
          <Send className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
