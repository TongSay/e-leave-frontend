<script setup lang="ts">
import { ref, onMounted, watch } from "vue";
import { IonCard, IonSelect, IonSelectOption, IonButton, IonToggle, IonNote } from "@ionic/vue";
import { type load, api } from "./api";
import { permissionLabels as labels, type RoleRecord, type PermissionRecord } from "./role-options";
const props = defineProps<{
  data: Awaited<ReturnType<typeof load>>;
  permissions: PermissionRecord[];
}>();
const emit = defineEmits<{ save: [string, object, "PATCH"?] }>();
const role = defineModel<string>("selectedRole", { required: true });
const all = ref<RoleRecord[]>([]),
  queue = ref<
    {
      _id: string;
      start: string;
      assignee: string;
      employee: string;
      steps: string[];
      step: number;
    }[]
  >([]),
  targets = ref<Record<string, string>>({}),
  failed = ref(false);
async function reload() {
  try {
    failed.value = false;
    all.value = await api("roles");
    queue.value = await api("queue");
  } catch {
    failed.value = true;
  }
}
function change(r: { rights: string[] }, key: string, checked: boolean) {
  r.rights = r.rights.filter((x) => x !== key);
  if (checked) r.rights.push(key);
}
onMounted(reload);
watch(role, () => reload());
</script>
<template>
  <IonButton v-if="failed" @click="reload">{{ $t("Try again") }}</IonButton>
  <div class="two">
    <IonCard class="pad stack">
      <h2>{{ $t("Permissions") }}</h2>
      <IonSelect v-model="role" :label="$t('Role')" interface="popover">
        <IonSelectOption
          v-for="r in all.filter((x) => x.name !== 'System Administrator')"
          :value="r.name"
          :key="r.name"
        >
          {{ $t(r.name) }}
        </IonSelectOption>
      </IonSelect>
      <template v-for="r in all.filter((x) => x.name === role)" :key="r.name">
        <IonToggle
          v-for="p in props.permissions"
          :key="p._id"
          :checked="r.rights.includes(p._id)"
          @ion-change="change(r, p._id, $event.detail.checked)"
        >
          {{ p.system ? $t(p.name) : p.name }}
          <small v-if="!p.system">{{ p.actions.map((k) => $t(labels[k])).join(", ") }}</small>
        </IonToggle>
        <IonButton
          @click="emit('save', 'roles/' + r._id, { name: r.name, rights: r.rights }, 'PATCH')"
        >
          {{ $t("Save") }}
        </IonButton>
      </template>
    </IonCard>
    <IonCard class="pad stack">
      <h2>{{ $t("Reassign") }}</h2>
      <IonNote v-if="!queue.length">{{ $t("No records yet") }}</IonNote>
      <template v-for="q in queue" :key="q._id">
        <b>{{ q.employee }} · {{ q.start }}</b>
        <IonNote>
          {{ $t(q.steps[q.step]) }} ·
          {{ props.data.people.find((u) => u._id === q.assignee)?.name }}
        </IonNote>
        <IonSelect interface="popover" :label="$t('Reviewer')" v-model="targets[q._id]">
          <IonSelectOption
            v-for="u in props.data.people.filter(
              (x) =>
                x.active &&
                x._id !== q.assignee &&
                (x.roles ?? [x.role]).includes(q.steps[q.step] ?? ''),
            )"
            :key="u._id"
            :value="u._id"
          >
            {{ u.name }}
          </IonSelectOption>
        </IonSelect>
        <IonButton
          :disabled="!targets[q._id]"
          @click="
            emit('save', `requests/${q._id}/action`, {
              action: 'Reassign',
              target: targets[q._id],
            })
          "
        >
          {{ $t("Reassign") }}
        </IonButton>
      </template>
    </IonCard>
  </div>
</template>
