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
  IonModal,
  IonToggle,
  IonSpinner,
  IonToast,
  IonText,
  IonSelect,
  IonSelectOption,
} from "@ionic/vue";
import {
  addOutline,
  pencilOutline,
  trashOutline,
  closeOutline,
  shieldCheckmarkOutline,
  lockClosedOutline,
  peopleOutline,
  personOutline,
  createOutline,
} from "ionicons/icons";
import { api } from "./api";
import { type RoleRecord, type PermissionRecord, permissionLabels } from "./role-options";
const emit = defineEmits<{ changed: [] }>();
const { t } = useI18n();
const permissions = ref<PermissionRecord[]>([]);
const roles = ref<RoleRecord[]>([]),
  loading = ref(false),
  failed = ref(false),
  search = ref(""),
  filter = ref("All roles");
const selected = ref<RoleRecord>(),
  mode = ref<"Add role" | "Edit role" | "Delete role" | "Role details">("Add role"),
  open = ref(false),
  name = ref(""),
  rights = ref<string[]>([]),
  busy = ref(false),
  error = ref(""),
  toast = ref("");
const display = (r: RoleRecord) => (r.system ? t(r.name) : r.name);
const shown = computed(() =>
  roles.value.filter(
    (r) =>
      (filter.value === "All roles" || r.system === (filter.value === "Built-in")) &&
      display(r).toLocaleLowerCase().includes(search.value.trim().toLocaleLowerCase()),
  ),
);
async function reload() {
  loading.value = true;
  failed.value = false;
  try {
    [roles.value, permissions.value] = await Promise.all([
      api<RoleRecord[]>("roles"),
      api<PermissionRecord[]>("permissions"),
    ]);
  } catch {
    failed.value = true;
  } finally {
    loading.value = false;
  }
}
onMounted(reload);
function edit(r?: RoleRecord, deleting = false) {
  selected.value = r;
  name.value = r?.name || "";
  rights.value = [...(r?.rights || [])];
  error.value = "";
  mode.value = !r
    ? "Add role"
    : deleting
      ? "Delete role"
      : r.name === "System Administrator"
        ? "Role details"
        : "Edit role";
  open.value = true;
}
function change(permission: string, checked: boolean) {
  rights.value = rights.value.filter((x) => x !== permission);
  if (checked) rights.value.push(permission);
}
async function commit() {
  if (busy.value || mode.value === "Role details") return;
  if (!name.value.trim()) {
    error.value = "Enter a valid role name";
    return;
  }
  const r = selected.value,
    remove = mode.value === "Delete role";
  error.value = "";
  busy.value = true;
  try {
    await api(
      r ? "roles/" + r._id : "roles",
      remove ? undefined : { name: name.value.trim(), rights: rights.value },
      true,
      remove ? "DELETE" : r ? "PATCH" : "POST",
    );
    open.value = false;
    search.value = "";
    filter.value = "All roles";
    toast.value = remove ? "Role deleted" : r ? "Role updated" : "Role created";
    emit("changed");
    await reload();
  } catch (e: unknown) {
    const message = (e as { response?: { data?: { message?: string } } }).response?.data?.message;
    error.value = typeof message === "string" ? message : "Try again";
  } finally {
    busy.value = false;
  }
}
</script>
<template>
  <div class="role-page stack">
    <div class="between role-top">
      <div>
        <h2>{{ t("Role management") }}</h2>
        <IonNote>{{ t("Manage roles and their permissions") }}</IonNote>
      </div>
      <IonButton class="add-role" @click="edit()">
        <IonIcon slot="start" :icon="addOutline" />
        {{ t("Add role") }}
      </IonButton>
    </div>
    <IonCard class="role-card">
      <div class="tools">
        <IonSearchbar
          v-model="search"
          :placeholder="t('Search roles')"
          :aria-label="t('Search roles')"
        />
        <IonSelect v-model="filter" :aria-label="t('Type')" interface="popover" fill="outline">
          <IonSelectOption v-for="f in ['All roles', 'Built-in', 'Custom']" :key="f" :value="f">
            {{ t(f) }}
          </IonSelectOption>
        </IonSelect>
      </div>
      <div class="role-row caption">
        <span>{{ t("Role name") }} · {{ shown.length }}</span>
        <span>{{ t("Type") }}</span>
        <span>{{ t("Employees") }}</span>
        <span>{{ t("Permissions") }}</span>
        <span>{{ t("Actions") }}</span>
      </div>
      <div v-if="loading" class="empty"><IonSpinner /></div>
      <div v-else-if="failed" class="empty">
        <IonButton fill="outline" @click="reload">{{ t("Try again") }}</IonButton>
      </div>
      <div v-else-if="!shown.length" class="empty">{{ t("No matches found") }}</div>
      <template v-else>
        <div v-for="r in shown" :key="r._id" class="role-row record">
          <div class="identity">
            <span class="symbol" :class="{ custom: !r.system }">
              <IonIcon
                :icon="
                  r.name === 'System Administrator'
                    ? shieldCheckmarkOutline
                    : r.system
                      ? personOutline
                      : createOutline
                "
              />
            </span>
            <div>
              <strong>{{ display(r) }}</strong>
              <small>
                {{ t(r.system ? "Built-in" : "Custom") }} · {{ t("Employees") }}: {{ r.members }}
              </small>
            </div>
          </div>
          <div>
            <span class="kind" :class="{ custom: !r.system }">
              {{ t(r.system ? "Built-in" : "Custom") }}
            </span>
          </div>
          <div class="people">
            <IonIcon :icon="peopleOutline" />
            {{ r.members }}
          </div>
          <span class="rights">
            {{
              r.rights.includes("admin")
                ? t("Full access")
                : r.rights.length
                  ? r.rights.length
                  : t("Basic access")
            }}
          </span>
          <div class="actions">
            <IonButton
              fill="clear"
              :title="t(r.name === 'System Administrator' ? 'Role details' : 'Edit role')"
              :aria-label="
                t(r.name === 'System Administrator' ? 'Role details' : 'Edit role') +
                ': ' +
                display(r)
              "
              @click="edit(r)"
            >
              <IonIcon
                slot="icon-only"
                :icon="r.name === 'System Administrator' ? lockClosedOutline : pencilOutline"
              />
            </IonButton>
            <IonButton
              fill="clear"
              class="delete"
              :disabled="r.system"
              :title="t(r.system ? 'Built-in roles cannot be deleted' : 'Delete role')"
              :aria-label="t('Delete role') + ': ' + display(r)"
              @click="edit(r, true)"
            >
              <IonIcon slot="icon-only" :icon="trashOutline" />
            </IonButton>
          </div>
        </div>
      </template>
    </IonCard>
    <IonModal
      class="role-dialog"
      :is-open="open"
      :backdrop-dismiss="!busy"
      @did-dismiss="open = false"
      :aria-label="t(mode)"
    >
      <form class="role-form stack" @submit.prevent="commit">
        <div class="between">
          <h2>{{ t(mode) }}</h2>
          <IonButton fill="clear" :aria-label="t('Close')" :disabled="busy" @click="open = false">
            <IonIcon slot="icon-only" :icon="closeOutline" />
          </IonButton>
        </div>
        <template v-if="mode === 'Delete role'">
          <strong>{{ name }}</strong>
          <IonNote>{{ t("This action cannot be undone") }}.</IonNote>
        </template>
        <template v-else-if="mode === 'Role details'">
          <strong>{{ t("System Administrator") }}</strong>
          <IonNote>{{ t("This role has full access and cannot be changed") }}</IonNote>
        </template>
        <template v-else>
          <IonInput
            fill="outline"
            label-placement="stacked"
            :label="t('Role name')"
            v-model="name"
            :maxlength="64"
            :readonly="selected?.system"
            @ion-input="error = ''"
          />
          <div>
            <strong>{{ t("Permissions") }}</strong>
            <small>{{ t("All roles include basic employee access") }}</small>
          </div>
          <div class="grants">
            <IonToggle
              v-for="permission in permissions"
              :key="permission._id"
              :checked="rights.includes(permission._id)"
              @ion-change="change(permission._id, $event.detail.checked)"
            >
              {{ permission.system ? t(permission.name) : permission.name }}
              <small v-if="!permission.system">
                {{ permission.actions.map((k) => t(permissionLabels[k])).join(", ") }}
              </small>
            </IonToggle>
          </div>
        </template>
        <IonText role="alert" v-if="error" color="danger">{{ t(error) }}</IonText>
        <div v-if="mode !== 'Role details'" class="actions">
          <IonButton fill="outline" :disabled="busy" @click="open = false">
            {{ t("Cancel") }}
          </IonButton>
          <IonButton
            class="commit"
            type="submit"
            :disabled="busy"
            :color="mode === 'Delete role' ? 'danger' : 'primary'"
          >
            <IonSpinner v-if="busy" />
            <template v-else>
              {{
                t(mode === "Delete role" ? "Delete" : mode === "Add role" ? "Create role" : "Save")
              }}
            </template>
          </IonButton>
        </div>
      </form>
    </IonModal>
    <IonToast
      :is-open="!!toast"
      :message="toast ? t(toast) : ''"
      :duration="2000"
      @did-dismiss="toast = ''"
    />
  </div>
</template>
<style scoped src="./security.css"></style>
