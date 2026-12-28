<script setup lang="ts">
import { IonCard, IonIcon, IonProgressBar } from "@ionic/vue";
import { airplaneOutline, medkitOutline, personOutline, calendarOutline } from "ionicons/icons";
import type { Policy } from "./api";
defineProps<{ rows: Policy[] }>();
defineEmits<{ select: [Policy] }>();
const icons = [airplaneOutline, medkitOutline, personOutline, calendarOutline];
</script>
<template>
  <div class="balances">
    <IonCard
      v-for="(p, i) in rows"
      :key="p._id"
      button
      @click="$emit('select', p)"
      :class="'tone' + (i % 4)"
    >
      <div class="flex">
        <span class="symbol"><IonIcon :icon="icons[i % 4]" /></span>
        <strong>{{ $t(p.name) }}</strong>
      </div>
      <div class="stats">
        <b>{{ +p.left.toFixed(2) }}</b>
        <span>/ {{ +p.days.toFixed(2) }} {{ $t("days") }}</span>
        <small>{{ +(p.days - p.left).toFixed(2) }} {{ $t("booked") }}</small>
      </div>
      <IonProgressBar :aria-label="p.name" :value="p.days ? Math.max(0, p.left / p.days) : 0" />
    </IonCard>
  </div>
</template>
