<script setup lang="ts">
import {
  defineAsyncComponent,
  computed,
  ref,
  onMounted,
  watch,
  shallowRef,
  onUnmounted,
} from "vue";
import { useRouter, useRoute } from "vue-router";
import { useI18n } from "vue-i18n";
import { useQuery, useQueryClient } from "@tanstack/vue-query";
import {
  IonApp,
  IonPage,
  IonHeader,
  IonToolbar,
  IonContent,
  IonButton,
  IonIcon,
  IonCard,
  IonAvatar,
  IonBadge,
  IonItem,
  IonLabel,
  IonInput,
  IonSelect,
  IonSelectOption,
  IonTextarea,
  IonModal,
  IonToast,
  IonSpinner,
  IonToggle,
  IonMenu,
  IonSplitPane,
  IonDatetime,
  IonSearchbar,
  IonMenuButton,
  IonButtons,
  IonNote,
  IonList,
  IonText,
  alertController,
  menuController,
  actionSheetController,
} from "@ionic/vue";
import {
  shieldCheckmarkOutline,
  keyOutline,
  layersOutline,
  gridOutline,
  calendarClearOutline,
  timeOutline,
  calendarNumberOutline,
  notificationsOutline,
  settingsOutline,
  logOutOutline,
  add,
  qrCodeOutline,
  sunnyOutline,
  moonOutline,
  chevronDown,
  chevronForward,
  arrowForward,
  globeOutline,
  calendarOutline,
  chevronBack,
  clipboardOutline,
  peopleOutline,
  barChartOutline,
  businessOutline,
  documentTextOutline,
  close,
  airplaneOutline,
  personOutline,
  medkitOutline,
  locationOutline,
  arrowDownCircleOutline,
  arrowUpCircleOutline,
  checkmarkCircle,
  ellipseOutline,
  albumsOutline,
  menuOutline,
} from "ionicons/icons";
import { api, demo, load, useSession, type RequestRow, type Policy } from "./api";
import DirectoryPage from "./DirectoryPage.vue";
import { groupRows, locations, departments } from "./directory-config";
import Balances from "./Balances.vue";
const Scanner = defineAsyncComponent(() => import("./Scanner.vue"));
const Employees = defineAsyncComponent(() => import("./Employees.vue"));
const Roles = defineAsyncComponent(() => import("./Roles.vue"));
const Permissions = defineAsyncComponent(() => import("./Permissions.vue"));
const Admin = defineAsyncComponent(() => import("./Admin.vue"));
const Organizations = defineAsyncComponent(() => import("./Organizations.vue"));
const { t, locale } = useI18n();
const router = useRouter(),
  route = useRoute(),
  session = useSession(),
  query = useQueryClient();
const busy = ref(false),
  toast = ref(""),
  error = ref(""),
  email = ref(""),
  password = ref(""),
  mode = ref(localStorage.getItem("theme") || "System"),
  dark = ref(false),
  system = matchMedia("(prefers-color-scheme:dark)"),
  now = ref(new Date()),
  launch = ref(demo && !sessionStorage.getItem("logout"));
function appearance() {
  dark.value = mode.value === "System" ? system.matches : mode.value === "Dark";
  document.documentElement.classList.toggle("ion-palette-dark", dark.value);
  localStorage.setItem("theme", mode.value);
}
watch(mode, appearance, { immediate: true });
system.onchange = appearance;
watch(
  locale,
  (x) => {
    document.documentElement.lang = x;
    localStorage.setItem("locale", x);
  },
  { immediate: true },
);
const {
  data: d,
  refetch,
  isError,
  isFetching,
  error: workspaceError,
} = useQuery({
  queryKey: ["workspace"],
  queryFn: load,
  enabled: computed(() => !!session.tokens),
  refetchInterval: 60000,
  retry: (count, e) => count < 2 && ![401, 403].includes((e as { status?: number }).status || 0),
  retryDelay: (attempt) => 600 * (attempt + 1),
});
const user = computed(() => d.value?.me),
  unread = computed(() => d.value?.notifications.filter((n) => !n.read).length || 0),
  notificationCount = computed(() => (unread.value > 99 ? "99+" : String(unread.value))),
  notificationLabel = computed(() =>
    unread.value ? `${t("Notifications")}, ${notificationCount.value}` : t("Notifications"),
  ),
  today = computed(() => d.value?.history[0]);
const can = (k: string) => user.value?.rights.includes(k);
const page = computed(() =>
  route.params.page === "Branch directory"
    ? "Branches"
    : route.params.page === "QR terminal"
      ? "QR Code"
      : route.params.page === "Organization"
        ? "Organizations"
        : String(route.params.page || "Dashboard"),
);
const directoryAdmin = computed(
  () =>
    !!user.value &&
    !!can("admin") &&
    (user.value.roles ?? [user.value.role]).includes("System Administrator"),
);
const directoryPage = computed(() => page.value === "Branches" || page.value === "Department");
watch(
  [user, directoryPage, directoryAdmin],
  () => {
    if (user.value && directoryPage.value && !directoryAdmin.value)
      void router.replace("/Dashboard");
  },
  { immediate: true },
);
const menu = computed(() =>
  [
    {
      title: "Workspace",
      items: [
        ["Dashboard", gridOutline],
        ["My Leave", calendarClearOutline],
        ["Attendance", timeOutline],
        ["Calendar", calendarNumberOutline],
        ...(can("review") ? [["Approvals", clipboardOutline]] : []),
        ["QR Code", qrCodeOutline],
      ],
    },
    {
      title: "Administration",
      items: [
        ...(can("admin") ? [["Employees", peopleOutline]] : []),
        ...(can("admin") || d.value?.platformAdmin ? [["Organizations", businessOutline]] : []),
        ...(directoryAdmin.value
          ? [
              ["Department", layersOutline],
              ["Branches", locationOutline],
            ]
          : []),
        ...(can("admin") && user.value?.role === "System Administrator"
          ? [["Roles", shieldCheckmarkOutline]]
          : []),
        ...(can("admin") && user.value?.role === "System Administrator"
          ? [["Permissions", keyOutline]]
          : []),
        ...(can("policy") ? [["Policies", albumsOutline]] : []),
        ...(can("reports") || can("department") ? [["Reports", barChartOutline]] : []),
        ...(can("audit") ? [["Audit log", documentTextOutline]] : []),
      ],
    },
    {
      title: "Account",
      items: [
        ["Notifications", notificationsOutline],
        ["Settings", settingsOutline],
      ],
    },
  ].filter((g) => g.items.length),
);
const upload = ref<HTMLInputElement>(),
  picture = ref(""),
  ledger = ref<{ policy: string; delta: number; reason: string; createdAt: string }[]>([]);
