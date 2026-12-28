<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from "vue";
import { IonButton, IonIcon, IonNote } from "@ionic/vue";
import { imageOutline } from "ionicons/icons";
import jsQR from "jsqr";
const emit = defineEmits<{ scan: [string] }>();
const video = ref<HTMLVideoElement>(),
  file = ref<HTMLInputElement>(),
  message = ref("Point your camera at the terminal code");
let stream: MediaStream | undefined,
  stopped = false,
  timer: number;
function stop() {
  stopped = true;
  clearTimeout(timer);
  stream?.getTracks().forEach((t) => t.stop());
}
function decode(src: CanvasImageSource, w: number, h: number) {
  if (!w || !h) return;
  const c = document.createElement("canvas");
  c.width = Math.min(w, 900);
  c.height = (h * c.width) / w;
  const ctx = c.getContext("2d")!;
  ctx.drawImage(src, 0, 0, c.width, c.height);
  const code = jsQR(ctx.getImageData(0, 0, c.width, c.height).data, c.width, c.height);
  if (code && !stopped) {
    stop();
    emit("scan", code.data);
    return true;
  }
}
function tick() {
  const v = video.value;
  if (v && !stopped && !decode(v, v.videoWidth, v.videoHeight))
    timer = window.setTimeout(tick, 250);
}
async function upload() {
  const f = file.value?.files?.[0];
  if (!f) return;
  try {
    const img = await createImageBitmap(f);
    if (!decode(img, img.width, img.height)) message.value = "No QR detected";
    img.close();
  } catch {
    message.value = "No QR detected";
  }
}
onMounted(async () => {
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: "environment" },
    });
    if (!video.value || stopped) return stop();
    video.value.srcObject = stream;
    await video.value.play();
    tick();
  } catch {
    message.value = "Camera unavailable";
  }
});
onBeforeUnmount(stop);
</script>
<template>
  <video muted playsinline ref="video" />
  <IonNote>{{ $t(message) }}</IonNote>
  <input hidden ref="file" type="file" accept="image/*" @change="upload" />
  <IonButton fill="outline" @click="file?.click()">
    <IonIcon :icon="imageOutline" slot="start" />
    {{ $t("Scan from image") }}
  </IonButton>
</template>
