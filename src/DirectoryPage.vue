<script setup lang="ts">
import { computed, ref, watch } from "vue";
import {
  IonButton,
  IonIcon,
  IonCard,
  IonItem,
  IonLabel,
  IonList,
  IonNote,
  IonSegment,
  IonSegmentButton,
  IonToast,
  IonSearchbar,
} from "@ionic/vue";
import {
  refreshOutline,
  searchOutline,
  pencilOutline,
  trashOutline,
  addOutline,
} from "ionicons/icons";
import DirectoryEditor from "./DirectoryEditor.vue";
import CascadeLov from "./CascadeLov.vue";
import type { Group, DirectoryConfig } from "./directory-config";
const props = defineProps<{ config: DirectoryConfig; groups: Group[]; manage: boolean }>();
const emit = defineEmits<{ changed: [] }>();
const tab = ref("children"),
  success = ref(false),
  term = ref(""),
  editor = ref<InstanceType<typeof DirectoryEditor>>();
const childMode = computed(() => tab.value === "children" || !props.manage);
const areas = computed(() =>
  props.groups
    .filter((r) => r.name.toLowerCase().includes(term.value.trim().toLowerCase()))
    .sort((a, b) => a.name.localeCompare(b.name)),
);
function saved() {
  lov.value?.reset();
  applied.value = false;
  term.value = "";
  success.value = true;
  emit("changed");
}

const parent = ref(""),
  child = ref(""),
  lov = ref<InstanceType<typeof CascadeLov>>(),
  applied = ref(false);
watch([parent, child], () => (applied.value = false));
const rows = computed(() =>
  props.groups
    .filter((r) => !applied.value || r.name === parent.value)
    .flatMap((r) =>
      r.children
        .filter((b) => !applied.value || child.value === "*" || b === child.value)
        .map((name) => ({ name, parent: r.name })),
    )
    .sort((a, b) => a.name.localeCompare(b.name)),
);
</script>
<template>
  <div class="directory stack">
    <div class="directory-head" v-if="manage">
      <IonSegment v-model="tab" :aria-label="$t(config.title)">
        <IonSegmentButton value="children">
          <IonLabel>
            {{ $t(config.children) }} · {{ groups.reduce((n, r) => n + r.children.length, 0) }}
          </IonLabel>
        </IonSegmentButton>
        <IonSegmentButton value="groups">
          <IonLabel>{{ $t(config.parents) }} · {{ groups.length }}</IonLabel>
        </IonSegmentButton>
      </IonSegment>
      <IonButton
        class="create-location"
        :disabled="childMode && !groups.length"
        @click="editor?.open(childMode, undefined, false, parent)"
      >
        <IonIcon :icon="addOutline" slot="start" />
        {{ $t(childMode ? config.addChild : config.addParent) }}
      </IonButton>
    </div>
    <template v-if="childMode">
      <IonNote v-if="!groups.length">{{ $t(config.empty) }}</IonNote>
      <IonCard v-else class="finder">
        <div class="between">
          <div class="flex">
            <span class="symbol"><IonIcon :icon="config.parentIcon" /></span>
            <h2>{{ $t(config.find) }}</h2>
          </div>
          <IonButton
            fill="clear"
            class="link"
            @click="
              lov?.reset();
              applied = false;
            "
          >
            <IonIcon slot="start" :icon="refreshOutline" />
            {{ $t("Reset") }}
          </IonButton>
        </div>
        <CascadeLov
          ref="lov"
          :groups="groups"
          :config="config"
          allow-all
          v-model:parent="parent"
          v-model:child="child"
        />
        <IonButton @click="applied = !!lov?.validate()">
          <IonIcon slot="start" :icon="searchOutline" />
          {{ $t(config.show) }}
        </IonButton>
      </IonCard>
      <IonCard class="branch-list">
        <div class="between">
          <h2>
            {{ applied ? parent : $t(config.all) }}
            <span>{{ rows.length }}</span>
          </h2>
          <IonNote v-if="!manage">{{ $t(config.parent) }}</IonNote>
        </div>
        <IonList lines="none">
          <IonItem v-for="r in rows" :key="JSON.stringify([r.parent, r.name])">
            <IonIcon slot="start" :icon="config.childIcon" />
            <IonLabel>
              {{ r.name }}
              <small v-if="manage">{{ r.parent }}</small>
            </IonLabel>
            <div v-if="manage" class="row-actions" slot="end">
              <IonButton
                fill="clear"
                :aria-label="$t(config.editChild) + ': ' + r.name"
                @click="editor?.open(true, r)"
              >
                <IonIcon slot="icon-only" :icon="pencilOutline" />
              </IonButton>
              <IonButton
                fill="clear"
                :aria-label="$t(config.deleteChild) + ': ' + r.name"
                @click="editor?.open(true, r, true)"
              >
                <IonIcon slot="icon-only" :icon="trashOutline" />
              </IonButton>
            </div>
            <IonNote v-else slot="end">{{ r.parent }}</IonNote>
          </IonItem>
        </IonList>
        <p class="empty" v-if="!rows.length">{{ $t("No records yet") }}</p>
      </IonCard>
    </template>
    <IonCard v-else class="branch-list regions-list">
      <div class="between">
        <h2>
          {{ $t(config.parents) }}
          <span>{{ areas.length }}</span>
        </h2>
        <IonSearchbar
          :placeholder="$t(config.searchParent)"
          :aria-label="$t(config.searchParent)"
          v-model="term"
        />
      </div>
      <IonList lines="none">
        <IonItem v-for="area in areas" :key="area.name">
          <IonIcon :icon="config.parentIcon" slot="start" />
          <IonLabel>
            {{ area.name }}
            <small>{{ $t(config.children) }}: {{ area.children.length }}</small>
          </IonLabel>
          <div class="row-actions" slot="end">
            <IonButton
              fill="clear"
              :aria-label="$t(config.addChild) + ': ' + area.name"
              @click="editor?.open(true, undefined, false, area.name)"
            >
              <IonIcon slot="icon-only" :icon="addOutline" />
            </IonButton>
            <IonButton
              fill="clear"
              :aria-label="$t(config.editParent) + ': ' + area.name"
              @click="editor?.open(false, { name: area.name })"
            >
              <IonIcon slot="icon-only" :icon="pencilOutline" />
            </IonButton>
            <IonButton
              fill="clear"
              :aria-label="$t(config.deleteParent) + ': ' + area.name"
              @click="editor?.open(false, { name: area.name }, true)"
            >
              <IonIcon slot="icon-only" :icon="trashOutline" />
            </IonButton>
          </div>
        </IonItem>
      </IonList>
      <p class="empty" v-if="!areas.length">{{ $t("No matches found") }}</p>
    </IonCard>
    <DirectoryEditor v-if="manage" ref="editor" :groups="groups" :config="config" @saved="saved" />
    <IonToast
      :is-open="success"
      :message="$t('Directory updated')"
      :duration="2000"
      @did-dismiss="success = false"
    />
  </div>
