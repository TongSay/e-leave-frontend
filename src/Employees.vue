<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import {
  IonButton,
  IonIcon,
  IonCard,
  IonNote,
  IonSearchbar,
  IonSelect,
  IonSelectOption,
  IonModal,
  IonHeader,
  IonToolbar,
  IonButtons,
  IonContent,
  IonFooter,
  IonInput,
  IonToggle,
  IonCheckbox,
  IonText,
  IonToast,
} from "@ionic/vue";
import {
  addOutline,
  eyeOutline,
  pencilOutline,
  trashOutline,
  closeOutline,
  refreshOutline,
  chevronBackOutline,
  chevronForwardOutline,
  peopleOutline,
  briefcaseOutline,
  shieldCheckmarkOutline,
  personOutline,
} from "ionicons/icons";
import { api, memberships, type Person, type load } from "./api";
import { groupRows, locations, departments } from "./directory-config";
import CascadeLov from "./CascadeLov.vue";
const props = defineProps<{ data: Awaited<ReturnType<typeof load>> }>();
const emit = defineEmits<{ changed: [] }>();
const { t } = useI18n();
const query = ref(""),
  role = ref(""),
  department = ref(""),
  status = ref(""),
  page = ref(0),
  size = 10;
const active = computed(() => props.data.people.filter((p) => p.active).length);
const filtered = computed(() => {
  const words = query.value.trim().toLocaleLowerCase().split(/\s+/);
  return props.data.people.filter((p) => {
    const roles = memberships(p);
    const text = [
      p.name,
      p.email,
      p.position,
      p.team,
      p.group,
      p.division,
      p.department,
      p.regional,
      p.branch === "*" ? t("All Branches") : p.branch,
      ...roles,
      ...roles.map((r) => t(r)),
    ]
      .join(" ")
      .toLocaleLowerCase();
    return (
      words.every((w) => text.includes(w)) &&
      (!role.value || roles.includes(role.value)) &&
      (!department.value || department.value === p.department) &&
      (!status.value || p.active === (status.value === "Active"))
    );
  });
});
watch([query, role, department, status], () => (page.value = 0));
watch(
  () => filtered.value.length,
  (n) => (page.value = Math.max(0, Math.min(page.value, Math.ceil(n / size) - 1))),
);
function reset() {
  query.value = role.value = department.value = status.value = "";
  page.value = 0;
}
const initials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((x) => x[0])
    .join("")
    .toUpperCase();
const actions = [
  ["Employee details", eyeOutline],
  ["Edit employee", pencilOutline],
  ["Delete employee", trashOutline],
] as const;
const selected = ref<Person>(),
  mode = ref(""),
  busy = ref(false),
  error = ref(""),
  toast = ref("");
const editing = computed(() => ["Add employee", "Edit employee"].includes(mode.value));
const orgFields = ref<InstanceType<typeof CascadeLov>>(),
  locationFields = ref<InstanceType<typeof CascadeLov>>();
