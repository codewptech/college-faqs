<script setup lang="ts">
defineProps<{ name: string }>();

const paths: Record<string, string> = {
  mentor: "M21 11a8 8 0 0 1-8 8H7l-4 3V11a9 9 0 0 1 18 0ZM8 9h8M8 13h5",
  predictor: "M4 20V4h16v16ZM8 8h8M8 12h2M14 12h2M8 16h2M14 16h2",
  application: "M8 4H5v17h14V4h-3M8 3h8v4H8ZM8 11h8M8 15h8M8 18h5",
  coupon:
    "M3 6h18v4a2 2 0 0 0 0 4v4H3v-4a2 2 0 0 0 0-4ZM9 16l6-8M8 9h.01M16 15h.01",
  updates: "M4 4h16v17H4ZM8 8h8M8 12h3M8 16h3M14 12h2v4h-2Z",
  discussion: "M3 3h13v10H8l-5 4ZM19 8h3v13l-4-3h-6v-2M6 7h7M6 10h4",
  rank: "m8 3 4 5 4-5M8 3H5l4 7M16 3h3l-4 7M12 9a6 6 0 1 0 0 12 6 6 0 0 0 0-12ZM12 12v6M10 14l2-2",
  category: "M8 3h8v4H8ZM8 5H5v16h14V5h-3M8 11h8M8 15h8M8 18h5",
  budget: "M3 6h18v13H3ZM3 10h18M7 15h3M16 3v3",
  city: "M19 10c0 5-7 12-7 12S5 15 5 10a7 7 0 1 1 14 0ZM12 7a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z",
  complete: "M21 11v1a9 9 0 1 1-5-8M8 11l4 4 9-11",
};
</script>

<template>
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.7"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
    focusable="false"
  >
    <path :d="paths[name] || paths.application" />
  </svg>
</template>
