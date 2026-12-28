<script setup lang="ts">
import { computed, ref, onMounted } from "vue";
import { useI18n } from "vue-i18n";
import {
  IonButton,
  IonIcon,
  IonCard,
  IonNote,
  IonSearchbar,
  IonInput,
  IonTextarea,
  IonModal,
  IonToggle,
  IonSpinner,
  IonToast,
  IonText,
  IonSelect,
  IonSelectOption,
  IonSegment,
  IonSegmentButton,
  IonLabel,
} from "@ionic/vue";
import {
  addOutline,
  pencilOutline,
  trashOutline,
  closeOutline,
  eyeOutline,
  peopleOutline,
  keyOutline,
  clipboardOutline,
  documentTextOutline,
  businessOutline,
  barChartOutline,
  qrCodeOutline,
  readerOutline,
} from "ionicons/icons";
import { api, type load } from "./api";
import { permissionLabels, type PermissionRecord } from "./role-options";
import Access from "./Access.vue";
const props = defineProps<{ data: Awaited<ReturnType<typeof load>> }>();
const emit = defineEmits<{ changed: [] }>();
const { t } = useI18n();
const icons: Record<string, string> = {
  review: clipboardOutline,
  policy: documentTextOutline,
  department: businessOutline,
  reports: barChartOutline,
  terminal: qrCodeOutline,
  audit: readerOutline,
};
const selectedRole = ref("Employee");
const list = ref<PermissionRecord[]>([]),
  tab = ref("list"),
  search = ref(""),
  filter = ref("All permissions"),
  revision = ref(0),
  loading = ref(true),
  failed = ref(false);
const selected = ref<PermissionRecord>(),
  mode = ref<"Add permission" | "Edit permission" | "Permission details" | "Delete permission">(
    "Add permission",
  ),
  open = ref(false),
  name = ref(""),
  description = ref(""),
  actions = ref<string[]>([]),
  busy = ref(false),
  error = ref(""),
  toast = ref("");
const display = (p: PermissionRecord) => (p.system ? t(p.name) : p.name);
const summary = (p: PermissionRecord) =>
  p.system
    ? t(p.description)
    : p.description || p.actions.map((k) => t(permissionLabels[k])).join(", ");
