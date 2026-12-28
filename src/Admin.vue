<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount } from "vue";
import {
  IonCard,
  IonList,
  IonItem,
  IonLabel,
  IonInput,
  IonToggle,
  IonButton,
  IonSelect,
  IonSelectOption,
  IonNote,
  IonIcon,
} from "@ionic/vue";
import { useI18n } from "vue-i18n";
import {
  timeOutline,
  locationOutline,
  arrowDownCircleOutline,
  arrowUpCircleOutline,
  qrCodeOutline,
  downloadOutline,
  printOutline,
} from "ionicons/icons";
import QR from "qrcode";
import { api, type load } from "./api";
const { t, locale } = useI18n();
const props = defineProps<{
    data: Awaited<ReturnType<typeof load>>;
    page: string;
  }>(),
  emit = defineEmits<{ save: [string, object]; openScanner: [] }>();
const f = ref<any>({}),
  rows = ref<any[]>([]),
  holiday = ref(""),
  image = ref(""),
  step = ref(""),
  error = ref(""),
  offset = ref(1);
const clockNow = ref(new Date());
const clock = computed(() =>
  clockNow.value.toLocaleTimeString(locale.value, {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
    timeZone: "Asia/Phnom_Penh",
  }),
);
const today = computed(() => props.data.history[0]);
let clockTimer: number;
const policy = props.page === "Policies",
  org = props.page === "Organization",
  reports = props.page === "Reports",
  terminal = props.page === "QR Code";
const fields = policy ? ["name", "department", "group", "division"] : ["site", "terminal"];
const terminalPermission = computed(
  () =>
    props.data.me.rights.includes("admin") &&
    (props.data.me.roles?.length ? props.data.me.roles : [props.data.me.role]).includes(
      "System Administrator",
    ),
);
const qrRegion = ref(""),
  qrBranch = ref(""),
  qrGenerating = ref(false);