async function attach() {
  const file = upload.value?.files?.[0];
  if (!file) return;
  try {
    const bitmap = await createImageBitmap(file);
    const canvas = document.createElement("canvas");
    const scale = Math.min(1, 1500 / Math.max(bitmap.width, bitmap.height));
    canvas.width = bitmap.width * scale;
    canvas.height = bitmap.height * scale;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const img = canvas.toDataURL("image/jpeg", 0.77);
    if (img.length > 1500000) throw Error();
    form.value.image = img;
  } catch {
    toast.value = t("Invalid image");
  }
}
const overlay = ref(""),
  lateReason = ref(""),
  selected = shallowRef<RequestRow>(),
  form = ref<any>({}),
  filter = ref("All"),
  search = ref(""),
  current = ref(""),
  newPass = ref(""),
  calendar = ref(""),
  content = ref<any>(),
  collapsed = ref(false);
const zone = "Asia/Phnom_Penh";
const iso = (date: Date) => new Date(+date + 25200000).toISOString().slice(0, 10);
const localDay = computed(() => iso(now.value));
const fmt = (s: string | Date, full = false) =>
  new Intl.DateTimeFormat(locale.value, {
    month: full ? "long" : "short",
    weekday: full ? "long" : undefined,
    day: "numeric",
    year: full ? "numeric" : undefined,
    timeZone: zone,
  }).format(new Date(s));
