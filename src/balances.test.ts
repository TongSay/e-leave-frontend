// @vitest-environment jsdom
import { test, expect } from "vitest";
import { mount } from "@vue/test-utils";
import { i18n } from "./i18n";
import Balances from "./Balances.vue";
test("all labels have Khmer text", () => {
  const km = i18n.global.messages.value.km;
  expect(Object.keys(km).length).toBeGreaterThan(100);
  for (const text of Object.values(km)) expect(text).toMatch(/[\u1780-\u17ff]/);
});
test("policy selection and fractional balances", async () => {
  const row = { _id: "123", name: "Sick Leave", days: 8, left: 6.5, steps: [] };
  const w = mount(Balances, {
    props: { rows: [row] },
    global: {
      plugins: [i18n],
      stubs: {
        IonIcon: true,
        IonCard: { template: "<div><slot/></div>" },
        IonProgressBar: true,
      },
    },
  });
  expect(w.text()).toContain("6.5");
  await w.get(".tone0").trigger("click");
  expect(w.emitted("select")?.[0]).toEqual([row]);
});
