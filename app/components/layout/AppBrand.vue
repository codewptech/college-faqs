<script setup lang="ts">
import { brandLogo } from "~~/app/data/brandAssets";

defineProps<{ lazy?: boolean }>();
const logoFailed = ref(false);
</script>

<template>
  <NuxtLink class="site-brand" to="/" aria-label="collegefaqs.com home">
    <img
      v-if="!logoFailed"
      class="site-brand__logo"
      :class="{
        'site-brand__logo--wordmark': brandLogo.presentation === 'wordmark',
      }"
      :src="brandLogo.src"
      alt=""
      :loading="lazy ? 'lazy' : 'eager'"
      decoding="async"
      @error="logoFailed = true"
    />
    <span v-else class="site-brand__fallback" aria-hidden="true">CF</span>
  </NuxtLink>
</template>