function draft(p?: Person) {
  return {
    name: p?.name ?? "",
    email: p?.email ?? "",
    position: p?.position ?? "",
    group: p?.group ?? "",
    team: p?.team ?? "",
    division: p?.division ?? "",
    department: p?.department ?? "",
    regional: p?.regional ?? "",
    branch: p?.branch ?? "",
    manager: p?.manager ?? "",
    roles: p ? [...memberships(p)] : ["Employee"],
    active: p?.active ?? true,
    password: "",
  };
}
const f = ref(draft());
function open(next: string, p?: Person) {
  selected.value = p;
  f.value = draft(p);
  error.value = "";
  mode.value = next;
}
function close() {
  mode.value = "";
  f.value.password = "";
  error.value = "";
}
const reportsTo: Record<string, string> = {
  Employee: "Unit Manager",
  "Unit Manager": "Department Head",
  "Department Head": "Division Head",
  "Division Head": "CEO",
};
const hierarchyRole = computed(
  () =>
    ["CEO", "Division Head", "Department Head", "Unit Manager", "Employee"].find((r) =>
      f.value.roles.includes(r),
    ) || "",
);
const managerRole = computed(() => reportsTo[hierarchyRole.value] || "");
const managerCandidates = computed(() =>
  props.data.people.filter(
    (p) =>
      p.active &&
      p._id !== selected.value?._id &&
      (!managerRole.value || memberships(p).includes(managerRole.value)),
  ),
);
const details = computed(() => {
  const v = f.value;
  return {
    Email: v.email,
    Position: v.position,
    Division: v.division,
    Department: v.department,
    Region: v.regional,
    Branch: v.branch === "*" ? t("All Branches") : v.branch,
    Team: v.team,
    Group: v.group,
    Manager: props.data.people.find((x) => x._id === v.manager)?.name,
    Roles: v.roles.map((x) => t(x)).join(", "),
    Status: t(v.active ? "Active" : "Inactive"),
  };
});
function toggle(r: string, checked: boolean) {
  const names = new Set(f.value.roles);
  if (checked) names.add(r);
  else names.delete(r);
  f.value.roles = [...names];
}
async function save() {
  if (busy.value) return;
  const v = f.value,
    p = selected.value,
    remove = mode.value === "Delete employee";
  error.value = "";
  if (!remove) {
    const org = orgFields.value?.validate(),
      loc = locationFields.value?.validate();
    if (
      v.name.trim().length < 2 ||
      !v.position.trim() ||
      !/^\S+@[^\s@]+\.[^\s@]+$/.test(v.email.trim())
    )
      error.value = "Enter a name, valid email and position";
    else if (org === false || loc === false) error.value = "Complete the work assignment";
    else if (!v.roles.length) error.value = "Select at least one role";
    else if ((!p || v.password) && v.password.length < 12) error.value = "At least 12 characters";
    if (error.value) return;
  }
  busy.value = true;
  try {
    await api(
      p ? "employees/" + p._id : "employees",
      remove ? undefined : { ...v, email: v.email.trim(), password: v.password || undefined },
      true,
      remove ? "DELETE" : p ? "PATCH" : "POST",
    );
    if (!p) reset();
    close();
    emit("changed");
    toast.value = remove ? "Employee deleted" : p ? "Employee updated" : "Employee created";
  } catch (e) {
    const msg = (e as { response?: { data?: { message?: unknown } } }).response?.data?.message;
    error.value = typeof msg === "string" ? msg : msg ? "Invalid input" : "Try again";
  } finally {
    busy.value = false;
  }
}
</script>
<template>
  <div class="staff stack">
    <div class="between heading">
      <div>
        <h2>{{ t("Employee directory") }}</h2>
        <ion-note>
          {{ data.people.length }} {{ t("Employees") }} · {{ active }} {{ t("Active") }} ·
          {{ data.people.length - active }} {{ t("Inactive") }}
        </ion-note>
      </div>
      <ion-button class="add" @click="open('Add employee')">
        <ion-icon slot="start" :icon="addOutline" />
        {{ t("Add employee") }}
      </ion-button>
    </div>
    <ion-card>
      <div class="filters">
        <ion-searchbar
          v-model="query"
          :aria-label="t('Search employees')"
          :placeholder="t('Search name, email, position…')"
        />
        <ion-select
          v-model="department"
          :aria-label="t('Department')"
          fill="outline"
          interface="popover"
          :placeholder="t('All Departments')"
        >
          <ion-select-option value="">{{ t("All Departments") }}</ion-select-option>
          <ion-select-option
            v-for="d in data.org.divisions.flatMap((x) => x.departments).sort()"
            :key="d"
            :value="d"
          >
            {{ d }}
          </ion-select-option>
        </ion-select>
        <ion-select
          v-model="role"
          :aria-label="t('Role')"
          fill="outline"
          interface="popover"
          :placeholder="t('All roles')"
        >
          <ion-select-option value="">{{ t("All roles") }}</ion-select-option>
          <ion-select-option v-for="r in data.roles" :key="r" :value="r">
            {{ t(r) }}
          </ion-select-option>
        </ion-select>
        <ion-select
          v-model="status"
          :aria-label="t('Status')"
          fill="outline"
          interface="popover"
          :placeholder="t('All statuses')"
        >
          <ion-select-option value="">{{ t("All statuses") }}</ion-select-option>
          <ion-select-option v-for="s in ['Active', 'Inactive']" :key="s" :value="s">
            {{ t(s) }}
          </ion-select-option>
        </ion-select>
        <ion-button fill="clear" :aria-label="t('Reset')" :title="t('Reset')" @click="reset">
          <ion-icon slot="icon-only" :icon="refreshOutline" />
        </ion-button>
      </div>
      <div class="line labels">
        <span v-for="k in ['Employee', 'Department', 'Roles', 'Status', 'Actions']" :key="k">
          {{ t(k) }}
        </span>
      </div>
      <div
        v-for="p in filtered.slice(page * size, (page + 1) * size)"
        :key="p._id"
        class="line record"
      >
        <div class="identity">
          <span class="symbol">{{ initials(p.name) }}</span>
          <div>
            <strong>{{ p.name }}</strong>
            <small>{{ p.email }}</small>
          </div>
        </div>
        <div class="work">
          {{ p.department }}
          <small>{{ p.position }}</small>
        </div>
        <div class="tags">
          <span
            v-for="r in memberships(p)"
            :key="r"
            :class="{ admin: r === 'System Administrator' }"
          >
            {{ t(r) }}
          </span>
        </div>
        <div class="state">
          <span :class="{ online: p.active }">{{ t(p.active ? "Active" : "Inactive") }}</span>
        </div>
        <div class="tools">
          <ion-button
            v-for="[label, icon] in actions"
            :key="label"
            fill="clear"
            :disabled="p._id === data.me._id && label !== 'Employee details'"
            :aria-label="t(label) + ': ' + p.name"
            :title="t(label)"
            @click="open(label, p)"
          >
            <ion-icon slot="icon-only" :icon="icon" />
          </ion-button>
        </div>
      </div>
      <div v-if="!filtered.length" class="empty stack">
        <ion-icon :icon="peopleOutline" />
        {{ t("No matches found") }}
        <ion-button fill="outline" @click="reset">{{ t("Reset") }}</ion-button>
      </div>
      <div v-else class="pager between">
        <ion-note>
          {{ page * size + 1 }}–{{ Math.min(filtered.length, page * size + size) }} /
          {{ filtered.length }} {{ t("Employees") }}
        </ion-note>
        <div class="tools">
          <ion-button
            fill="outline"
            :disabled="page === 0"
            :aria-label="t('Previous')"
            @click="page--"
          >
            <ion-icon slot="icon-only" :icon="chevronBackOutline" />
          </ion-button>
          <ion-button
            fill="outline"
            :disabled="page * size + size >= filtered.length"
            :aria-label="t('Next')"
            @click="page++"
          >
            <ion-icon slot="icon-only" :icon="chevronForwardOutline" />
          </ion-button>
        </div>
      </div>
    </ion-card>
  </div>
  <ion-modal
    :is-open="!!mode"
    :can-dismiss="!busy"
    :aria-label="t(mode || 'Employees')"
    class="staff-dialog"
    :class="{ confirm: mode === 'Delete employee' }"
    @did-dismiss="close"
  >
    <ion-header class="ion-no-border">
      <ion-toolbar>
        <h2>{{ t(mode || "Employees") }}</h2>
        <ion-buttons slot="end">
          <ion-button :disabled="busy" :aria-label="t('Close')" @click="close">
            <ion-icon slot="icon-only" :icon="closeOutline" />
          </ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>
    <ion-content>
      <div class="stack pad">
        <template v-if="editing">
          <h3>
            <ion-icon :icon="personOutline" />
            {{ t("Employee details") }}
          </h3>
          <div class="staff-pair">
            <ion-input
              v-model="f.name"
              fill="outline"
              label-placement="stacked"
              :label="t('Name') + ' *'"
              required
            />
            <ion-input
              v-model="f.email"
              type="email"
              fill="outline"
              label-placement="stacked"
              :label="t('Email') + ' *'"
              required
            />
            <ion-input
              v-model="f.position"
              fill="outline"
              label-placement="stacked"
              :label="t('Position') + ' *'"
              required
            />
            <ion-input
              v-model="f.password"
              type="password"
              autocomplete="new-password"
              :maxlength="128"
              fill="outline"
              label-placement="stacked"
              :label="selected ? t('New password') : t('Password') + ' *'"
              :placeholder="
                selected ? t('Leave blank to keep current password') : t('At least 12 characters')
              "
            />
          </div>
          <h3>
            <ion-icon :icon="briefcaseOutline" />
            {{ t("Work assignment") }}
          </h3>
          <CascadeLov
            ref="orgFields"
            :config="departments"
            :groups="groupRows(data.org.divisions)"
            v-model:parent="f.division"
            v-model:child="f.department"
          />
          <CascadeLov
            v-if="data.org.regions?.length"
            ref="locationFields"
            allow-all
            :config="locations"
            :groups="groupRows(data.org.regions)"
            v-model:parent="f.regional"
            v-model:child="f.branch"
          />
          <div class="staff-pair">
            <ion-input
              v-model="f.team"
              fill="outline"
              label-placement="stacked"
              :label="t('Team')"
            />
            <ion-input
              v-model="f.group"
              fill="outline"
              label-placement="stacked"
              :label="t('Group')"
            />
          </div>
          <ion-select
            v-if="hierarchyRole !== 'CEO' || f.manager"
            v-model="f.manager"
            interface="popover"
            fill="outline"
            label-placement="stacked"
            :label="t(managerRole || 'Manager')"
            :placeholder="t('Not assigned')"
            :required="!!managerRole"
          >
            <ion-select-option value="" :disabled="!!managerRole">
              {{ t("Not assigned") }}
            </ion-select-option>
            <ion-select-option v-for="p in managerCandidates" :key="p._id" :value="p._id">
              {{ p.name }}
            </ion-select-option>
          </ion-select>
          <h3>
            <ion-icon :icon="shieldCheckmarkOutline" />
            {{ t("Roles") }} · {{ f.roles.length }}
          </h3>
          <ion-note>{{ t("Select one or more roles. Permissions are combined.") }}</ion-note>
          <div class="staff-pair checks">
            <ion-checkbox
              v-for="r in data.roles"
              :key="r"
              label-placement="end"
              justify="start"
              :checked="f.roles.includes(r)"
              @ion-change="toggle(r, $event.detail.checked)"
            >
              {{ t(r) }}
            </ion-checkbox>
          </div>
          <ion-toggle v-model="f.active" justify="space-between">{{ t("Active") }}</ion-toggle>
        </template>
        <template v-else-if="selected">
          <div class="identity">
            <span class="symbol">{{ initials(selected.name) }}</span>
            <div>
              <strong>{{ selected.name }}</strong>
              <small>{{ selected.email }}</small>
            </div>
          </div>
          <p v-if="mode === 'Delete employee'">
            {{
              t(
                "Remove this employee and revoke access? History is preserved and the email stays reserved.",
              )
            }}
          </p>
          <div v-else class="staff-pair">
            <div v-for="(v, k) in details" :key="k">
              <small>{{ t(k) }}</small>
              {{ v || "—" }}
            </div>
          </div>
        </template>
      </div>
    </ion-content>
    <ion-footer class="ion-no-border">
      <ion-text color="danger" v-if="error" role="alert">{{ t(error) }}</ion-text>
      <div class="tools">
        <ion-button fill="outline" :disabled="busy" @click="close">
          {{ t(editing || mode === "Delete employee" ? "Cancel" : "Close") }}
        </ion-button>
        <ion-button
          v-if="mode === 'Employee details' && selected?._id !== data.me._id"
          @click="mode = 'Edit employee'"
        >
          {{ t("Edit employee") }}
        </ion-button>
        <ion-button
          v-else-if="editing || mode === 'Delete employee'"
          class="commit"
          :color="editing ? 'primary' : 'danger'"
          :disabled="busy"
          @click="save"
        >
          {{ t(editing ? "Save" : "Delete") }}
        </ion-button>
      </div>
    </ion-footer>
  </ion-modal>
  <ion-toast
    :is-open="!!toast"
    :message="t(toast || 'Employees')"
    :duration="2200"
    @did-dismiss="toast = ''"
  />
