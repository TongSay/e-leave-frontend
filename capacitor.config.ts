import type { CapacitorConfig } from "@capacitor/cli";
import { KeyboardResize } from "@capacitor/keyboard";
const config: CapacitorConfig = {
  appId: "app.dayleaf.workspace",
  appName: "E-Leave Management System",
  webDir: "dist",
  plugins: {
    Keyboard: {
      resize: KeyboardResize.Ionic,
    },
  },
};
export default config;
