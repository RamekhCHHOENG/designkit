<script setup lang="ts">
import { ref } from "vue";
import { ChatContainer, ChatMessage } from "@/registry/default/ui/chat-container";
import { ThinkingBlock } from "@/registry/default/ui/thinking-block";
import { ToolCallCard } from "@/registry/default/ui/tool-call-card";
import { Badge } from "@/registry/default/ui/badge";
import { Button } from "@/registry/default/ui/button";
import { Input } from "@/registry/default/ui/input";

interface Msg {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  hasTrace?: boolean;
}

const draft = ref("");
const messages = ref<Msg[]>([
  {
    id: "m1",
    role: "user",
    content: "Apply the Apple Cupertino theme to CineVault Nuxt and verify contrast.",
    timestamp: "09:41 AM",
  },
  {
    id: "m2",
    role: "assistant",
    content: "Applied `@ramekhchhoeng/designkit/themes/apple.css` and verified all surfaces pass WCAG AA+ contrast.",
    timestamp: "09:41 AM",
    hasTrace: true,
  },
]);

function sendMessage() {
  const text = draft.value.trim();
  if (!text) return;
  messages.value.push(
    { id: `u-${Date.now()}`, role: "user", content: text, timestamp: "Just now" },
    { id: `a-${Date.now() + 1}`, role: "assistant", content: `Queued task: "${text}".`, timestamp: "Just now" }
  );
  draft.value = "";
}
</script>

<template>
  <div class="flex w-full max-w-2xl flex-col overflow-hidden rounded-2xl border bg-card shadow-sm">
    <div class="flex items-center justify-between gap-2 border-b bg-muted/30 px-4 py-2.5">
      <div class="flex items-center gap-2">
        <span class="size-2 rounded-full bg-emerald-500" />
        <span class="text-xs font-semibold">AI Engineering Workbench</span>
      </div>
      <Badge variant="secondary" class="text-[10px]">Nuxt 4 Agent</Badge>
    </div>

    <div class="h-80">
      <ChatContainer>
        <ChatMessage
          v-for="msg in messages"
          :key="msg.id"
          :role="msg.role"
          :author-name="msg.role === 'user' ? 'You' : 'DesignKit Agent'"
          :timestamp="msg.timestamp"
        >
          <p>{{ msg.content }}</p>
          <div v-if="msg.hasTrace" class="mt-2.5 flex flex-col gap-2">
            <ThinkingBlock title="Verified OKLCH contrast" :duration-ms="640" :tokens="214">
              Apple light primary 5.09:1 · Apple dark primary 6.48:1 (WCAG AA+)
            </ThinkingBlock>
            <ToolCallCard
              tool-name="apply_designkit_theme"
              status="success"
              :duration-ms="42"
              :args="{ preset: 'apple', framework: 'nuxt' }"
              :result="{ status: 'applied', wcag: 'AA+' }"
            />
          </div>
        </ChatMessage>
      </ChatContainer>
    </div>

    <form class="flex items-center gap-2 border-t bg-background p-3" @submit.prevent="sendMessage">
      <Input v-model="draft" placeholder="Ask the agent to theme a workspace..." class="h-9 text-xs" />
      <Button type="submit" size="sm">Send</Button>
    </form>
  </div>
</template>
