import * as React from "react";
import { ChatContainer, ChatMessage, ChatMessageActions } from "@/components/ui/chat-container";
import { ThinkingBlock } from "@/components/ui/thinking-block";
import { ToolCallCard } from "@/components/ui/tool-call-card";
import { PromptInput } from "@/components/ui/prompt-input";
import { ModelSelector } from "@/components/ui/model-selector";
import { Badge } from "@/components/ui/badge";

const MODELS = [
  { id: "gemini-pro", name: "Gemini 2.5 Pro", provider: "Google", contextWindow: "2M", badge: "Reasoning" },
  { id: "claude-sonnet", name: "Claude Sonnet 4", provider: "Anthropic", contextWindow: "200k", badge: "Code" },
  { id: "gpt-4o", name: "GPT-4o", provider: "OpenAI", contextWindow: "128k" },
];

type Msg = {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  hasTrace?: boolean;
};

export function ChatContainerWorkbenchExample() {
  const [model, setModel] = React.useState("gemini-pro");
  const [messages, setMessages] = React.useState<Msg[]>([
    {
      id: "m1",
      role: "user",
      content: "Switch the rental dashboard to the Apple Cupertino theme and verify WCAG contrast.",
      timestamp: "09:41 AM",
    },
    {
      id: "m2",
      role: "assistant",
      content:
        "Done! Enabled `@ramekhchhoeng/designkit/themes/apple.css` and verified all primary surfaces pass WCAG AA (5.09:1 light, 6.48:1 dark).",
      timestamp: "09:41 AM",
      hasTrace: true,
    },
  ]);

  const handleSend = (text: string) => {
    const now = "Just now";
    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, role: "user", content: text, timestamp: now },
      {
        id: `a-${Date.now() + 1}`,
        role: "assistant",
        content: `Queued with ${MODELS.find((m) => m.id === model)?.name}: "${text}". Ready to inspect changes.`,
        timestamp: now,
      },
    ]);
  };

  return (
    <div className="flex w-full max-w-2xl flex-col overflow-hidden rounded-2xl border bg-card shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b bg-muted/30 px-4 py-2.5">
        <div className="flex items-center gap-2">
          <span className="size-2 rounded-full bg-emerald-500" />
          <span className="text-xs font-semibold">AI Engineering Workbench</span>
          <Badge variant="secondary" className="text-[10px]">
            Live Agent
          </Badge>
        </div>
        <ModelSelector models={MODELS} value={model} onSelect={(m) => setModel(m.id)} />
      </div>

      <div className="h-80">
        <ChatContainer>
          {messages.map((msg) => (
            <ChatMessage
              key={msg.id}
              role={msg.role}
              authorName={msg.role === "user" ? "You" : "DesignKit Agent"}
              timestamp={msg.timestamp}
              content={msg.content}
              actions={
                msg.role === "assistant" ? (
                  <ChatMessageActions textToCopy={msg.content} onThumbsUp={() => {}} onThumbsDown={() => {}} />
                ) : undefined
              }
            >
              {msg.hasTrace && (
                <div className="mt-2.5 flex flex-col gap-2">
                  <ThinkingBlock title="Verified OKLCH contrast" durationMs={640} tokens={214}>
                    Checked Apple light primary (5.09:1) and Apple dark primary (6.48:1) against foreground tokens.
                  </ThinkingBlock>
                  <ToolCallCard
                    toolName="apply_designkit_theme"
                    status="success"
                    durationMs={42}
                    args={{ preset: "apple", frameworks: ["react", "nuxt"] }}
                    result={{ status: "applied", wcag: "AA+" }}
                  />
                </div>
              )}
            </ChatMessage>
          ))}
        </ChatContainer>
      </div>

      <div className="border-t bg-background p-3">
        <PromptInput
          placeholder="Ask the agent to theme a workspace or scaffold a component..."
          onSubmit={(val) => handleSend(val)}
        />
      </div>
    </div>
  );
}

export default ChatContainerWorkbenchExample;