</template>
<style scoped>
.staff {
  max-width: 1150px;
  margin: auto;
  gap: 22px;
}
.heading h2 {
  font-size: 22px;
  margin-bottom: 5px;
}
.add {
  flex: none;
}
.filters {
  display: grid;
  grid-template-columns:
    minmax(210px, 2fr) minmax(158px, 1fr) minmax(115px, 1fr) minmax(125px, 0.8fr)
    40px;
  gap: 12px;
  padding: 20px 22px;
  align-items: center;
}
.filters ion-searchbar {
  padding: 0;
  --background: var(--canvas);
  --box-shadow: none;
  --border-radius: 10px;
}
.filters ion-select {
  min-height: 44px;
  --border-color: var(--line);
  --padding-start: 12px;
  min-width: 0;
  width: 100%;
}
.filters ion-button,
.staff .tools ion-button {
  --padding-start: 0;
  --padding-end: 0;
  width: 36px;
  height: 36px;
  --color: var(--nav);
}
.line {
  display: grid;
  grid-template-columns: minmax(190px, 1.5fr) 1fr 1.1fr 0.62fr 114px;
  align-items: center;
  gap: 14px;
  padding: 19px 22px;
  border-top: 1px solid var(--line);
  overflow-wrap: anywhere;
}
.labels {
  padding-block: 13px;
  background: var(--soft);
  font-weight: 600;
  color: var(--sub);
  font-size: 12px;
}
.labels span:last-child {
  text-align: right;
  padding-right: 8px;
}
.record:hover {
  background: var(--soft);
}
.identity,
.tools,
.tags,
h3 {
  display: flex;
  align-items: center;
  gap: 12px;
}
.identity .symbol {
  border-radius: 50%;
  width: 40px;
  height: 40px;
  background: #e9efff;
  color: #435c98;
  font-size: 13px;
  font-weight: 650;
  flex: none;
}
.record:nth-child(3n + 1) .symbol {
  background: #e2f5f0;
  color: #25675c;
}
.record:nth-child(3n + 2) .symbol {
  background: #f3eaff;
  color: #784e99;
}
.work {
  font-size: 13px;
  font-weight: 550;
}
.tags {
  flex-wrap: wrap;
  gap: 5px;
}
.tags span,
.state span {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  border-radius: 7px;
  color: var(--nav);
  background: var(--canvas);
  padding: 5px 9px;
  font-size: 12px;
  font-weight: 550;
  max-width: 100%;
}
.tags .admin {
  background: var(--active);
  color: var(--warm);
}
.state span {
  border-radius: 20px;
}
.state span:before {
  content: "";
  height: 6px;
  width: 6px;
  border-radius: 50%;
  background: currentColor;
}
.state .online {
  background: #e5f7ef;
  color: #137553;
}
.tools {
  justify-content: flex-end;
  gap: 3px;
}
.record .tools ion-button:last-child {
  --color: #d24a4a;
}
.tools ion-icon {
  font-size: 17px;
}
.pager {
  padding: 14px 22px;
  border-top: 1px solid var(--line);
}
.pager .tools {
  gap: 8px;
}
.empty {
  align-items: center;
  padding: 36px;
  color: var(--sub);
}
.empty ion-icon {
  font-size: 32px;
}
.staff-dialog {
  --width: min(680px, 96vw);
  --height: min(840px, 92dvh);
}
.staff-dialog.confirm {
  --width: min(460px, 94vw);
  --height: 350px;
}
.staff-dialog ion-toolbar {
  --padding-start: 22px;
  border-bottom: 1px solid var(--line);
}
.staff-dialog ion-footer {
  border-top: 1px solid var(--line);
  padding: 14px 22px;
}
.staff-dialog ion-footer ion-text {
  display: block;
  font-size: 14px;
  margin-bottom: 10px;
}
.staff-dialog ion-footer .tools {
  gap: 12px;
}
.staff-dialog .pad {
  overflow-wrap: anywhere;
  line-height: 1.5;
}
.staff-pair {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px 22px;
}
.staff-pair small {
  margin: 0 0 4px;
}
.staff-pair ion-input {
  min-width: 0;
}
h3 {
  font-size: 15px;
  margin: 0;
  font-weight: 650;
  gap: 8px;
}
h3 ion-icon {
  color: var(--warm);
  font-size: 19px;
}
h3:not(:first-child) {
  padding-top: 19px;
  border-top: 1px solid var(--line);
}
.checks {
  border: 1px solid var(--line);
  padding: 16px;
  border-radius: 12px;
}
.checks ion-checkbox {
  font-size: 14px;
  --size: 19px;
}
.checks ion-checkbox::part(label) {
  white-space: normal;
  overflow-wrap: anywhere;
}
@media (max-width: 1120px) {
  .filters {
    grid-template-columns: 1fr 1fr 1fr 38px;
  }
  .filters ion-searchbar {
    grid-column: 1/-1;
  }
  .line {
    padding-inline: 15px;
    gap: 9px;
  }
}
@media (max-width: 820px) {
  .line {
    grid-template-columns: minmax(0, 1fr) auto;
    gap: 10px;
  }
  .labels {
    display: none;
  }
  .state {
    grid-area: 1/2;
    text-align: right;
  }
  .work {
    grid-column: 1/-1;
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .work small {
    margin: 0;
  }
  .tags {
    grid-column: 1;
  }
  .identity {
    gap: 9px;
  }
  .identity small {
    font-size: 12px;
  }
  .heading h2 {
    font-size: 18px;
  }
  .heading ion-note {
    font-size: 12px;
  }
  .add {
    --padding-start: 11px;
    --padding-end: 11px;
    font-size: 13px;
  }
  .filters {
    padding: 15px;
    gap: 9px;
    grid-template-columns: 1fr 1fr 36px;
  }
  .filters ion-select:first-of-type {
    grid-column: 1/3;
  }
  .filters ion-button {
    grid-area: 2/3;
  }
  .filters ion-select:last-of-type {
    grid-column: 2/4;
  }
  .staff {
    gap: 15px;
  }
  .pager {
    padding: 12px 15px;
  }
}
@media (max-width: 560px) {
  .staff-pair {
    grid-template-columns: 1fr;
  }
  .staff-dialog .pad {
    padding: 17px;
  }
  .heading {
    flex-wrap: wrap;
  }
  .heading > div {
    flex: 1;
    min-width: 140px;
  }
  .heading ion-note {
    line-height: 1.55;
  }
  .staff-dialog ion-footer {
    padding: 12px 16px;
  }
  .staff-dialog ion-toolbar {
    --padding-start: 16px;
  }
  .filters ion-select {
    --padding-start: 9px;
  }
  .identity .symbol {
    width: 33px;
    height: 33px;
  }
}
</style>
