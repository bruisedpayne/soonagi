import { cn, isMobile } from "@/lib/utils";
import { useConversationStore } from "@/stores/conversationStore";
import { useUIStore } from "@/stores/uiStore";
import { useRouteContext } from "@tanstack/react-router";
import React, { useEffect, useRef, useState } from "react";
import { Globe as WebIcon, ArrowUp as UpIcon } from "lucide-react";
import { ModelPicker } from "@/components/ModelPicker";
import { ScrollToBottom } from "@/components/ScrollToBottom";
import { LoadingIcon } from "@/icons/LoadingIcon";
import { Tooltip } from "@/components/Tooltip";

type ChatInputProps = {
  onNewMessage: (content: string, onError: (content: string) => void) => void;
  conversationID?: string;
  isAtBottom: boolean;
  scrollToBottom: () => void;
  className?: string;
};

export function ChatInput(props: ChatInputProps) {
  const user = useRouteContext({ from: "__root__" }).user;
  const [content, setContent] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const status =
    useConversationStore().conversation[props.conversationID!]?.status;
  const setDialog = useUIStore().setDialog;
  const toggleWebSearch = useUIStore().toggleWebSearch;
  const webSearch = useUIStore().webSearch;
  const isStreaming =
    status && (status === "generating" || status === "waiting");

  async function handleSubmit() {
    if (!user) {
      setDialog({ type: "login_alert" });
      return;
    }

    const input = content.trim();
    if (!input.length || isStreaming) {
      return;
    }

    setContent("");
    props.onNewMessage(input, (content) => setContent(content));
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLElement>) {
    if (e.key === "Enter" && !e.shiftKey && !isMobile()) {
      e.preventDefault();
      handleSubmit();
    }
  }

  useEffect(() => {
    if (!textareaRef.current || isMobile()) {
      return;
    }
    textareaRef.current.focus();
  }, [props.conversationID]);

  return (
    <div
      className={cn(
        "bg-bg-2/80 backdrop-blur-lg border border-border px-2.5 relative",
        props.className ?? "",
      )}
    >
      {props.conversationID && (
        <div className="absolute -top-10 left-1/2 -translate-x-[50%]">
          <ScrollToBottom
            isAtBottom={props.isAtBottom}
            scrollToBottom={props.scrollToBottom}
          />
        </div>
      )}
      <textarea
        className="w-full resize-none focus:outline-none pt-1.5 px-1"
        ref={textareaRef}
        rows={3}
        placeholder="Type your message here..."
        value={content}
        onChange={(e) => setContent(e.target.value)}
        onKeyDown={handleKeyDown}
      />
      <div className="flex items-center gap-2 flex-wrap">
        <ModelPicker />
        <button
          onClick={toggleWebSearch}
          className={cn(
            "flex gap-2 items-center px-3 py-0.5 rounded-full border border-border transition-background duration-150",
            {
              "bg-brand-tint border-brand-tint": webSearch,
            },
          )}
        >
          <WebIcon size={16} />
          <span>Search</span>
        </button>
        <Tooltip
          content={
            !content.trim().length
              ? "Type something"
              : isStreaming
                ? "Wait for completion"
                : "Send Message"
          }
        >
          <button
            onClick={handleSubmit}
            disabled={isStreaming || !content.trim().length}
            className={cn(
              "ml-auto rounded-md p-1.5 border border-border flex items-center transition-backgroudn duration-150",
              {
                "bg-brand-tint border-brand-tint": content.trim().length,
              },
            )}
          >
            {isStreaming ? (
              <LoadingIcon className="text-white/40 fill-white" />
            ) : (
              <UpIcon size={18} />
            )}
          </button>
        </Tooltip>
      </div>
    </div>
  );
}
