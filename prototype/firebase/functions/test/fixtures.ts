/* Fictional records for the tests (AGENTS.md §Cast). Each test copies one and changes what
   it is about. */

import type { FeedbackRecord } from "../src/record.ts";

export const DEMO_URL = "https://afrikaburn-open-source-contributors.github.io/ab-gas-app";

export function bug(): FeedbackRecord {
  return {
    kind: "bug",
    title: "The pay button shows the wrong total",
    note: "I ordered six cylinders for Camp 404.\nThe button says R 640 but it should be more.",
    name: "Alice Hatter",
    verdict: "",
    context: {
      page: "/camp/request/new?step=pay",
      role: "Project lead",
      moment: "Requests open · Tue 2 Mar",
      clock: "Tue 2 Mar, 09:00",
      theme: "light",
      element: { selector: "main > button[data-testid=\"pay\"]", text: "Pay R 7 300", tag: "button", label: "Pay now" },
      viewport: "390×844",
      userAgent: "Chrome 131 on Android",
    },
    screenshot: null,
  };
}

export function missing(): FeedbackRecord {
  return {
    ...bug(),
    kind: "missing",
    title: "A way to print the manifest for DHA-1",
    note: "Kim van Zyl needs a printout on site.",
    name: "",
    context: { ...bug().context, role: "Fuel Management", element: null, theme: "dark" },
  };
}

export function proposal(): FeedbackRecord {
  return {
    ...bug(),
    kind: "proposal",
    title: "Decide: The crew sees the camp's phone number at the stop",
    note: "",
    name: "Ren Notfound",
    verdict: "discuss",
    context: {
      ...bug().context,
      element: {
        selector: "section[aria-label=\"Delivery\"] > p",
        text: "The crew sees the camp's phone number at the stop",
        tag: "p",
        label: "",
      },
    },
  };
}