</template>
<style scoped>
.directory-head,
.row-actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
}
.directory-head ion-segment {
  width: min(330px, 58%);
  padding: 4px;
  border-radius: 13px;
  background: var(--line);
}
.directory-head ion-segment-button {
  min-width: 0;
  min-height: 39px;
  --indicator-height: 0;
  --indicator-color: var(--surface);
  --color: var(--sub);
  --color-checked: var(--ink);
  letter-spacing: 0;
  text-transform: none;
  font-size: 13px;
  font-weight: 600;
  --border-radius: 10px;
  --padding-start: 3px;
  --padding-end: 3px;
}
.directory-head ion-segment-button::part(indicator-background) {
  border-radius: 10px;
  box-shadow: 0 1px 4px #13213512;
}
.directory-head ion-segment-button.segment-button-checked {
  --background-checked: var(--surface);
  background: var(--surface);
  border-radius: 10px;
  box-shadow: 0 1px 4px #13213512;
}
.directory-head ion-segment-button ion-label {
  position: relative;
  z-index: 2;
}
.regions-list ion-searchbar {
  width: min(290px, 55%);
  --background: var(--canvas);
  --box-shadow: none;
  --border-radius: 10px;
  padding: 0;
}
.branch-list .row-actions ion-icon {
  margin: 0;
  font-size: 17px;
  color: inherit;
}
.row-actions ion-button {
  width: 38px;
  height: 38px;
  --color: var(--nav);
  --border-radius: 10px;
  --padding-start: 0;
  --padding-end: 0;
}
.row-actions ion-button:last-child {
  --color: #cd4646;
}
.row-actions {
  margin-left: 6px;
  gap: 2px;
}
.branch-list ion-label {
  overflow-wrap: anywhere;
  white-space: normal;
}
@media (max-width: 620px) {
  .directory-head {
    flex-wrap: wrap;
    gap: 12px;
  }
  .directory-head ion-segment {
    width: 100%;
  }
  .directory-head ion-button {
    margin-left: auto;
  }
  .regions-list .between {
    flex-wrap: wrap;
  }
  .regions-list ion-searchbar {
    width: 100%;
  }
  .row-actions ion-button {
    width: 34px;
  }
}

.directory {
  max-width: 960px;
  margin: auto;
  gap: 24px;
}
.finder {
  padding: 27px 30px;
}
.finder .symbol {
  background: var(--active);
  color: var(--warm);
}
.finder .between {
  margin-bottom: 25px;
}
.finder > ion-button {
  margin-top: 18px;
  display: block;
  width: fit-content;
  margin-left: auto;
}
.branch-list .between {
  padding: 21px 30px;
  border-bottom: 1px solid var(--line);
}
.branch-list ion-list {
  padding: 0;
}
.branch-list ion-item {
  --padding-start: 30px;
  --inner-padding-end: 30px;
  --min-height: 56px;
  --inner-border-width: 0;
}
.branch-list ion-item + ion-item {
  border-top: 1px solid var(--line);
}
.branch-list ion-icon {
  font-size: 18px;
  color: var(--sub);
  margin-right: 13px;
}
.branch-list h2 span {
  display: inline-block;
  background: var(--active);
  color: var(--warm);
  border-radius: 10px;
  padding: 3px 9px;
  vertical-align: middle;
  font-size: 12px;
  margin-left: 5px;
}
.branch-list ion-note {
  margin-block: auto;
}
@media (max-width: 620px) {
  .finder,
  .branch-list .between {
    padding: 18px;
  }
  .branch-list ion-item {
    --padding-start: 16px;
    --inner-padding-end: 16px;
  }
  .finder > ion-button {
    width: 100%;
  }
  .directory {
    gap: 16px;
  }
  .finder .symbol {
    display: none;
  }
  .branch-list ion-note {
    font-size: 12px;
    max-width: 39%;
  }
}
</style>
