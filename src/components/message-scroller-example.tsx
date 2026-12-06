import * as React from "react";
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from "@/components/ui/message-scroller";
import { Message, MessageContent, MessageHeader } from "@/components/ui/message";
import { Bubble, BubbleContent } from "@/components/ui/bubble";
import { Button } from "@/components/ui/button";

const INITIAL_MESSAGES = [
  { id: 1, sender: "Assistant", align: "start" as const, text: "Initialized DesignKit monorepo workspace." },
  { id: 2, sender: "You", align: "end" as const, text: "Verify all React & Vue components and generate theme exports." },
  { id: 3, sender: "Assistant", align: "start" as const, text: "Audited 138 React primitives and 138 Vue components with zero crashes." },
  { id: 4, sender: "Assistant", align: "start" as const, text: "Generated 8 curated themes: Apple, Vercel, Linear, Stripe, Supabase, GitHub, Raycast, and Default." },
  { id: 5, sender: "You", align: "end" as const, text: "Awesome — add a new message to test auto-scroll!" },
];

export function MessageScrollerExample() {
  const [messages, setMessages] = React.useState(INITIAL_MESSAGES);

  const appendMessage = () => {
    setMessages((prev) => [
      ...prev,
      {
        id: prev.length + 1,
        sender: prev.length % 2 === 0 ? "Assistant" : "You",
        align: prev.length % 2 === 0 ? "start" : "end",
        text: `Live event #${prev.length + 1} — MessageScroller pins smoothly to the latest item.`,
      },
    ]);
  };

  return (
    <div className="flex w-full max-w-lg flex-col gap-3">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-muted-foreground">
          {messages.length} messages in feed
        </span>
        <Button size="sm" variant="outline" onClick={appendMessage}>
          Add message
        </Button>
      </div>
      <div className="h-72 rounded-xl border bg-card p-3">
        <MessageScrollerProvider>
          <MessageScroller>
            <MessageScrollerViewport>
              <MessageScrollerContent className="gap-3 p-1">
                {messages.map((msg, idx) => (
                  <MessageScrollerItem key={msg.id} scrollAnchor={idx === messages.length - 1}>
                    <Message align={msg.align}>
                      <MessageContent>
                        <MessageHeader>{msg.sender}</MessageHeader>
                        <Bubble>
                          <BubbleContent>{msg.text}</BubbleContent>
                        </Bubble>
                      </MessageContent>
                    </Message>
                  </MessageScrollerItem>
                ))}
              </MessageScrollerContent>
            </MessageScrollerViewport>
            <MessageScrollerButton direction="end" />
          </MessageScroller>
        </MessageScrollerProvider>
      </div>
    </div>
  );
}

export default MessageScrollerExample;