const shown = computed(() =>
  list.value.filter(
    (p) =>
      (filter.value === "All permissions" || p.system === (filter.value === "Built-in")) &&
      [display(p), summary(p), ...p.roles, ...p.actions.map((k) => t(permissionLabels[k]))]
        .join(" ")
        .toLocaleLowerCase()
        .includes(search.value.trim().toLocaleLowerCase()),
  ),
);
async function reload() {
  loading.value = true;
  failed.value = false;
  try {
    list.value = await api<PermissionRecord[]>("permissions");
  } catch {
    failed.value = true;
  } finally {
    loading.value = false;
  }
}
onMounted(reload);
function edit(p?: PermissionRecord, remove = false) {
  selected.value = p;
  name.value = p ? display(p) : "";
  description.value = p?.description || "";
  actions.value = [...(p?.actions || [])];
  error.value = "";
  mode.value = !p
    ? "Add permission"
    : p.system
      ? "Permission details"
      : remove
        ? "Delete permission"
        : "Edit permission";
  open.value = true;
}
function change(key: string, on: boolean) {
  actions.value = actions.value.filter((k) => k !== key);
  if (on) actions.value.push(key);
  error.value = "";
}
function message(e: unknown) {
  const m = (e as { response?: { data?: { message?: string } } }).response?.data?.message;
  return typeof m === "string" ? m : "Try again";
}
async function assign(url: string, body: object, method?: "PATCH") {
  if (busy.value) return;
  busy.value = true;
  try {
    await api(url, body, true, method);
    toast.value = "Done";
    emit("changed");
    revision.value++;
    await reload();
  } catch (e) {
    toast.value = message(e);
  } finally {
    busy.value = false;
  }
}
async function commit() {
  if (busy.value || mode.value === "Permission details") return;
  const p = selected.value,
    remove = mode.value === "Delete permission";
  if (!remove && !name.value.trim()) {
    error.value = "Enter a valid permission name";
    return;
  }
  if (!remove && !actions.value.length) {
    error.value = "Select at least one action";
    return;
  }
  busy.value = true;
  error.value = "";
  try {
    await api(
      p ? "permissions/" + p._id : "permissions",
      remove
        ? undefined
        : {
            name: name.value.trim(),
            description: description.value.trim(),
            actions: actions.value,
          },
      true,
      remove ? "DELETE" : p ? "PATCH" : "POST",
    );
    open.value = false;
    filter.value = "All permissions";
    search.value = "";
    toast.value = remove ? "Permission deleted" : p ? "Permission updated" : "Permission created";
    emit("changed");
    await reload();
  } catch (e) {
    error.value = message(e);
  } finally {
    busy.value = false;
  }
}
</script>
<template>
  <div class="role-page stack permissions-page">
    <div class="between role-top">
      <IonSegment v-model="tab" :aria-label="t('Permission management')">
        <IonSegmentButton value="list">
          <IonLabel>{{ t("Permission list") }}</IonLabel>
        </IonSegmentButton>
        <IonSegmentButton value="assign">
          <IonLabel>{{ t("Role assignments") }}</IonLabel>
        </IonSegmentButton>
      </IonSegment>
      <IonButton v-if="tab === 'list'" class="add-permission" @click="edit()">
        <IonIcon slot="start" :icon="addOutline" />
        {{ t("Add permission") }}
      </IonButton>
    </div>
    <IonButton v-if="failed" fill="outline" @click="reload">{{ t("Try again") }}</IonButton>
    <IonCard v-else-if="tab === 'list'" class="role-card">
      <div class="tools">
        <IonSearchbar
          v-model="search"
          :placeholder="t('Search permissions')"
          :aria-label="t('Search permissions')"
        />
        <IonSelect v-model="filter" :aria-label="t('Type')" interface="popover" fill="outline">
          <IonSelectOption
            v-for="f in ['All permissions', 'Built-in', 'Custom']"
            :key="f"
            :value="f"
          >
            {{ t(f) }}
          </IonSelectOption>
        </IonSelect>
      </div>
      <div class="role-row caption">
        <span>{{ t("Permission name") }} · {{ shown.length }}</span>
        <span>{{ t("Type") }}</span>
        <span>{{ t("Assigned roles") }}</span>
        <span>{{ t("Allowed actions") }}</span>
        <span>{{ t("Actions") }}</span>
      </div>
      <div v-if="loading" class="empty"><IonSpinner /></div>
      <div v-else-if="!shown.length" class="empty">{{ t("No matches found") }}</div>
      <div v-for="p in shown" :key="p._id" class="role-row record">
        <div class="identity">
          <span class="symbol" :class="{ custom: !p.system }">
            <IonIcon :icon="icons[p._id] || keyOutline" />
          </span>
          <div>
            <strong>{{ display(p) }}</strong>
            <small>{{ summary(p) }}</small>
          </div>
        </div>
        <div>
          <span class="kind" :class="{ custom: !p.system }">
            {{ t(p.system ? "Built-in" : "Custom") }}
          </span>
        </div>
        <div class="people" :title="p.roles.join(', ')">
          <IonIcon :icon="peopleOutline" />
          {{ p.roles.length }}
        </div>
        <span class="rights">{{ p.actions.map((k) => t(permissionLabels[k])).join(", ") }}</span>
        <div class="actions">
          <IonButton
            fill="clear"
            :aria-label="t(p.system ? 'Permission details' : 'Edit permission') + ': ' + display(p)"
            :title="t(p.system ? 'Permission details' : 'Edit permission')"
            @click="edit(p)"
          >
            <IonIcon slot="icon-only" :icon="p.system ? eyeOutline : pencilOutline" />
          </IonButton>
          <IonButton
            class="delete"
            fill="clear"
            :disabled="p.system"
            :title="t(p.system ? 'Built-in permissions are protected' : 'Delete permission')"
            :aria-label="t('Delete permission') + ': ' + display(p)"
            @click="edit(p, true)"
          >
            <IonIcon slot="icon-only" :icon="trashOutline" />
          </IonButton>
        </div>
      </div>
    </IonCard>
    <Access
      v-else-if="!loading"
      v-model:selected-role="selectedRole"
      :key="revision"
      :data="props.data"
      :permissions="list"
      @save="assign"
    />
    <IonModal
      class="role-dialog permission-dialog"
      :is-open="open"
      :backdrop-dismiss="!busy"
      @did-dismiss="open = false"
      :aria-label="t(mode)"
    >
      <form class="role-form stack" @submit.prevent="commit">
        <div class="between">
          <h2>{{ t(mode) }}</h2>
          <IonButton fill="clear" :disabled="busy" :aria-label="t('Close')" @click="open = false">
            <IonIcon slot="icon-only" :icon="closeOutline" />
          </IonButton>
        </div>
        <template v-if="mode === 'Delete permission' || selected?.system">
          <strong>{{ name }}</strong>
          <IonNote v-if="selected?.system">{{ summary(selected) }}</IonNote>
          <IonNote v-else-if="!selected?.roles.length">
            {{ t("This action cannot be undone") }}.
          </IonNote>
          <IonText v-else color="danger">
            {{ t("Unassign this permission from all roles before deleting") }}
          </IonText>
        </template>
        <template v-else>
          <IonInput
            fill="outline"
            :label="t('Permission name')"
            label-placement="stacked"
            v-model="name"
            :maxlength="64"
            @ion-input="error = ''"
          />
          <IonTextarea
            fill="outline"
            :label="t('Description')"
            label-placement="stacked"
            :rows="2"
            :maxlength="180"
            v-model="description"
          />
          <strong>{{ t("Allowed actions") }}</strong>
          <div class="grants">
            <IonToggle
              v-for="(label, k) in permissionLabels"
              :key="k"
              :checked="actions.includes(k)"
              @ion-change="change(k, $event.detail.checked)"
            >
              {{ t(label) }}
            </IonToggle>
          </div>
        </template>
        <div v-if="selected">
          <strong>{{ t("Assigned roles") }}</strong>
          <small>
            {{
              selected.roles.length
                ? selected.roles.map((r) => t(r)).join(", ")
                : t("No roles assigned")
            }}
          </small>
          <small v-if="selected.roles.length && mode === 'Edit permission'">
            {{ t("Changes apply to all assigned roles") }}.
          </small>
        </div>
        <IonText v-if="error" role="alert" color="danger">{{ t(error) }}</IonText>
        <div v-if="!selected?.system" class="actions">
          <IonButton fill="outline" :disabled="busy" @click="open = false">
            {{ t("Cancel") }}
          </IonButton>
          <IonButton
            class="commit"
            type="submit"
            :disabled="busy || (mode === 'Delete permission' && !!selected?.roles.length)"
            :color="mode === 'Delete permission' ? 'danger' : 'primary'"
          >
            <IonSpinner v-if="busy" />
            <template v-else>
              {{
                t(
                  mode === "Delete permission"
                    ? "Delete"
                    : mode === "Add permission"
                      ? "Create permission"
                      : "Save",
                )
              }}
            </template>
          </IonButton>
        </div>
      </form>
    </IonModal>
    <IonToast
      :is-open="!!toast"
      :message="toast ? t(toast) : ''"
      :duration="2400"
      @did-dismiss="toast = ''"
    />
  </div>
