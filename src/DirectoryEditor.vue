<script setup lang="ts">
import { ref, computed } from "vue";
import { useI18n } from "vue-i18n";
import { IonModal, IonButton, IonInput, IonNote, IonIcon, IonText, IonSpinner } from "@ionic/vue";
import { trashOutline, closeOutline } from "ionicons/icons";
import { api } from "./api";
import type { Group, DirectoryConfig } from "./directory-config";
import SearchLov from "./SearchLov.vue";
const { t } = useI18n();
const props = defineProps<{ config: DirectoryConfig; groups: Group[] }>();
const emit = defineEmits<{ saved: [] }>();
type Entry = { name: string; parent?: string };
const visible = ref(false),
  childMode = ref(false),
  original = ref<Entry>(),
  remove = ref(false),
  name = ref(""),
  parent = ref(""),
  busy = ref(false),
  error = ref(""),
  submitted = ref(false);
const title = computed(() =>
  childMode.value
    ? remove.value
      ? props.config.deleteChild
      : original.value
        ? props.config.editChild
        : props.config.addChild
    : remove.value
      ? props.config.deleteParent
      : original.value
        ? props.config.editParent
        : props.config.addParent,
);
const options = computed(() =>
  props.groups
    .map((r) => r.name)
    .sort()
    .map((value) => ({ value, text: value })),
);
const invalidName = computed(() => !name.value.trim() || name.value.trim() === "*");
function open(branch: boolean, entry?: Entry, deleting = false, preferred = "") {
  childMode.value = branch;
  original.value = entry;
  remove.value = deleting;
  name.value = entry?.name || "";
  parent.value = entry?.parent || preferred;
  error.value = "";
  submitted.value = false;
  visible.value = true;
}
async function save() {
  if (busy.value) return;
  submitted.value = true;
  if (!remove.value && (invalidName.value || (childMode.value && !parent.value))) return;
  const old = original.value;
  const path =
    "directory/" +
    (childMode.value ? props.config.childPath : props.config.parentPath) +
    (old
      ? "?" +
        new URLSearchParams({
          name: old.name,
          ...(old.parent ? { [props.config.parentKey]: old.parent } : {}),
        })
      : "");
  const body = remove.value
    ? undefined
    : {
        name: name.value.trim(),
        ...(childMode.value ? { [props.config.parentKey]: parent.value } : {}),
      };
  busy.value = true;
  error.value = "";
  try {
    await api(path, body, true, remove.value ? "DELETE" : old ? "PATCH" : "POST");
    visible.value = false;
    emit("saved");
  } catch (e: unknown) {
    const message = (e as { response?: { data?: { message?: string } } }).response?.data?.message;
    error.value = typeof message === "string" ? message : "Try again";
  } finally {
    busy.value = false;
  }
}
defineExpose({ open });
</script>
<template>
  <IonModal
    class="directory-dialog"
    :is-open="visible"
    :backdrop-dismiss="!busy"
    :aria-label="t(title)"
    @did-dismiss="visible = false"
  >
    <form class="editor-body stack" @submit.prevent="save">
      <div class="between">
        <div class="flex">
          <span class="symbol" :class="{ danger: remove }">
            <IonIcon
              :icon="remove ? trashOutline : childMode ? config.childIcon : config.parentIcon"
            />
          </span>
          <h2>{{ t(title) }}</h2>
        </div>
        <IonButton fill="clear" :aria-label="t('Close')" :disabled="busy" @click="visible = false">
          <IonIcon slot="icon-only" :icon="closeOutline" />
        </IonButton>
      </div>
      <template v-if="remove">
        <div class="summary">
          <strong>{{ original?.name }}</strong>
          <small v-if="original?.parent">{{ original.parent }}</small>
        </div>
        <IonNote>{{ t("This action cannot be undone") }}.</IonNote>
      </template>
      <template v-else>
        <SearchLov
          v-if="childMode"
          v-model="parent"
          :label="t(config.parent)"
          :options="options"
          :icon="config.parentIcon"
          :placeholder="t(config.selectParent)"
          :search-label="t(config.searchParent)"
          :error="submitted && !parent ? t(config.missingParent) : ''"
        />
        <IonInput
          v-model="name"
          label-placement="stacked"
          :label="t(childMode ? config.childName : config.parentName)"
          fill="outline"
          :maxlength="100"
          :aria-invalid="submitted && invalidName"
          @ion-input="error = ''"
        />
        <IonText v-if="submitted && invalidName" color="danger" role="alert">
          {{ t("Enter a valid name") }}
        </IonText>
        <IonNote v-if="original">{{ t("Assigned employees will follow this change") }}.</IonNote>
      </template>
      <IonText v-if="error" role="alert" color="danger">{{ t(error) }}</IonText>
      <div class="flex actions">
        <IonButton fill="outline" :disabled="busy" @click="visible = false">
          {{ t("Cancel") }}
        </IonButton>
        <IonButton
          class="commit"
          :color="remove ? 'danger' : 'primary'"
          type="submit"
          :disabled="busy"
        >
          <IonSpinner v-if="busy" />
          <template v-else>{{ t(remove ? "Delete" : original ? "Save" : title) }}</template>
        </IonButton>
      </div>
    </form>
  </IonModal>
</template>
<style>
ion-modal.directory-dialog {
  --height: auto;
  --width: min(450px, 94vw);
  --max-height: 90dvh;
  --background: var(--surface);
}
.directory-dialog .editor-body {
  padding: 24px;
  overflow: auto;
  max-height: 88dvh;
  gap: 20px;
  font-size: 14px;
}
.directory-dialog .symbol {
  background: var(--active);
  color: var(--warm);
}
.directory-dialog .symbol.danger {
  background: #ffe9ea;
  color: #bd3035;
}
.directory-dialog .actions {
  justify-content: flex-end;
  margin-top: 4px;
}
.directory-dialog .summary {
  padding: 14px;
  border-radius: 12px;
  background: var(--canvas);
  overflow-wrap: anywhere;
}
</style>
