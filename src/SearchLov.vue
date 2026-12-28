<script setup lang="ts">
import { computed, ref, useId } from "vue";
import {
  IonButton,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonNote,
  IonPopover,
  IonSearchbar,
} from "@ionic/vue";
import { checkmarkOutline, chevronDownOutline, alertCircleOutline } from "ionicons/icons";
const props = defineProps<{
  label: string;
  placeholder: string;
  searchLabel: string;
  icon: string;
  options: { value: string; text: string }[];
  modelValue: string;
  disabled?: boolean;
  error?: string;
  hint?: string;
}>();
const emit = defineEmits<{ "update:modelValue": [string]; touched: [] }>();
const id = "lov-" + useId(),
  term = ref(""),
  open = ref(false),
  search = ref(),
  popup = ref();
const selected = computed(() => props.options.find((x) => x.value === props.modelValue));
const results = computed(() =>
  props.options.filter((x) =>
    x.text.toLocaleLowerCase().includes(term.value.trim().toLocaleLowerCase()),
  ),
);
function select(value: string) {
  emit("update:modelValue", value);
  popup.value.$el.dismiss();
}
function chooseFirst() {
  const first = results.value[0];
  if (first) select(first.value);
}
function dismissed() {
  open.value = false;
  term.value = "";
  emit("touched");
}
</script>
<template>
  <div class="lov" :class="{ invalid: error, expanded: open }">
    <IonLabel>
      {{ label }}
      <span aria-hidden="true">*</span>
    </IonLabel>
    <IonButton
      :id="id"
      expand="block"
      fill="outline"
      :disabled="disabled"
      aria-haspopup="dialog"
      :aria-expanded="open"
      :aria-invalid="!!error"
      :aria-label="label + ': ' + (selected?.text || placeholder)"
      :aria-describedby="id + '-note'"
    >
      <IonIcon :icon="icon" slot="start" />
      <span :class="{ placeholder: !selected }">{{ selected?.text || placeholder }}</span>
      <IonIcon :icon="chevronDownOutline" slot="end" />
    </IonButton>
    <IonNote :id="id + '-note'" :role="error ? 'alert' : undefined">
      <IonIcon v-if="error" :icon="alertCircleOutline" />
      {{ error || hint }}
    </IonNote>
    <IonPopover
      ref="popup"
      :trigger="id"
      :aria-label="label"
      size="cover"
      :show-backdrop="false"
      :arrow="false"
      alignment="start"
      side="bottom"
      class="lov-menu"
      @will-present="open = true"
      @did-present="search?.$el.setFocus()"
      @did-dismiss="dismissed"
    >
      <div class="lov-panel">
        <IonSearchbar
          ref="search"
          v-model="term"
          :placeholder="searchLabel"
          :aria-label="searchLabel"
          @keydown.enter.prevent="chooseFirst"
        />
        <IonList lines="none">
          <IonItem
            button
            :detail="false"
            v-for="opt in results"
            :key="opt.value"
            :class="{ chosen: modelValue === opt.value }"
            @click="select(opt.value)"
          >
            <IonLabel>{{ opt.text }}</IonLabel>
            <IonIcon v-if="modelValue === opt.value" :icon="checkmarkOutline" slot="end" />
          </IonItem>
          <IonItem v-if="!results.length">
            <IonNote role="status">{{ $t("No matches found") }}</IonNote>
          </IonItem>
        </IonList>
      </div>
    </IonPopover>
  </div>
</template>
<style>
.lov {
  min-width: 0;
}
.lov > ion-label {
  display: block;
  font-weight: 600;
  font-size: 14px;
  margin-bottom: 9px;
  color: var(--ink);
}
.lov > ion-label span {
  color: #d04942;
}
.lov ion-button[fill="outline"] {
  height: 50px;
  --border-width: 1px;
  --border-color: var(--ion-color-step-300, #ccd1d9);
  --padding-start: 14px;
  --padding-end: 14px;
  --background: var(--surface);
  font-weight: 500;
}
.lov ion-button::part(native) {
  justify-content: start;
}
.lov ion-button span {
  text-overflow: ellipsis;
  overflow: hidden;
  white-space: nowrap;
  flex: 1;
  text-align: left;
  pointer-events: none;
}
.lov ion-button ion-icon {
  color: var(--sub);
  pointer-events: none;
}
.lov ion-button ion-icon[slot="end"] {
  font-size: 16px;
  transition: transform 0.2s;
}
.lov ion-button[disabled] {
  --background: var(--canvas);
  opacity: 0.64;
}
.lov .placeholder {
  color: var(--sub);
  font-weight: 400;
}
.lov > ion-note {
  display: flex;
  align-items: center;
  gap: 5px;
  margin-top: 7px;
  line-height: 1.4;
  font-size: 12px;
}
.lov.invalid ion-button[fill="outline"] {
  --border-color: #db5555;
}
.lov.invalid > ion-note {
  color: var(--ion-color-danger, #bc3434);
}
.lov.expanded ion-button[fill="outline"],
.lov ion-button:focus-within {
  --border-color: var(--ion-color-primary);
  --box-shadow: 0 0 0 3px #f8b50024;
}
.lov.expanded ion-icon[slot="end"] {
  transform: rotate(180deg);
}
ion-popover.lov-menu {
  --offset-y: 5px;
  --box-shadow: 0 10px 36px #13213524;
  --background: var(--surface);
  --max-height: min(350px, 48vh);
}
.lov-menu::part(content) {
  border: 1px solid var(--line);
  border-radius: 13px;
}
.lov-panel ion-searchbar {
  position: sticky;
  top: 0;
  z-index: 3;
  background: var(--surface);
  --background: var(--soft);
  --box-shadow: none;
  --border-radius: 9px;
  --icon-color: var(--sub);
  padding: 10px;
  border-bottom: 1px solid var(--line);
}
.lov-panel ion-searchbar input {
  font-size: 14px !important;
}
.lov-panel ion-list {
  padding: 5px;
  background: var(--surface);
}
.lov-panel ion-item {
  --min-height: 43px;
  --border-radius: 8px;
  --padding-start: 12px;
  --inner-border-width: 0;
  --background: var(--surface);
}
.lov-panel .chosen {
  --background: var(--active);
  font-weight: 600;
}
.lov-panel ion-icon {
  font-size: 19px;
  color: var(--warm);
}
</style>