const leaveMonth = ref(localDay.value.slice(0, 7));
const leaveMonthTitle = computed(() => {
  if (!leaveMonth.value) return "";
  return new Intl.DateTimeFormat(locale.value, {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${leaveMonth.value}-01T00:00:00Z`));
});
const leaveWeekdays = computed(() =>
  Array.from({ length: 7 }, (_, i) =>
    new Intl.DateTimeFormat(locale.value, { weekday: "short", timeZone: "UTC" }).format(
      new Date(Date.UTC(2024, 0, 7 + i)),
    ),
  ),
);
const sickLeaveSelected = computed(
  () =>
    d.value?.balances
      .find((policy) => policy._id === form.value.policy)
      ?.name.trim()
      .toLowerCase() === "sick leave",
);
const earliestLeaveMonth = computed(() =>
  sickLeaveSelected.value ? `${localDay.value.slice(0, 4)}-01` : localDay.value.slice(0, 7),
);
const leaveCalendarCells = computed(() => {
  if (!leaveMonth.value || !d.value) return [];
  const first = new Date(`${leaveMonth.value}-01T00:00:00Z`);
  const offset = first.getUTCDay();
  return Array.from({ length: 42 }, (_, i) => {
    const date = new Date(first);
    date.setUTCDate(1 - offset + i);
    const value = date.toISOString().slice(0, 10);
    const currentMonth = value.slice(0, 7) === leaveMonth.value;
    const workday =
      d.value!.org.days.includes(date.getUTCDay()) && !d.value!.org.holidays.includes(value);
    return {
      value,
      label: date.getUTCDate(),
      currentMonth,
      workday,
      selectable:
        currentMonth &&
        workday &&
        value.slice(0, 4) === localDay.value.slice(0, 4) &&
        (sickLeaveSelected.value || value >= localDay.value),
      selected: (form.value.dates || []).includes(value),
    };
  });
});
const selectedLeaveDates = computed(() => (form.value.dates || []) as string[]);
const hour = computed(() => new Date(+now.value + 25200000).getUTCHours());
const greeting = computed(() =>
  hour.value < 12 ? "Good morning" : hour.value < 18 ? "Good afternoon" : "Good evening",
);
const clock = computed(() =>
  now.value.toLocaleTimeString(locale.value, {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
    timeZone: zone,
  }),
);
const interval = setInterval(() => (now.value = new Date()), 1000);
onUnmounted(() => clearInterval(interval));
async function go(p: string) {
  await menuController.close();
  overlay.value = "";
  await router.push("/" + p);
}
watch(page, () => {
  filter.value = "All";
  search.value = "";
  content.value?.$el?.scrollToTop();
  overlay.value = "";
});
async function run(fn: () => Promise<any>, success: boolean | string = false) {
  if (busy.value) return;
  busy.value = true;
  error.value = "";
  try {
    await fn();
    if (success) {
      overlay.value = "";
      toast.value = t(typeof success === "string" ? success : "Done");
      await refetch();
    }
  } catch (e: any) {
    const msg = e.response?.data?.message || e.message;
    error.value = t(String(msg));
    toast.value = error.value;
  } finally {
    busy.value = false;
  }
}
async function logout() {
  overlay.value = "";
  sessionStorage.setItem("logout", "1");
  try {
    await session.logout();
  } finally {
    query.clear();
    password.value = "";
    await go("Dashboard");
  }
}
function login(role?: string) {
  return run(async () => {
    await session.login(role ? { role } : { email: email.value, password: password.value }, !!role);
    password.value = "";
    sessionStorage.removeItem("logout");
  });
}
onMounted(async () => {
  if (
    launch.value &&
    (import.meta.env.VITE_OPEN_EMPLOYEES === "true" ||
      import.meta.env.VITE_OPEN_DEPARTMENT === "true" ||
      import.meta.env.VITE_OPEN_PERMISSIONS === "true" ||
      import.meta.env.VITE_OPEN_DIRECTORY === "true" ||
      import.meta.env.VITE_OPEN_ROLES === "true") &&
    !window.location.hash.replace(/^#\/?/, "")
  )
    await router.replace(
      import.meta.env.VITE_OPEN_EMPLOYEES === "true"
        ? "/Employees"
        : import.meta.env.VITE_OPEN_DEPARTMENT === "true"
          ? "/Department"
          : import.meta.env.VITE_OPEN_PERMISSIONS === "true"
            ? "/Permissions"
            : import.meta.env.VITE_OPEN_ROLES === "true"
              ? "/Roles"
              : "/Branches",
    );
  if (launch.value)
    await login(
      import.meta.env.VITE_DIRECTORY_ADMIN === "true" ? "System Administrator" : "Employee",
    );
  launch.value = false;
});
async function choose(title: string, items: string[], callback: (k: string) => void) {
  const sheet = await actionSheetController.create({
    header: t(title),
    buttons: [
      ...items.map((k) => ({
        text: t(k),
        handler: () => {
          callback(k);
        },
      })),
      { text: t("Cancel"), role: "cancel" },
    ],
  });
  await sheet.present();
}
function profile() {
  choose(user.value!.name, ["Settings", ...(demo ? ["Switch demo role"] : []), "Sign out"], (k) =>
    k === "Sign out" ? logout() : k === "Settings" ? go(k) : switchRole(),
  );
}
function switchRole() {
  choose(
    "Switch demo role",
    d.value?.roles?.length
      ? d.value.roles
      : [
          "Employee",
          "Unit Manager",
          "Department Head",
          "Division Head",
          "CEO",
          "HR Officer",
          "HR Department Head",
          "HR Manager",
          "Attendance Officer",
          "System Administrator",
          "Auditor",
          "Executive",
        ],
    async (k) => {
      await logout();
      await login(k);
    },
  );
}
function datesBetween(start: string, end: string) {
  if (!d.value || !start || !end) return [] as string[];
  const dates: string[] = [];
  for (
    let date = new Date(`${start}T00:00:00Z`);
    date <= new Date(`${end}T00:00:00Z`);
    date.setUTCDate(date.getUTCDate() + 1)
  ) {
    const value = date.toISOString().slice(0, 10);
    if (d.value.org.days.includes(date.getUTCDay()) && !d.value.org.holidays.includes(value))
      dates.push(value);
  }
  return dates;
}
function selectableLeaveDate(value: string) {
  if (
    !d.value ||
    value.slice(0, 4) !== localDay.value.slice(0, 4) ||
    (!sickLeaveSelected.value && value < localDay.value)
  )
    return false;
  const date = new Date(`${value}T00:00:00Z`);
  return d.value.org.days.includes(date.getUTCDay()) && !d.value.org.holidays.includes(value);
}
function moveLeaveMonth(offset: number) {
  const next = new Date(`${leaveMonth.value}-01T00:00:00Z`);
  next.setUTCMonth(next.getUTCMonth() + offset);
  const value = next.toISOString().slice(0, 7);
  if (value >= earliestLeaveMonth.value && value <= `${localDay.value.slice(0, 4)}-12`)
    leaveMonth.value = value;
}
function updateLeaveRange(dates: string[]) {
  const sorted = [...new Set(dates)].sort();
  form.value.dates = sorted;
  form.value.start = sorted[0] || "";
  form.value.end = sorted.at(-1) || "";
}
function toggleLeaveDate(value: string) {
  if (!selectableLeaveDate(value)) return;
  const dates = [...(form.value.dates || [])] as string[];
  if (form.value.period !== "Full day") {
    updateLeaveRange([value]);
    return;
  }
  updateLeaveRange(
    dates.includes(value) ? dates.filter((date) => date !== value) : [...dates, value],
  );
}
function setLeavePeriod(period: string) {
  form.value.period = period;
  if (period === "Full day") {
    const dates = form.value.dates?.length
      ? form.value.dates
      : selectableLeaveDate(form.value.start)
        ? [form.value.start]
        : [];
    updateLeaveRange(dates);
  } else {
    const date = (form.value.dates || []).find(selectableLeaveDate) || form.value.start;
    delete form.value.dates;
    form.value.start = form.value.end = date;
  }
}
watch(sickLeaveSelected, (allowPast) => {
  if (allowPast) return;
  if (leaveMonth.value < localDay.value.slice(0, 7)) leaveMonth.value = localDay.value.slice(0, 7);
  const dates = (form.value.dates || []).filter(selectableLeaveDate) as string[];
  if (dates.length !== (form.value.dates || []).length) updateLeaveRange(dates);
});
function request(policy?: Policy, fix = false, r?: RequestRow) {
  const date = page.value === "Calendar" && calendar.value ? calendar.value : localDay.value;
  const initialDates = r?.dates?.length
    ? r.dates
    : r && !fix
      ? datesBetween(r.start, r.end)
      : selectableLeaveDate(date)
        ? [date]
        : [];
  leaveMonth.value = (initialDates[0] || date).slice(0, 7);
  form.value = {
    key: crypto.randomUUID(),
    policy: r?.policy || policy?._id || d.value!.balances.find((x) => x.left > 0)?._id || "",
    start: r?.start || date,
    end: r?.end || date,
    period: r?.period || (fix ? "Correction" : "Full day"),
    dates: r?.period === "Full day" || !r ? initialDates : undefined,
    note: r?.note || "",
    clockIn: r?.clockIn || d.value!.org.start,
    clockOut: r?.clockOut || d.value!.org.end,
  };
  if (form.value.period === "Full day") updateLeaveRange(initialDates);
  overlay.value = fix ? "Request correction" : "Request leave";
}
function submit() {
  const b = { ...form.value };
  if (b.period === "Full day") {
    const dates = [...new Set(selectedLeaveDates.value)].sort();
    if (!dates.length) {
      toast.value = t("Select at least one working day");
      return;
    }
    b.dates = dates;
    b.start = dates[0];
    b.end = dates.at(-1);
  } else {
    delete b.dates;
    b.end = b.start;
  }
  if (!["Hourly", "Correction"].includes(b.period)) {
    delete b.clockIn;
    delete b.clockOut;
  }
  run(() => api("requests", b), true);
}
function details(r: RequestRow) {
  picture.value = "";
  selected.value = r;
  form.value = { note: "", target: "" };
  overlay.value = "Request details";
}
async function act(action: string) {
  const alert = await alertController.create({
    header: t(action) + "?",
    buttons: [
      { text: t("Cancel"), role: "cancel" },
      {
        text: t("Confirm"),
        handler: () => {
          run(
            () =>
              api(`requests/${selected.value!._id}/action`, {
                action,
                ...form.value,
              }),
            true,
          );
        },
      },
    ],
  });
  await alert.present();
}
function requestScan() {
  const action = today.value?.start ? "Out" : "In";
  const localTime = now.value.toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: zone,
  });
  if (action === "In" && d.value && localTime > d.value.org.start) {
    lateReason.value = "";
    overlay.value = "Late check-in reason";
  } else {
    lateReason.value = "";
    overlay.value = "Scan QR code";
  }
}
function scan(
  challenge: string,
  action: "In" | "Out" = today.value?.start ? "Out" : "In",
  success = action === "In" ? "Check-in recorded" : "Check-out recorded",
) {
  const reason = action === "In" ? lateReason.value.trim() : "";
  lateReason.value = "";
  overlay.value = "";
  run(
    () =>
      api("attendance/scan", {
        challenge,
        key: crypto.randomUUID(),
        action,
        ...(reason ? { reason } : {}),
      }),
    success,
  );
}
const list = computed(() => {
  const rows = page.value === "Approvals" ? d.value!.inbox : d.value!.requests;
  if (page.value === "Dashboard") return rows.slice(0, 4);
  if (page.value === "Calendar")
    return rows.filter((r) => {
      const date = calendar.value || localDay.value;
      return r.dates?.length ? r.dates.includes(date) : r.start <= date && r.end >= date;
    });
  return rows.filter(
    (r) =>
      (filter.value === "All" || r.status === filter.value) &&
      [r.employee, t(r.kind), r.start].join(" ").toLowerCase().includes(search.value.toLowerCase()),
  );
});
const highlighted = computed(() => {
  const days = [];
  for (const r of d.value?.requests || []) {
    if (!["Pending", "Approved"].includes(r.status)) continue;
    const dates = r.dates?.length ? r.dates : datesBetween(r.start, r.end);
    for (const date of dates)
      days.push({
        date,
        textColor: "#202020",
        backgroundColor: r.status === "Pending" ? "#ffe6a0" : "#aff0db",
      });
  }
  return days;
});
const requestDateSummary = (r: RequestRow) => {
  if (r.dates?.length) {
    const short = r.dates
      .slice(0, 3)
      .map((date) => fmt(date))
      .join(", ");
    return r.dates.length > 3 ? `${short} +${r.dates.length - 3}` : short;
  }
  return `${fmt(r.start)}${r.end !== r.start ? " – " + fmt(r.end) : ""}`;
};
const icons = [airplaneOutline, medkitOutline, personOutline, calendarOutline];
const typeIndex = (name: string) =>
  Math.min(
    3,
    Math.max(
      0,
      d.value!.balances.findIndex((p) => p.name === name),
    ),
  );
const home = computed(() => page.value === "Dashboard");
const isLeave = computed(() => page.value === "My Leave");
const office = computed(() => page.value === "Attendance");
const calendarPage = computed(() => page.value === "Calendar");
const fullLeave = computed(() => isLeave.value || home.value);
const buttonText = computed(() => (office.value ? "Request correction" : "Request leave"));
</script>
<template>
  <IonApp>
    <IonPage v-if="!session.tokens || !d">
      <IonContent class="login">
        <div class="center">
          <IonSpinner v-if="launch || (session.tokens && (!isError || isFetching))" />
          <IonCard v-else-if="session.tokens" class="stack">
            <h2>{{ t("Workspace unavailable") }}</h2>
            <IonNote>
              {{ t("We couldn’t load your dashboard. Please retry or sign in again.") }}
            </IonNote>
            <IonNote v-if="workspaceError">{{ workspaceError.message }}</IonNote>
            <IonButton @click="refetch()">{{ t("Try again") }}</IonButton>
            <IonButton fill="clear" @click="logout">{{ t("Sign out") }}</IonButton>
          </IonCard>
          <IonCard v-else>
            <form @submit.prevent="login()" class="stack">
              <div class="brand">
                <img :src="dark ? '/kb-prasac-white.png' : '/kb-prasac.png'" alt="KB PRASAC Bank" />
                <span>E-Leave Management System</span>
              </div>
              <h1>{{ t("Sign in") }}</h1>
              <IonInput
                fill="outline"
                label-placement="stacked"
                :label="t('Email')"
                type="email"
                autocomplete="username"
                v-model="email"
                required
              />
              <IonInput
                fill="outline"
                label-placement="stacked"
                :label="t('Password')"
                type="password"
                autocomplete="current-password"
                v-model="password"
                required
              />
              <IonButton type="submit" :disabled="busy">{{ t("Sign in") }}</IonButton>
              <IonButton v-if="demo" fill="clear" @click="switchRole">
                {{ t("Switch demo role") }}
              </IonButton>
            </form>
          </IonCard>
        </div>
      </IonContent>
    </IonPage>
    <IonSplitPane
      v-else-if="user && today"
      content-id="main"
      :when="collapsed ? false : '(min-width: 1010px)'"
    >
      <IonMenu content-id="main" type="overlay">
        <IonContent class="sidebar">
          <div class="side">
            <div class="brand">
              <img
                :src="d.org.brandLogo || (dark ? '/kb-prasac-white.png' : '/kb-prasac.png')"
                :alt="d.org.name"
              />
              <span>{{ d.org.name }}</span>
            </div>
            <IonList v-for="group in menu" :key="group.title" lines="none">
              <p>{{ t(group.title) }}</p>
              <IonItem
                v-for="[k, icon] in group.items"
                :key="k"
                button
                :detail="false"
                :class="{ active: page === k }"
                @click="go(k)"
              >
                <IonIcon slot="start" :icon="icon" />
                <IonLabel>{{ t(k) }}</IonLabel>
                <IonBadge v-if="k === 'Notifications' && unread">{{ notificationCount }}</IonBadge>
                <IonBadge v-if="k === 'Approvals' && d.inbox.length">{{ d.inbox.length }}</IonBadge>
              </IonItem>
            </IonList>
            <div class="spacer" />
            <IonItem class="exit" button lines="none" :detail="false" @click="logout">
              <IonIcon slot="start" :icon="logOutOutline" />
              <IonLabel>{{ t("Sign out") }}</IonLabel>
            </IonItem>
          </div>
        </IonContent>
      </IonMenu>
      <IonPage id="main">
        <IonHeader class="ion-no-border">
          <IonToolbar>
            <IonButtons slot="start">
              <IonMenuButton class="mobile" :aria-label="t('Menu')" />
              <IonButton class="desktop" :aria-label="t('Menu')" @click="collapsed = !collapsed">
                <IonIcon :icon="menuOutline" slot="icon-only" />
              </IonButton>
            </IonButtons>
            <h1>{{ t(page) }}</h1>
            <IonButtons slot="end">
              <IonButton
                :aria-label="t('Language')"
                class="lang"
                @click="locale = locale === 'en' ? 'km' : 'en'"
              >
                <IonIcon slot="start" :icon="globeOutline" />
                {{ locale === "en" ? "EN" : "ខ្មែរ" }}
              </IonButton>
              <IonButton :aria-label="t('Appearance')" @click="mode = dark ? 'Light' : 'Dark'">
                <IonIcon slot="icon-only" :icon="dark ? sunnyOutline : moonOutline" />
              </IonButton>
              <span class="notification-wrap">
                <IonButton :aria-label="notificationLabel" @click="go('Notifications')">
                  <IonIcon slot="icon-only" :icon="notificationsOutline" />
                </IonButton>
                <IonBadge v-if="unread" class="notification-count">
                  {{ notificationCount }}
                </IonBadge>
              </span>
              <span class="divider" />
              <IonButton class="profile" :aria-label="t('Account')" @click="profile">
                <IonAvatar>
                  <img v-if="user.email === 'dara@example.test'" src="/dara.jpg" alt="" />
                  <b v-else>{{ user.name[0] }}</b>
                </IonAvatar>
                <span>
                  {{ user.name }}
                  <small>{{ (user.roles ?? [user.role]).map((r) => t(r)).join(" · ") }}</small>
                </span>
                <IonIcon :icon="chevronDown" />
              </IonButton>
            </IonButtons>
          </IonToolbar>
        </IonHeader>
        <IonContent ref="content">
          <main :key="page">
            <IonCard v-if="d.org.active === false" class="pad">
              <strong>{{ t("Organization disabled") }}</strong>
              <p>
                {{
                  t(
                    "You can view existing records, but new leave and attendance activity is paused.",
                  )
                }}
              </p>
            </IonCard>
            <DirectoryPage
              v-if="directoryPage && directoryAdmin"
              :config="page === 'Department' ? departments : locations"
              :groups="groupRows(page === 'Department' ? d.org.divisions : d.org.regions)"
              manage
              @changed="refetch()"
            />
            <IonCard v-if="home" class="hero">
              <div class="date">
                <IonIcon :icon="calendarOutline" />
                {{ fmt(now, true) }}
              </div>
              <h2>{{ t(greeting) }}, {{ user.name.split(" ")[0] }}!</h2>
              <div class="flex">
                <IonButton class="black" @click="request()">
                  <IonIcon slot="start" :icon="add" />
                  {{ t("Request leave") }}
                </IonButton>
                <IonButton class="cream" @click="requestScan">
                  <IonIcon slot="start" :icon="qrCodeOutline" />
                  {{ t("Scan QR") }}
                </IonButton>
              </div>
            </IonCard>
            <div v-if="isLeave || office || calendarPage" class="between">
              <h2>
                {{
                  t(
                    office
                      ? "Attendance history"
                      : calendarPage
                        ? "Calendar dates"
                        : "Leave balances",
                  )
                }}
              </h2>
              <IonButton @click="request(undefined, office)">
                <IonIcon :icon="add" slot="start" />
                {{ t(buttonText) }}
              </IonButton>
            </div>
            <template v-if="fullLeave">
              <div v-if="home" class="between">
                <h2>{{ t("Leave balances") }}</h2>
                <IonButton class="link" fill="clear" @click="go('My Leave')">
                  {{ t("View all") }}
                  <IonIcon slot="end" :icon="arrowForward" />
                </IonButton>
              </div>
              <Balances
                :rows="home ? d.balances.slice(0, 3) : d.balances"
                @select="(p) => request(p)"
              />
            </template>
            <div :class="{ two: home || office || calendarPage }">
              <IonCard v-if="calendarPage" class="pad">
                <IonDatetime
                  presentation="date"
                  :locale="locale"
                  :value="calendar || localDay"
                  @ion-change="calendar = String($event.detail.value).slice(0, 10)"
                  :highlighted-dates="highlighted"
                />
              </IonCard>
              <IonCard v-if="fullLeave || calendarPage || page === 'Approvals'" class="requests">
                <div class="between">
                  <h2>
                    {{
                      t(
                        home
                          ? "Recent requests"
                          : page === "Approvals"
                            ? "Approvals"
                            : calendarPage
                              ? "Leave requests"
                              : "Request history",
                      )
                    }}
                  </h2>
                  <IonButton v-if="home" fill="clear" class="link" @click="go('My Leave')">
                    {{ t("View all") }}
                    <IonIcon slot="end" :icon="arrowForward" />
                  </IonButton>
                </div>
                <div v-if="isLeave || page === 'Approvals'" class="flex filters">
                  <IonButton
                    v-if="isLeave"
                    fill="clear"
                    @click="
                      run(async () => {
                        ledger = await api<any[]>('requests/ledger');
                        overlay = 'Ledger';
                      })
                    "
                  >
                    {{ t("Ledger") }}
                  </IonButton>
                  <IonSearchbar :placeholder="t('Search')" v-model="search" />
                  <IonSelect
                    v-if="isLeave"
                    interface="popover"
                    v-model="filter"
                    :aria-label="t('Status')"
                  >
                    <IonSelectOption
                      v-for="s in [
                        'All',
                        'Approved',
                        'Pending',
                        'Returned',
                        'Rejected',
                        'Cancelled',
                        'Withdrawn',
                      ]"
                      :key="s"
                      :value="s"
                    >
                      {{ t(s) }}
                    </IonSelectOption>
                  </IonSelect>
                </div>
                <div class="tr th">
                  <span v-for="h in ['Leave type', 'Dates', 'Duration', 'Status']" :key="h">
                    {{ t(h) }}
                  </span>
                </div>
                <IonItem
                  lines="none"
                  v-for="r in list"
                  :key="r._id"
                  button
                  :detail="false"
                  @click="details(r)"
                >
                  <div class="tr">
                    <span class="flex">
                      <span :class="'symbol tone' + typeIndex(r.kind)">
                        <IonIcon :icon="icons[typeIndex(r.kind)]" />
                      </span>
                      <strong>
                        {{ t(r.kind) }}
                        <small v-if="page === 'Approvals'">{{ r.employee }}</small>
                        <small class="mini">
                          {{ requestDateSummary(r) }}
                        </small>
                      </strong>
                    </span>
                    <span>{{ requestDateSummary(r) }}</span>
                    <span>
                      {{
                        r.units
                          ? +r.units.toFixed(2) + " " + t(r.units === 1 ? "day" : "days")
                          : "—"
                      }}
                    </span>
                    <span>
                      <IonBadge :class="r.status">{{ t(r.status) }}</IonBadge>
                    </span>
                  </div>
                </IonItem>
                <p class="empty" v-if="!list.length">
                  {{ t("No records yet") }}
                </p>
              </IonCard>
              <IonCard v-if="home || office" class="pad attendance">
                <div class="between">
                  <h2>{{ t("Today's attendance") }}</h2>
                  <IonIcon :icon="timeOutline" />
                </div>
                <div class="time">{{ clock }}</div>
                <div class="site">
                  <IonIcon :icon="locationOutline" />
                  {{ d.org.site }}
                </div>
                <div class="pair">
                  <div v-for="(k, i) in ['Check-in', 'Check-out']" :key="k">
                    <div class="site">
                      <IonIcon :icon="i ? arrowUpCircleOutline : arrowDownCircleOutline" />
                      {{ t(k) }}
                    </div>
                    <b>{{ (i ? today.end : today.start) || "--:--" }}</b>
                  </div>
                </div>
                <IonButton v-if="!today.end" expand="block" @click="requestScan">
                  <IonIcon slot="start" :icon="qrCodeOutline" />
                  {{ t(today.start ? "Check out" : "Check in") }}
                </IonButton>
                <IonBadge v-else class="Approved">{{ t(today.state) }}</IonBadge>
                <IonButton
                  v-if="home"
                  class="link"
                  expand="block"
                  fill="clear"
                  @click="go('Attendance')"
                >
                  {{ t("View history") }}
                  <IonIcon slot="end" :icon="chevronForward" />
                </IonButton>
              </IonCard>
              <IonCard v-if="office" class="history">
                <IonItem v-for="s in d.history" :key="s.date">
                  <IonLabel>
                    {{ fmt(s.date) }}
                    <small>{{ s.start || "--:--" }} – {{ s.end || "--:--" }}</small>
                  </IonLabel>
                  <IonNote>
                    {{ t(s.state) }} {{ s.corrected ? " · " + t("Corrected") : "" }}
                  </IonNote>
                </IonItem>
              </IonCard>
            </div>
            <IonCard v-if="page === 'Notifications'">
              <div class="between pad">
                <h2>{{ t("Notifications") }} ({{ unread }})</h2>
                <IonButton fill="clear" @click="run(() => api('notifications/read', {}), true)">
                  {{ t("Mark all as read") }}
                </IonButton>
              </div>
              <IonItem v-for="n in d.notifications" :key="n._id">
                <IonIcon
                  slot="start"
                  :color="n.read ? 'medium' : 'primary'"
                  :icon="notificationsOutline"
                />
                <IonLabel>
                  {{
                    n.message
                      .split(" · ")
                      .map((x) => t(x))
                      .join(" · ")
                  }}
                  <small>{{ fmt(n.createdAt, true) }}</small>
                </IonLabel>
              </IonItem>
              <p v-if="!d.notifications.length" class="empty">
                {{ t("No records yet") }}
              </p>
            </IonCard>
            <IonCard class="pad stack" v-if="page === 'Settings'">
              <h2>{{ user.name }}</h2>
              <IonNote>{{ user.email }} · {{ user.department }} · {{ user.position }}</IonNote>
              <IonSelect :label="t('Appearance')" v-model="mode" interface="popover">
                <IonSelectOption v-for="k in ['System', 'Dark', 'Light']" :value="k" :key="k">
                  {{ t(k) }}
                </IonSelectOption>
              </IonSelect>
              <IonSelect :label="t('Language')" v-model="locale" interface="popover">
                <IonSelectOption value="en">English</IonSelectOption>
                <IonSelectOption value="km">ខ្មែរ</IonSelectOption>
              </IonSelect>
              <IonToggle
                :checked="user.mute"
                @ion-change="
                  run(
                    () =>
                      api('notifications/preferences', {
                        mute: $event.detail.checked,
                      }),
                    true,
                  )
                "
              >
                {{ t("Mute notifications") }}
              </IonToggle>
              <IonButton @click="overlay = 'Change password'">{{ t("Change password") }}</IonButton>
              <IonButton v-if="demo" fill="outline" @click="switchRole">
                {{ t("Switch demo role") }}
              </IonButton>
            </IonCard>
            <Employees v-if="page === 'Employees' && can('admin')" :data="d" @changed="refetch()" />
            <Roles
              v-else-if="page === 'Roles' && can('admin') && user.role === 'System Administrator'"
              @changed="refetch()"
            />
            <Permissions
              v-else-if="
                page === 'Permissions' && can('admin') && user.role === 'System Administrator'
              "
              :data="d"
              @changed="refetch()"
            />
            <Organizations
              v-else-if="page === 'Organizations' && (can('admin') || d.platformAdmin)"
              :data="d"
              @changed="refetch()"
              @save="(url, data) => run(() => api(url, data), true)"
            />
            <Admin
              v-else-if="
                page !== 'Department' &&
                page !== 'Branches' &&
                (page === 'QR Code' ||
                  menu.find((m) => m.title === 'Administration')?.items.some((x) => x[0] === page))
              "
              :data="d"
              :page="page"
              @save="(url, data) => run(() => api(url, data), true)"
              @open-scanner="requestScan"
            />
          </main>
        </IonContent>
      </IonPage>
      <IonModal
        :is-open="!!overlay"
        @did-dismiss="
          overlay = '';
          error = '';
        "
        :aria-label="t(overlay || 'Close')"
      >
        <IonHeader class="ion-no-border">
          <IonToolbar>
            <h2>{{ t(overlay || "Close") }}</h2>
            <IonButtons slot="end">
              <IonButton :aria-label="t('Close')" @click="overlay = ''">
                <IonIcon :icon="close" slot="icon-only" />
              </IonButton>
            </IonButtons>
          </IonToolbar>
        </IonHeader>
        <IonContent>
          <div class="pad stack">
            <template v-if="overlay === 'Late check-in reason'">
              <IonNote>
                {{ t("Your check-in is after the scheduled start. Enter a reason to continue.") }}
              </IonNote>
              <IonTextarea
                fill="outline"
                label-placement="stacked"
                :label="t('Reason')"
                v-model="lateReason"
                :maxlength="300"
                :rows="4"
              />
              <IonNote v-if="lateReason.trim().length < 3" color="medium">
                {{ t("Please enter a reason to continue") }}
              </IonNote>
              <IonButton :disabled="lateReason.trim().length < 3" @click="overlay = 'Scan QR code'">
                {{ t("Continue to scan") }}
              </IonButton>
            </template>
            <template v-if="['Request leave', 'Request correction'].includes(overlay)">
              <template v-if="form.period !== 'Correction'">
                <IonSelect
                  fill="outline"
                  label-placement="stacked"
                  :label="t('Leave type')"
                  v-model="form.policy"
                  interface="popover"
                >
                  <IonSelectOption v-for="p in d.balances" :key="p._id" :value="p._id">
                    {{ t(p.name) }} · {{ +p.left.toFixed(2) }} {{ t("left") }}
                  </IonSelectOption>
                </IonSelect>
                <IonSelect
                  fill="outline"
                  label-placement="stacked"
                  :label="t('Duration')"
                  v-model="form.period"
                  interface="popover"
                  @ion-change="setLeavePeriod($event.detail.value)"
                >
                  <IonSelectOption
                    v-for="s in ['Full day', 'Half day', 'Hourly']"
                    :key="s"
                    :value="s"
                  >
                    {{ t(s) }}
                  </IonSelectOption>
                </IonSelect>
              </template>
              <div v-if="form.period !== 'Correction'" class="leave-picker">
                <IonNote v-if="sickLeaveSelected" color="medium">
                  {{ t("Sick Leave may be requested for past dates in the current year.") }}
                </IonNote>
                <div class="between leave-picker-header">
                  <div class="leave-picker-copy">
                    <strong>{{ t("Choose working days") }}</strong>
                    <small>{{ t("Full-day leave can include multiple dates") }}</small>
                  </div>
                  <div class="flex leave-month-nav">
                    <IonButton
                      fill="clear"
                      :aria-label="t('Previous month')"
                      :disabled="leaveMonth <= earliestLeaveMonth"
                      @click="moveLeaveMonth(-1)"
                    >
                      <IonIcon :icon="chevronBack" />
                    </IonButton>
                    <strong>{{ leaveMonthTitle }}</strong>
                    <IonButton
                      fill="clear"
                      :aria-label="t('Next month')"
                      :disabled="leaveMonth >= `${localDay.slice(0, 4)}-12`"
                      @click="moveLeaveMonth(1)"
                    >
                      <IonIcon :icon="chevronForward" />
                    </IonButton>
                  </div>
                </div>
                <div class="leave-calendar-grid" role="grid">
                  <span v-for="(weekday, i) in leaveWeekdays" :key="i" class="leave-weekday">
                    {{ weekday }}
                  </span>
                  <button
                    v-for="cell in leaveCalendarCells"
                    :key="cell.value"
                    type="button"
                    class="leave-day"
                    :class="{
                      selected: cell.selected,
                      muted: !cell.currentMonth,
                      unavailable: cell.currentMonth && !cell.workday,
                    }"
                    :disabled="!cell.selectable"
                    :aria-label="fmt(cell.value, true)"
                    :aria-pressed="cell.selected"
                    @click="toggleLeaveDate(cell.value)"
                  >
                    {{ cell.label }}
                  </button>
                </div>
                <div class="between leave-selection-summary">
                  <span>{{ t("Selected dates") }}</span>
                  <b>{{ selectedLeaveDates.length }}</b>
                </div>
                <div v-if="selectedLeaveDates.length" class="leave-date-chips">
                  <span v-for="date in selectedLeaveDates" :key="date">{{ fmt(date) }}</span>
                </div>
                <IonNote v-else color="medium">{{ t("Select at least one working day") }}</IonNote>
              </div>
              <IonInput
                v-else
                type="date"
                fill="outline"
                label-placement="stacked"
                :label="t('Date')"
                v-model="form.start"
                @ion-change="form.end = form.start"
              />
              <div v-if="['Hourly', 'Correction'].includes(form.period)" class="flex">
                <IonInput
                  type="time"
                  fill="outline"
                  label-placement="stacked"
                  :label="t('Start')"
                  v-model="form.clockIn"
                />
                <IonInput
                  type="time"
                  fill="outline"
                  label-placement="stacked"
                  :label="t('End')"
                  v-model="form.clockOut"
                />
              </div>
              <IonTextarea
                fill="outline"
                label-placement="stacked"
                :label="t('Reason')"
                v-model="form.note"
                :maxlength="450"
                :rows="4"
              />
              <input
                hidden
                ref="upload"
                type="file"
                accept="image/jpeg,image/png"
                @change="attach"
              />
              <IonButton v-if="!form.image" fill="outline" @click="upload?.click()">
                {{ t("Attach image") }}
              </IonButton>
              <div class="between" v-else>
                <img :src="form.image" :alt="t('Attach image')" width="65" />
                <IonButton fill="clear" @click="delete form.image">{{ t("Remove") }}</IonButton>
              </div>
              <IonButton :disabled="busy || form.note?.trim().length < 2" @click="submit">
                {{ t("Submit request") }}
              </IonButton>
            </template>
            <template v-if="overlay === 'Ledger'">
              <IonItem v-for="(l, i) in ledger" :key="i">
                <IonLabel>
                  {{ t(d.balances.find((p) => p._id === l.policy)?.name || "Leave type") }}
                  <small>{{ fmt(l.createdAt) }} · {{ t(l.reason) }}</small>
                </IonLabel>
                {{ +l.delta.toFixed(4) }}
              </IonItem>
            </template>
            <Scanner v-if="overlay === 'Scan QR code'" @scan="scan" />
            <template v-if="overlay === 'Request details' && selected">
              <div class="between">
                <h2>{{ t(selected.kind) }}</h2>
                <IonBadge :class="selected.status">{{ t(selected.status) }}</IonBadge>
              </div>
              <strong>{{ selected.employee }} · {{ t(selected.period) }}</strong>
              <IonNote>
                {{ requestDateSummary(selected) }}
                <template v-if="selected.clockIn">
                  · {{ selected.clockIn }} – {{ selected.clockOut }}
                </template>
              </IonNote>
              <div v-if="selected.dates && selected.dates.length > 1" class="leave-date-chips">
                <span v-for="date in selected.dates" :key="date">{{ fmt(date) }}</span>
              </div>
              <IonText>{{ selected.note }}</IonText>
              <IonButton
                v-if="selected.attached && !picture"
                fill="outline"
                @click="
                  run(async () => {
                    picture = (
                      await api<{ image: string }>('requests/' + selected!._id + '/attachment')
                    ).image;
                  })
                "
              >
                {{ t("View attachment") }}
              </IonButton>
              <img v-if="picture" :src="picture" :alt="t('View attachment')" />
              <strong>{{ t("Approval workflow") }}</strong>
              <div class="flex" v-for="(k, i) in selected.steps" :key="k">
                <IonIcon
                  :icon="selected.step > i ? checkmarkCircle : ellipseOutline"
                  :color="
                    selected.step > i ? 'success' : i === selected.step ? 'primary' : 'medium'
                  "
                />
                {{ t(k) }}
              </div>
              <template v-if="page === 'Approvals'">
                <IonTextarea :label="t('Reason')" v-model="form.note" fill="outline" />
                <div class="flex">
                  <IonButton
                    v-for="k in ['Approve', 'Reject', 'Return']"
                    :key="k"
                    :fill="k === 'Approve' ? 'solid' : 'outline'"
                    @click="act(k)"
                  >
                    {{ t(k) }}
                  </IonButton>
                </div>
                <IonSelect :label="t('Reviewer')" v-model="form.target" interface="popover">
                  <IonSelectOption
                    v-for="u in d.people.filter(
                      (u) =>
                        (u.roles ?? [u.role]).includes(selected?.steps[selected?.step] ?? '') &&
                        u.active !== false &&
                        u._id !== user?._id,
                    )"
                    :value="u._id"
                    :key="u._id"
                  >
                    {{ u.name }}
                  </IonSelectOption>
                </IonSelect>
                <div class="flex">
                  <IonButton fill="clear" :disabled="!form.target" @click="act('Delegate')">
                    {{ t("Delegate") }}
                  </IonButton>
                  <IonButton
                    fill="clear"
                    v-if="selected.step + 1 < selected.steps.length"
                    @click="act('Escalate')"
                  >
                    {{ t("Escalate") }}
                  </IonButton>
                </div>
              </template>
              <IonButton
                v-else-if="selected.status === 'Returned'"
                @click="request(undefined, !selected.units, selected)"
              >
                {{ t("Resubmit") }}
              </IonButton>
              <IonButton v-else-if="selected.status === 'Pending'" @click="act('Withdraw')">
                {{ t("Withdraw") }}
              </IonButton>
              <IonButton
                v-else-if="selected.status === 'Approved' && selected.start > localDay"
                @click="act('Cancel')"
              >
                {{ t("Cancel") }}
              </IonButton>
            </template>
            <template v-if="overlay === 'Change password'">
              <IonInput
                fill="outline"
                type="password"
                :label="t('Current password')"
                v-model="current"
              />
              <IonInput
                fill="outline"
                type="password"
                :label="t('New password')"
                :helper-text="t('At least 12 characters')"
                v-model="newPass"
              />
              <IonButton
                :disabled="newPass.length < 12"
                @click="
                  run(async () => {
                    await api('auth/password', { current, password: newPass });
                    current = newPass = '';
                    await logout();
                  })
                "
              >
                {{ t("Save") }}
              </IonButton>
            </template>
            <IonText v-if="error" color="danger">{{ error }}</IonText>
          </div>
        </IonContent>
      </IonModal>
    </IonSplitPane>
    <IonToast :is-open="!!toast" :message="toast" :duration="2800" @did-dismiss="toast = ''" />
  </IonApp>
</template>
