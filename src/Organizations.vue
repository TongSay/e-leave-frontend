<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import {
  IonButton,
  IonCard,
  IonContent,
  IonHeader,
  IonInput,
  IonModal,
  IonNote,
  IonToolbar,
  IonButtons,
  IonIcon,
  alertController,
} from "@ionic/vue";
import {
  addOutline,
  businessOutline,
  closeOutline,
  imageOutline,
  pencilOutline,
} from "ionicons/icons";
import { api, type load } from "./api";
import Admin from "./Admin.vue";

const props = defineProps<{ data: Awaited<ReturnType<typeof load>> }>();
const emit = defineEmits<{
  changed: [];
  save: [url: string, data: object];
}>();

type Organization = {
  _id: string;
  name: string;
  brandLogo?: string;
  site: string;
  active: boolean;
  deletedAt?: string;
  createdAt: string;
  members: number;
};
const organizations = ref<Organization[]>([]),
  loading = ref(false),
  saving = ref(false),
  error = ref(""),
  notice = ref(""),
  modal = ref(false),
  editingId = ref(""),
  logoPicker = ref<HTMLInputElement>();
const draft = ref({
  name: "",
  site: "",
  region: "Main Region",
  branch: "Main Branch",
  division: "General",
  department: "Administration",
  adminName: "",
  adminEmail: "",
  adminPassword: "",
  brandLogo: "",
});
const creating = computed(() => !editingId.value);
async function refresh() {
  loading.value = true;
  error.value = "";
  try {
    organizations.value = await api<Organization[]>("platform/organizations");
  } catch {
    error.value = "Could not load organizations";
  } finally {
    loading.value = false;
  }
}
function resetDraft() {
  draft.value = {
    name: "",
    site: "",
    region: "Main Region",
    branch: "Main Branch",
    division: "General",
    department: "Administration",
    adminName: "",
    adminEmail: "",
    adminPassword: "",
    brandLogo: "",
  };
}
function createOrganization() {
  editingId.value = "";
  error.value = "";
  notice.value = "";
  resetDraft();
  modal.value = true;
}
function editOrganization(item: Organization) {
  editingId.value = item._id;
  error.value = "";
  notice.value = "";
  draft.value = {
    ...draft.value,
    name: item.name,
    site: item.site,
    brandLogo: item.brandLogo || "",
  };
  modal.value = true;
}
function pickLogo() {
  logoPicker.value?.click();
}
function loadLogo(event: Event) {
  const file = (event.target as HTMLInputElement).files?.[0];
  if (!file) return;
  if (!/^image\/(png|jpeg)$/.test(file.type) || file.size > 1_000_000) {
    error.value = "Choose a PNG or JPEG logo smaller than 1 MB";
    return;
  }
  const reader = new FileReader();
  reader.onload = () => {
    draft.value.brandLogo = String(reader.result || "");
    error.value = "";
  };
  reader.onerror = () => (error.value = "Could not read the logo file");
  reader.readAsDataURL(file);
}
async function save() {
  if (saving.value) return;
  const v = draft.value;
  if (v.name.trim().length < 2 || v.site.trim().length < 2) {
    error.value = "Enter an organization name and site";
    return;
  }
  if (
    creating.value &&
    (!v.region.trim() || !v.branch.trim() || !v.division.trim() || !v.department.trim())
  ) {
    error.value = "Complete the first region, branch, division and department";
    return;
  }
  if (creating.value && (!v.adminName.trim() || !/^\S+@[^\s@]+\.[^\s@]+$/.test(v.adminEmail))) {
    error.value = "Enter the initial administrator's name and a valid email";
    return;
  }
  if (creating.value && v.adminPassword.length < 12) {
    error.value = "The initial administrator password must be at least 12 characters";
    return;
  }
  saving.value = true;
  error.value = "";
  try {
    const payload = creating.value
      ? { ...v, adminEmail: v.adminEmail.trim().toLowerCase() }
      : { name: v.name, site: v.site, brandLogo: v.brandLogo };
    await api(
      creating.value ? "platform/organizations" : `platform/organizations/${editingId.value}`,
      payload,
      true,
      creating.value ? "POST" : "PATCH",
    );
    modal.value = false;
    notice.value = creating.value
      ? "Organization created; its first System Administrator can now sign in"
      : "Organization updated";
    await refresh();
  } catch (e: any) {
    error.value = e?.response?.data?.message || "Could not save organization";
  } finally {
    saving.value = false;
  }
}
async function setEnabled(item: Organization, active: boolean) {
  try {
    await api(`platform/organizations/${item._id}`, { active }, true, "PATCH");
    notice.value = active ? "Organization enabled" : "Organization disabled";
    await refresh();
  } catch (e: any) {
    error.value = e?.response?.data?.message || "Could not change organization status";
  }
}
async function archive(item: Organization) {
  const alert = await alertController.create({
    header: "Archive organization?",
    message: `${item.name} will be disabled and its users will no longer be able to sign in. Records are retained.`,
    buttons: [
      { text: "Cancel", role: "cancel" },
      {
        text: "Archive",
        role: "destructive",
        handler: async () => {
          try {
            await api(`platform/organizations/${item._id}`, undefined, true, "DELETE");
            notice.value = "Organization archived; records were retained";
            await refresh();
          } catch (e: any) {
            error.value = e?.response?.data?.message || "Could not archive organization";
          }
        },
      },
    ],
  });
  await alert.present();
}
async function restore(item: Organization) {
  try {
    await api(`platform/organizations/${item._id}/restore`, {});
    notice.value = "Organization restored in disabled state; enable it when ready";
    await refresh();
  } catch (e: any) {
    error.value = e?.response?.data?.message || "Could not restore organization";
  }
}
onMounted(() => {
  if (props.data.platformAdmin) void refresh();
});
</script>
<template>
  <template v-if="props.data.platformAdmin">
    <section class="org-page stack">
      <div class="between org-heading">
        <div>
          <h2>Organizations</h2>
          <IonNote>Platform organization directory and access status</IonNote>
        </div>
        <IonButton @click="createOrganization">
          <IonIcon slot="start" :icon="addOutline" />
          Create organization
        </IonButton>
      </div>
      <IonNote v-if="notice" color="success">{{ notice }}</IonNote>
      <IonNote v-if="error" color="danger">{{ error }}</IonNote>
      <IonNote v-if="loading">Loading organizations…</IonNote>
      <div v-else class="org-list">
        <IonCard v-for="item in organizations" :key="item._id" class="org-card pad">
          <div class="org-card-main">
            <div class="org-logo">
              <img v-if="item.brandLogo" :src="item.brandLogo" :alt="item.name + ' logo'" />
              <IonIcon v-else :icon="businessOutline" />
            </div>
            <div class="org-info">
              <div class="between org-title">
                <h3>{{ item.name }}</h3>
                <span
                  class="org-state"
                  :class="item.deletedAt ? 'archived' : item.active ? 'enabled' : 'disabled'"
                >
                  {{ item.deletedAt ? "Archived" : item.active ? "Enabled" : "Disabled" }}
                </span>
              </div>
              <IonNote>{{ item.site }} · {{ item.members }} users</IonNote>
            </div>
            <div class="org-actions">
              <IonButton fill="clear" :disabled="!!item.deletedAt" @click="editOrganization(item)">
                <IonIcon slot="start" :icon="pencilOutline" />
                Edit
              </IonButton>
              <IonButton
                v-if="!item.deletedAt"
                fill="outline"
                :color="item.active ? 'warning' : 'success'"
                @click="setEnabled(item, !item.active)"
              >
                {{ item.active ? "Disable" : "Enable" }}
              </IonButton>
              <IonButton v-if="!item.deletedAt" fill="clear" color="danger" @click="archive(item)">
                Archive
              </IonButton>
              <IonButton v-else fill="outline" @click="restore(item)">Restore</IonButton>
            </div>
          </div>
        </IonCard>
        <IonCard v-if="!organizations.length" class="pad empty">No organizations yet</IonCard>
      </div>
    </section>
    <IonModal :is-open="modal" :can-dismiss="!saving" @did-dismiss="modal = false">
      <IonHeader class="ion-no-border">
        <IonToolbar>
          <h2>{{ creating ? "Create organization" : "Edit organization" }}</h2>
          <IonButtons slot="end">
            <IonButton :disabled="saving" aria-label="Close" @click="modal = false">
              <IonIcon slot="icon-only" :icon="closeOutline" />
            </IonButton>
          </IonButtons>
        </IonToolbar>
      </IonHeader>
      <IonContent>
        <div class="stack org-form pad">
          <IonInput
            v-model="draft.name"
            fill="outline"
            label-placement="stacked"
            label="Organization name *"
          />
          <IonInput
            v-model="draft.site"
            fill="outline"
            label-placement="stacked"
            label="Main site *"
          />
          <div class="org-logo-row">
            <div class="org-logo large">
              <img v-if="draft.brandLogo" :src="draft.brandLogo" alt="Organization logo preview" />
              <IonIcon v-else :icon="imageOutline" />
            </div>
            <div class="stack">
              <strong>Organization logo</strong>
              <IonNote>PNG or JPEG, up to 1 MB</IonNote>
              <IonButton fill="outline" @click="pickLogo">Choose logo</IonButton>
              <IonButton v-if="draft.brandLogo" fill="clear" @click="draft.brandLogo = ''">
                Remove logo
              </IonButton>
            </div>
            <input
              ref="logoPicker"
              type="file"
              accept="image/png,image/jpeg"
              hidden
              @change="loadLogo"
            />
          </div>
          <template v-if="creating">
            <h3>First branch and work unit</h3>
            <IonInput
              v-model="draft.region"
              fill="outline"
              label-placement="stacked"
              label="Region *"
            />
            <IonInput
              v-model="draft.branch"
              fill="outline"
              label-placement="stacked"
              label="Branch *"
            />
            <IonInput
              v-model="draft.division"
              fill="outline"
              label-placement="stacked"
              label="Division *"
            />
            <IonInput
              v-model="draft.department"
              fill="outline"
              label-placement="stacked"
              label="Department *"
            />
            <h3>Initial System Administrator</h3>
            <IonInput
              v-model="draft.adminName"
              fill="outline"
              label-placement="stacked"
              label="Administrator name *"
            />
            <IonInput
              v-model="draft.adminEmail"
              type="email"
              fill="outline"
              label-placement="stacked"
              label="Administrator email *"
            />
            <IonInput
              v-model="draft.adminPassword"
              type="password"
              autocomplete="new-password"
              fill="outline"
              label-placement="stacked"
              label="Temporary password (12+ characters) *"
            />
            <IonNote>
              The account is created inside this organization and does not receive platform-wide
              access.
            </IonNote>
          </template>
          <IonNote v-if="error" color="danger">{{ error }}</IonNote>
          <IonButton :disabled="saving" expand="block" @click="save">
            {{ saving ? "Saving…" : creating ? "Create organization" : "Save changes" }}
          </IonButton>
        </div>
      </IonContent>
    </IonModal>
  </template>
  <Admin
    v-if="props.data.me.rights.includes('admin')"
    :data="props.data"
    page="Organization"
    @save="(url, body) => emit('save', url, body)"
  />
