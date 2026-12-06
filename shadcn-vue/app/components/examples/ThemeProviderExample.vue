<script setup lang="ts">
import { ref, computed } from "vue";
import { THEME_PRESETS, getThemePreset, type ThemePresetId } from "~/utils/themes";
import { Badge } from "@/registry/default/ui/badge";
import { Button } from "@/registry/default/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/registry/default/ui/card";
import { Input } from "@/registry/default/ui/input";
import { Label } from "@/registry/default/ui/label";
import { Switch } from "@/registry/default/ui/switch";

const previewTheme = ref<ThemePresetId>("apple");
const syncEnabled = ref(true);
const activePreset = computed(() => getThemePreset(previewTheme.value));
</script>

<template>
  <div class="flex w-full max-w-2xl flex-col gap-4">
    <div class="flex flex-wrap gap-1.5">
      <Button
        v-for="item in THEME_PRESETS"
        :key="item.id"
        size="sm"
        :variant="previewTheme === item.id ? 'default' : 'outline'"
        @click="previewTheme = item.id"
      >
        {{ item.name }}
      </Button>
    </div>

    <div
      :data-theme="previewTheme === 'default' ? undefined : previewTheme"
      :style="{ fontFamily: activePreset.fontSans }"
      class="rounded-xl border bg-background p-5 text-foreground transition-colors"
    >
      <Card>
        <CardHeader>
          <div class="flex items-center justify-between gap-2">
            <CardTitle>{{ activePreset.name }} Theme Preview</CardTitle>
            <Badge>{{ activePreset.badge }}</Badge>
          </div>
          <CardDescription>{{ activePreset.description }}</CardDescription>
        </CardHeader>
        <CardContent class="flex flex-col gap-3">
          <div class="flex flex-col gap-1.5">
            <Label for="vue-tp-slug">Workspace slug</Label>
            <Input id="vue-tp-slug" model-value="cinevault-nuxt" />
          </div>
          <div class="flex items-center gap-2">
            <Switch id="vue-tp-sync" v-model:checked="syncEnabled" />
            <Label for="vue-tp-sync">Sync tokens across Nuxt &amp; React</Label>
          </div>
        </CardContent>
        <CardFooter class="gap-2">
          <Button>Primary action</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="outline">Outline</Button>
        </CardFooter>
      </Card>
    </div>
  </div>
</template>
