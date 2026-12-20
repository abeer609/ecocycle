"use client";

import {
  Bot,
  CircleAlert,
  Loader2,
  RefreshCw,
  RotateCcw,
  SendHorizontal,
  Sparkles,
} from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { DashboardPageHeader } from "@/components/dashboard/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ApiError } from "@/lib/api";
import { askWasteAssistant, type AssistantMessage } from "@/lib/customer-api";

interface ChatMessage extends AssistantMessage {
  id: string;
}

const WELCOME_MESSAGE =
  "Hi! I'm the EcoCycle Waste Assistant. Ask me about waste categories, how plastic, paper, glass, or metal are recycled, what EcoCycle accepts, or how the pickup process works.";

const SUGGESTIONS = [
  "Which categories fit old newspapers and broken glass?",
  "How is plastic recycled?",
  "What waste does EcoCycle accept?",
  "How does the pickup process work?",
] as const;

let messageSequence = 0;

function createId(): string {
  messageSequence += 1;
  return `chat-${Date.now()}-${messageSequence}`;
}

function createWelcomeMessage(): ChatMessage {
  return { id: "welcome", role: "assistant", content: WELCOME_MESSAGE };
}

export function WasteAssistant() {
  const [messages, setMessages] = useState<ChatMessage[]>(() => [createWelcomeMessage()]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const hasUserMessages = messages.some((message) => message.role === "user");
  const lastMessage = messages[messages.length - 1];
  const canRetry = error !== null && lastMessage?.role === "user";

  useEffect(() => {
    const container = scrollRef.current;
    if (container) {
      container.scrollTop = container.scrollHeight;
    }
  }, [messages, sending, error]);

  async function requestReply(history: ChatMessage[]) {
    setSending(true);
    setError(null);
    try {
      const reply = await askWasteAssistant(
        history.map((message) => ({ role: message.role, content: message.content })),
      );
      setMessages((previous) => [
        ...previous,
        { id: createId(), role: "assistant", content: reply },
      ]);
    } catch (requestError) {
      const message =
        requestError instanceof ApiError
          ? requestError.message
          : "Unable to reach the assistant. Check your connection and try again.";
      setError(message);
    } finally {
      setSending(false);
    }
  }

  function sendMessage(rawText: string) {
    const text = rawText.trim();
    if (!text || sending) return;

    const userMessage: ChatMessage = {
      id: createId(),
      role: "user",
      content: text,
    };
    const nextMessages = [...messages, userMessage];
    setMessages(nextMessages);
    setInput("");
    setError(null);
    void requestReply(nextMessages);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    sendMessage(input);
  }

  function handleRetry() {
    if (sending || !canRetry) return;
    void requestReply(messages);
  }

  function resetConversation() {
    if (sending) return;
    setMessages([createWelcomeMessage()]);
    setInput("");
    setError(null);
  }

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col space-y-6">
      <DashboardPageHeader
        eyebrow="AI assistant"
        title="Waste Management Assistant"
        description="Ask about waste categories, recycling methods, or how EcoCycle pickup and payment works. The assistant gives general guidance and cannot access your account records."
        actions={
          <Button
            type="button"
            variant="outline"
            onClick={resetConversation}
            disabled={sending || messages.length <= 1}
          >
            <RotateCcw aria-hidden="true" />
            New chat
          </Button>
        }
      />

      <div className="flex h-[calc(100svh-19rem)] min-h-[460px] max-h-[680px] flex-col overflow-hidden rounded-2xl bg-card ring-1 ring-foreground/10">
        <div className="flex items-center gap-3 border-b border-border/60 px-4 py-3 sm:px-5">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Sparkles className="size-4" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="font-heading text-sm font-semibold">EcoCycle Assistant</p>
            <p className="truncate text-xs text-muted-foreground">
              Recycling and platform guidance
            </p>
          </div>
          <span className="ml-auto inline-flex shrink-0 items-center gap-1.5 rounded-full bg-primary/10 px-2.5 py-1 text-[11px] font-medium text-primary">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-primary" />
            Online
          </span>
        </div>

        <div
          ref={scrollRef}
          role="log"
          aria-live="polite"
          aria-label="Chat messages"
          className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-5 sm:px-5"
        >
          {messages.map((message) =>
            message.role === "user" ? (
              <UserBubble key={message.id} message={message} />
            ) : (
              <AssistantBubble key={message.id} message={message} />
            ),
          )}

          {!hasUserMessages ? (
            <div className="flex flex-wrap gap-2 pl-10 sm:pl-11">
              {SUGGESTIONS.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  disabled={sending}
                  onClick={() => sendMessage(suggestion)}
                  className="rounded-full border border-border bg-card px-3 py-1.5 text-left text-xs font-medium text-muted-foreground transition-colors hover:border-primary/30 hover:bg-primary/5 hover:text-foreground focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          ) : null}

          {sending ? <TypingIndicator /> : null}

          {error ? (
            <div
              role="alert"
              className="flex flex-col gap-3 rounded-xl border border-destructive/25 bg-destructive/5 p-3.5 text-sm sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-start gap-2.5">
                <CircleAlert
                  className="mt-0.5 size-4 shrink-0 text-destructive"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p className="font-medium">Could not get a response</p>
                  <p className="mt-0.5 break-words text-xs text-muted-foreground">{error}</p>
                </div>
              </div>
              {canRetry ? (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleRetry}
                  disabled={sending}
                  className="shrink-0"
                >
                  <RefreshCw aria-hidden="true" />
                  Try again
                </Button>
              ) : null}
            </div>
          ) : null}
        </div>

        <div className="border-t border-border/60 bg-muted/20 p-3 sm:p-4">
          <form onSubmit={handleSubmit} className="flex items-center gap-2">
            <Input
              id="assistant-message"
              aria-label="Message the waste assistant"
              placeholder="Ask about recycling, waste categories, or pickup..."
              value={input}
              onChange={(event) => setInput(event.target.value)}
              maxLength={2000}
              disabled={sending}
              autoComplete="off"
              className="h-10 flex-1 bg-card"
            />
            <Button
              type="submit"
              aria-label="Send message"
              disabled={sending || input.trim() === ""}
              className="h-10 shrink-0"
            >
              {sending ? (
                <Loader2 className="animate-spin" aria-hidden="true" />
              ) : (
                <SendHorizontal aria-hidden="true" />
              )}
              <span className="hidden sm:inline">Send</span>
            </Button>
          </form>
          <p className="mt-2 text-center text-[11px] leading-relaxed text-muted-foreground">
            AI responses are general guidance and may occasionally be inaccurate. For your
            requests, payments, or account details, use My Requests and Payments.
          </p>
        </div>
      </div>
    </div>
  );
}

function AssistantBubble({ message }: { message: ChatMessage }) {
  return (
    <div className="flex items-start gap-2.5">
      <span
        aria-hidden="true"
        className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary"
      >
        <Bot className="size-4" />
      </span>
      <div className="max-w-[85%] min-w-0 whitespace-pre-wrap break-words rounded-2xl rounded-bl-md border border-border/70 bg-card px-4 py-2.5 text-sm leading-relaxed text-foreground shadow-sm">
        {message.content}
      </div>
    </div>
  );
}

function UserBubble({ message }: { message: ChatMessage }) {
  return (
    <div className="flex justify-end">
      <div className="max-w-[85%] min-w-0 whitespace-pre-wrap break-words rounded-2xl rounded-br-md bg-primary px-4 py-2.5 text-sm leading-relaxed text-primary-foreground shadow-sm">
        {message.content}
      </div>
    </div>
  );
}

function TypingIndicator() {
  return (
    <div className="flex items-start gap-2.5" aria-label="Assistant is typing">
      <span
        aria-hidden="true"
        className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary"
      >
        <Bot className="size-4" />
      </span>
      <div className="flex items-center gap-1.5 rounded-2xl rounded-bl-md border border-border/70 bg-card px-4 py-3 shadow-sm">
        <span
          aria-hidden="true"
          className="size-1.5 animate-bounce rounded-full bg-primary/70"
          style={{ animationDelay: "-0.3s" }}
        />
        <span
          aria-hidden="true"
          className="size-1.5 animate-bounce rounded-full bg-primary/70"
          style={{ animationDelay: "-0.15s" }}
        />
        <span
          aria-hidden="true"
          className="size-1.5 animate-bounce rounded-full bg-primary/70"
        />
        <span className="sr-only">Assistant is typing...</span>
      </div>
    </div>
  );
}
