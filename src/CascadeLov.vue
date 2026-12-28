<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { useI18n } from "vue-i18n";

import type { Group, DirectoryConfig } from "./directory-config";
import SearchLov from "./SearchLov.vue";
const props = defineProps<{ allowAll?: boolean; config: DirectoryConfig; groups: Group[] }>();
const parent = defineModel<string>("parent", { required: true }),
  child = defineModel<string>("child", { required: true });
const { t } = useI18n();
const seenParent = ref(false),
  seenChild = ref(false);
const asOption = (value: string) => ({ value, text: value });
const areas = computed(() =>
  props.groups
    .map((r) => r.name)
    .sort()
    .map(asOption),
);
const current = computed(() => props.groups.find((r) => r.name === parent.value));
const choices = computed(() =>
  current.value
    ? [
        ...(props.allowAll ? [{ value: "*", text: t(props.config.all) }] : []),
        ...[...current.value.children].sort().map(asOption),
      ]
    : [],
);
function change(value: string) {
  if (value !== parent.value) {
    child.value = "";
    seenChild.value = false;
    parent.value = value;
  }
}
watch(
  () => [parent.value, child.value, props.groups],
  () => {
    if (child.value && !choices.value.some((x) => x.value === child.value)) child.value = "";
  },
);
function validate() {
  seenParent.value = seenChild.value = true;
  return !!current.value && choices.value.some((x) => x.value === child.value);
}
function reset() {
  seenParent.value = seenChild.value = false;
  parent.value = "";
  child.value = "";
}
defineExpose({ validate, reset });
</script>
<template>
  <div class="location-fields">
    <SearchLov
      :label="t(config.parent)"
      :placeholder="t(config.selectParent)"
      :search-label="t(config.searchParent)"
      :icon="config.parentIcon"
      :options="areas"
      :model-value="parent"
      @update:model-value="change"
      @touched="seenParent = true"
      :error="(seenParent || parent) && !current ? t(config.missingParent) : ''"
    />
    <SearchLov
      v-model="child"
      :label="t(config.child)"
      :placeholder="t(config.selectChild)"
      :search-label="t(config.searchChild)"
      :icon="config.childIcon"
      :options="choices"
      :disabled="!current"
      @touched="seenChild = true"
      :hint="!current ? t(config.hint) : ''"
      :error="current && seenChild && !child ? t(config.missingChild) : ''"
    />
  </div>
</template>
<style scoped>
.location-fields {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 240px), 1fr));
  gap: 16px 22px;
}
</style>
