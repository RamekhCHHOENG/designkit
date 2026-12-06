import {
  Message,
  MessageAvatar,
  MessageContent,
  MessageFooter,
  MessageGroup,
  MessageHeader,
} from "@/components/ui/message";
import { Bubble, BubbleContent } from "@/components/ui/bubble";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

export function MessageExample() {
  return (
    <div className="w-full max-w-lg rounded-xl border bg-card p-4">
      <MessageGroup className="gap-4">
        <Message align="start">
          <MessageAvatar>
            <Avatar className="size-8">
              <AvatarFallback>AI</AvatarFallback>
            </Avatar>
          </MessageAvatar>
          <MessageContent>
            <MessageHeader>DesignKit Assistant</MessageHeader>
            <Bubble>
              <BubbleContent>
                Which theme preset should we enable for the workspace portal — Apple HIG or Vercel Geist?
              </BubbleContent>
            </Bubble>
            <MessageFooter>10:14 AM · Read</MessageFooter>
          </MessageContent>
        </Message>

        <Message align="end">
          <MessageAvatar>
            <Avatar className="size-8">
              <AvatarFallback>RC</AvatarFallback>
            </Avatar>
          </MessageAvatar>
          <MessageContent>
            <MessageHeader>You</MessageHeader>
            <Bubble variant="default">
              <BubbleContent>
                Let&apos;s ship both via DesignKitThemeProvider so users can switch live!
              </BubbleContent>
            </Bubble>
            <MessageFooter>10:15 AM · Delivered</MessageFooter>
          </MessageContent>
        </Message>
      </MessageGroup>
    </div>
  );
}

export default MessageExample;