</template>
<style scoped src="./security.css"></style>
<style scoped>
.role-top ion-segment {
  width: min(365px, 100%);
  padding: 4px;
  background: var(--line);
  border-radius: 13px;
}
.role-top ion-segment-button {
  --indicator-height: 0;
  min-width: 0;
  min-height: 38px;
  text-transform: none;
  font-size: 13px;
  letter-spacing: 0;
  --color: var(--sub);
  --color-checked: var(--ink);
  --padding-start: 4px;
  --padding-end: 4px;
}
.role-top ion-segment-button.segment-button-checked {
  background: var(--surface);
  box-shadow: 0 1px 4px #15223b15;
  border-radius: 10px;
}
.role-row {
  grid-template-columns: minmax(220px, 2.45fr) 0.8fr 1fr 1.2fr 90px;
  padding-block: 17px;
}
.identity small {
  display: block;
  font-weight: 400;
  line-height: 1.45;
  font-size: 12px;
}
.tools ion-select {
  width: 184px;
}
.role-form small {
  line-height: 1.5;
}
@media (max-width: 780px) {
  .role-top {
    flex-wrap: wrap;
    gap: 12px;
  }
  .role-top ion-button {
    margin-left: auto;
  }
  .tools ion-select {
    width: 122px;
  }
  .tools {
    gap: 6px;
  }
  .identity {
    gap: 8px;
  }
  .record .actions {
    gap: 0;
  }
  .record ion-button {
    width: 33px;
  }
  .record .symbol {
    width: 29px;
    height: 32px;
  }
  .role-row {
    gap: 4px;
  }
  .tools ion-searchbar {
    min-width: 0;
  }
}
@media (max-width: 560px) {
  .tools {
    flex-wrap: wrap;
    gap: 10px;
  }
  .tools ion-select,
  .tools ion-searchbar {
    width: 100%;
    max-width: none;
  }
  .role-top ion-segment {
    width: 100%;
  }
}
</style>
