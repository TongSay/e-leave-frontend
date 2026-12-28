import { createApp } from "vue";
import { IonicVue } from "@ionic/vue";
import { createRouter, createWebHashHistory } from "vue-router";
import { createPinia } from "pinia";
import { VueQueryPlugin } from "@tanstack/vue-query";
import "@ionic/vue/css/ionic.bundle.css";
import "@ionic/vue/css/palettes/dark.class.css";
import "./theme.css";
import { i18n } from "./i18n";
import App from "./App.vue";
const router = createRouter({
  history: createWebHashHistory(),
  routes: [{ path: "/:page?", component: App }],
});
createApp(App)
  .use(IonicVue)
  .use(router)
  .use(createPinia())
  .use(i18n)
  .use(VueQueryPlugin)
  .mount("#app");