const branchOptions = computed(
  () => props.data.org.regions.find((item) => item.name === qrRegion.value)?.branches || [],
);
const labels: Record<string, string> = {
  name: "Name",
  division: "Division",
  group: "Group",
  department: "Department",
  site: "Site",
  terminal: "Terminal",
};
function edit(row: any = {}) {
  f.value = Object.fromEntries(
    [
      ...fields,
      ...(policy
        ? ["days", "steps", "carry", "expiry", "monthly"]
        : ["holidays", "days", "start", "end"]),
    ].map((k) => [
      k,
      Array.isArray(row[k])
        ? [...row[k]]
        : (row[k] ??
          (
            {
              days: 0,
              steps: [],
              carry: 0,
              expiry: 12,
              monthly: false,
            } as any
          )[k] ??
          ""),
    ]),
  );
}
function save() {
  const body = { ...f.value };
  if (policy) {
    body.days = Number(body.days);
    body.carry = Number(body.carry);
    body.expiry = Number(body.expiry);
  }
  emit("save", policy ? "policies" : "organization", body);
}
async function saveQr() {
  if (!image.value) return;
  const fileName = `attendance-qr-${qrBranch.value || "branch"}.png`.replace(/[^a-z0-9.-]/gi, "-");
  const blob = await (await fetch(image.value)).blob();
  const file = new File([blob], fileName, { type: "image/png" });
  if (navigator.share && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: t("Terminal QR") });
      return;
    } catch (error) {
      if ((error as DOMException).name === "AbortError") return;
    }
  }
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
function printQr() {
  if (image.value) window.print();
}
function selectRegion(region: string) {
  qrRegion.value = region;
  qrBranch.value = props.data.org.regions.find((item) => item.name === region)?.branches[0] || "";
  image.value = "";
}
function selectBranch(branch: string) {
  qrBranch.value = branch;
  image.value = "";
}
async function generateQr() {
  if (
    !terminalPermission.value ||
    props.data.org.active === false ||
    !qrRegion.value ||
    !qrBranch.value ||
    qrGenerating.value
  )
    return;
  qrGenerating.value = true;
  error.value = "";
  try {
    const qr = await api<{ _id: string }>("attendance/qr", {
      region: qrRegion.value,
      branch: qrBranch.value,
    });
    image.value = await QR.toDataURL(qr._id, { width: 360 });
  } catch {
    image.value = "";
    error.value = "Try again";
  } finally {
    qrGenerating.value = false;
  }
}
async function refresh() {
  try {
    error.value = "";
    if (reports || props.page === "Audit log")
      rows.value = await api<any[]>(reports ? "reports" : `audit?page=${offset.value}`);
  } catch {
    error.value = "Try again";
  }
}
function download() {
  const keys = ["name", "department", "days", "visits"];
  const csv = [keys, ...rows.value.map((r) => keys.map((k) => r[k]))]
    .map((row) =>
      row
        .map(
          (x) =>
            '"' +
            String(x)
              .replace(/^([\s=+@-])/, "'$1")
              .replaceAll('"', '""') +
            '"',
        )
        .join(","),
    )
    .join("\r\n");
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob(["\ufeff" + csv], { type: "text/csv" }));
  link.download = "report.csv";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 2000);
}
onMounted(() => {
  edit(org ? props.data.org : undefined);
  if (terminal) {
    qrRegion.value = props.data.org.regions[0]?.name || "";
    qrBranch.value = branchOptions.value[0] || "";
  }
  if (!terminal) void refresh();
  if (terminal) clockTimer = window.setInterval(() => (clockNow.value = new Date()), 1000);
});
onBeforeUnmount(() => {
  clearInterval(clockTimer);
});
</script>
<template>
  <IonButton v-if="error" @click="terminal ? generateQr() : refresh()">{{ t(error) }}</IonButton>
  <div v-if="policy || org" :class="{ two: !org }">
    <IonCard v-if="!org" class="pad">
      <IonButton fill="outline" @click="edit()">+ {{ t("New") }}</IonButton>
      <IonList>
        <IonItem button v-for="r in data.policies" :key="r._id" @click="edit(r)">
          <IonLabel>
            {{ t(r.name) }}
            <small>{{ r.department }} {{ r.group }}</small>
          </IonLabel>
        </IonItem>
      </IonList>
    </IonCard>
    <IonCard class="pad stack">
      <IonInput
        v-for="k in fields"
        :key="k"
        :label="t(labels[k]!)"
        label-placement="stacked"
        fill="outline"
        v-model="f[k]"
      />
      <template v-if="policy">
        <IonInput type="number" :label="t('Days per year')" v-model="f.days" />
        <IonToggle v-model="f.monthly">{{ t("Monthly accrual") }}</IonToggle>
        <IonInput type="number" :label="t('Carry limit')" v-model="f.carry" />
        <IonInput type="number" :label="t('Expiry month')" v-model="f.expiry" />
        <b>{{ t("Approval workflow") }}</b>
        <div class="between" v-for="(r, i) in f.steps" :key="r">
          {{ Number(i) + 1 }}. {{ t(r) }}
          <IonButton fill="clear" @click="f.steps.splice(i, 1)">{{ t("Remove") }}</IonButton>
        </div>
        <IonSelect
          :label="t('Add step')"
          interface="popover"
          v-model="step"
          @ion-change="
            f.steps.push($event.detail.value);
            step = '';
          "
        >
          <IonSelectOption
            v-for="r in data.reviewers.filter((v) => !f.steps?.includes(v))"
            :key="r"
            :value="r"
          >
            {{ t(r) }}
          </IonSelectOption>
        </IonSelect>
      </template>
      <template v-if="org">
        <div class="flex">
          <IonInput type="time" :label="t('Start')" v-model="f.start" />
          <IonInput type="time" :label="t('End')" v-model="f.end" />
        </div>
        <IonSelect :label="t('Working days')" multiple v-model="f.days">
          <IonSelectOption v-for="i in 7" :key="i" :value="i - 1">
            {{
              new Date(2026, 0, 3 + i).toLocaleDateString(locale, {
                weekday: "short",
              })
            }}
          </IonSelectOption>
        </IonSelect>
        <div v-for="(h, i) in f.holidays" :key="h" class="between">
          {{ h }}
          <IonButton fill="clear" @click="f.holidays.splice(i, 1)">{{ t("Remove") }}</IonButton>
        </div>
        <div class="flex">
          <IonInput type="date" v-model="holiday" :label="t('Holidays')" />
          <IonButton
            fill="clear"
            :disabled="!holiday || f.holidays?.includes(holiday)"
            @click="f.holidays.push(holiday)"
          >
            {{ t("Add holiday") }}
          </IonButton>
        </div>
      </template>
      <IonButton @click="save">{{ t("Save") }}</IonButton>
    </IonCard>
  </div>
  <div v-else-if="terminal" class="terminal-page">
    <IonCard class="pad attendance">
      <div class="between">
        <h2>{{ t("Today's attendance") }}</h2>
        <IonIcon :icon="timeOutline" />
      </div>
      <div class="time">{{ clock }}</div>
      <div class="site">
        <IonIcon :icon="locationOutline" />
        {{ data.org.site }}
      </div>
      <div class="pair">
        <div v-for="(k, i) in ['Check-in', 'Check-out']" :key="k">
          <div class="site">
            <IonIcon :icon="i ? arrowUpCircleOutline : arrowDownCircleOutline" />
            {{ t(k) }}
          </div>
          <b>{{ (i ? today?.end : today?.start) || "--:--" }}</b>
        </div>
      </div>
      <IonButton v-if="!today?.end" expand="block" @click="emit('openScanner')">
        <IonIcon slot="start" :icon="qrCodeOutline" />
        {{ t(today?.start ? "Check out" : "Check in") }}
      </IonButton>
      <IonBadge v-else class="Approved">{{ t(today?.state || "Completed") }}</IonBadge>
    </IonCard>
    <div id="terminal-qr-print">
      <div v-if="image" id="qr-print-sheet" aria-hidden="true">
        <div v-for="copy in 30" :key="copy" class="qr-print-cell">
          <img :src="image" :alt="t('Terminal QR')" />
          <small>{{ data.org.name }} · {{ qrBranch }}</small>
        </div>
      </div>
      <IonCard v-if="terminalPermission && data.org.active !== false" class="pad stack">
        <h2>{{ t("Terminal QR") }}</h2>
        <IonSelect
          v-model="qrRegion"
          fill="outline"
          label-placement="stacked"
          :label="t('Region')"
          interface="popover"
          @ion-change="selectRegion($event.detail.value)"
        >
          <IonSelectOption v-for="area in data.org.regions" :key="area.name" :value="area.name">
            {{ area.name }}
          </IonSelectOption>
        </IonSelect>
        <IonSelect
          v-model="qrBranch"
          fill="outline"
          label-placement="stacked"
          :label="t('Branch')"
          interface="popover"
          @ion-change="selectBranch($event.detail.value)"
        >
          <IonSelectOption v-for="branch in branchOptions" :key="branch" :value="branch">
            {{ branch }}
          </IonSelectOption>
        </IonSelect>
        <IonButton
          expand="block"
          :disabled="!qrRegion || !qrBranch || qrGenerating"
          @click="generateQr"
        >
          {{ t(qrGenerating ? "Generating…" : image ? "Generate new QR" : "Generate QR") }}
        </IonButton>
        <IonNote>{{ data.org.name }} · {{ qrRegion }} · {{ qrBranch }}</IonNote>
        <img v-if="image" :src="image" :alt="t('Terminal QR')" style="margin: auto" />
        <div class="flex qr-actions">
          <IonButton fill="outline" :disabled="!image" @click="saveQr">
            <IonIcon slot="start" :icon="downloadOutline" />
            {{ t("Save as image") }}
          </IonButton>
          <IonButton fill="outline" :disabled="!image" @click="printQr">
            <IonIcon slot="start" :icon="printOutline" />
            {{ t("Print QR") }}
          </IonButton>
        </div>
        <IonNote>
          {{ t("This QR stays active and unchanged until you generate another for this branch.") }}
        </IonNote>
      </IonCard>
      <IonCard v-else class="pad stack">
        <h2>{{ t("Branch attendance QR") }}</h2>
        <IonNote v-if="data.org.active === false" color="warning">
          {{ t("The organization is paused; new attendance scans are disabled.") }}
        </IonNote>
        <IonNote v-else>
          {{
            t(
              "Only your System Administrator can generate branch attendance QR codes. Everyone can scan them from Attendance.",
            )
          }}
        </IonNote>
      </IonCard>
    </div>
  </div>
  <IonCard v-else class="pad">
    <div class="between">
      <h2>{{ t(page) }}</h2>
      <IonButton v-if="reports" @click="download">{{ t("Export CSV") }}</IonButton>
      <div v-else>
        <IonButton
          :disabled="offset === 1"
          @click="
            offset--;
            refresh();
          "
        >
          {{ t("Previous") }}
        </IonButton>
        <IonButton
          :disabled="rows.length < 100"
          @click="
            offset++;
            refresh();
          "
        >
          {{ t("Next") }}
        </IonButton>
      </div>
    </div>
    <IonItem v-for="r in rows" :key="r._id || r.name">
      <IonLabel>
        {{ reports ? r.name : t(r.action) }}
        <small>
          {{
            reports ? r.department : new Date(r.createdAt).toLocaleString(locale) + " · " + r.user
          }}
        </small>
      </IonLabel>
      <IonNote v-if="reports">
        {{ t("Approved days") }}: {{ r.days }} · {{ t("Check-ins") }}: {{ r.visits }}
      </IonNote>
      <IonNote v-else>{{ r.note }}</IonNote>
    </IonItem>
    <p class="empty" v-if="!rows.length">{{ t("No records yet") }}</p>
  </IonCard>
</template>