</template>
<style scoped>
.org-page {
  min-width: 0;
}
.org-list {
  display: grid;
  gap: 12px;
}
.org-card {
  margin: 0;
}
.org-card-main {
  display: flex;
  align-items: center;
  gap: 16px;
}
.org-logo {
  width: 58px;
  height: 58px;
  flex: 0 0 58px;
  display: grid;
  place-items: center;
  border-radius: 14px;
  background: var(--surface);
  color: var(--ion-color-primary);
  overflow: hidden;
}
.org-logo img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}
.org-logo ion-icon {
  font-size: 28px;
}
.org-info {
  flex: 1;
  min-width: 0;
}
.org-title {
  gap: 12px;
}
.org-title h3 {
  margin: 0 0 8px;
}
.org-state {
  white-space: nowrap;
  border-radius: 20px;
  padding: 5px 10px;
  font-size: 12px;
  font-weight: 700;
}
.org-state.enabled {
  background: #e7f7ee;
  color: #167344;
}
.org-state.disabled {
  background: #fff4df;
  color: #8a5a00;
}
.org-state.archived {
  background: #f1e9eb;
  color: #7a3948;
}
.org-actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  justify-content: flex-end;
}
.org-heading {
  gap: 16px;
}
.org-heading h2 {
  margin-bottom: 4px;
}
.org-form {
  gap: 16px;
}
.org-form h3 {
  margin: 8px 0 0;
}
.org-logo-row {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 14px;
  border: 1px solid var(--ion-color-step-150, #ddd);
  border-radius: 14px;
}
.org-logo.large {
  width: 86px;
  height: 86px;
  flex-basis: 86px;
}
@media (max-width: 720px) {
  .org-card-main {
    align-items: flex-start;
    flex-wrap: wrap;
  }
  .org-info {
    width: calc(100% - 75px);
  }
  .org-actions {
    width: 100%;
    justify-content: flex-start;
  }
  .org-heading {
    align-items: flex-start;
    flex-direction: column;
  }
}
</style>
