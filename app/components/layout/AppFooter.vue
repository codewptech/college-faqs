<script setup lang="ts">
import AppBrand from "~~/app/components/layout/AppBrand.vue";
import {
  legalNavigation,
  navigationGroups,
  primaryNavigation,
} from "~~/app/data/navigation";

const currentYear = new Date().getFullYear();

const programs = computed(() => {
  return (
    navigationGroups.find((group) => group.label === "Programs")?.items ?? []
  );
});

const explore = computed(() => {
  return (
    navigationGroups.find((group) => group.label === "Explore")?.items ?? []
  );
});
</script>

<template>
  <footer class="site-footer">
    <div class="container site-footer__main">
      <div class="site-footer__brand-column">
        <AppBrand lazy />

        <p class="site-footer__description">
          Explore practical information and guidance for MBA, Engineering, and
          Study Abroad decisions.
        </p>
      </div>

      <div class="site-footer__navigation">
        <nav class="site-footer__group" aria-labelledby="footer-programs-title">
          <h2 id="footer-programs-title" class="site-footer__heading">
            Programs
          </h2>

          <ul class="site-footer__links" role="list">
            <li v-for="item in programs" :key="item.to">
              <NuxtLink class="site-footer__link" :to="item.to">
                {{ item.label }}
              </NuxtLink>
            </li>
          </ul>
        </nav>

        <nav class="site-footer__group" aria-labelledby="footer-explore-title">
          <h2 id="footer-explore-title" class="site-footer__heading">
            Explore
          </h2>

          <ul class="site-footer__links" role="list">
            <li v-for="item in explore" :key="item.to">
              <NuxtLink class="site-footer__link" :to="item.to">
                {{ item.label }}
              </NuxtLink>
            </li>
          </ul>
        </nav>

        <nav class="site-footer__group" aria-labelledby="footer-company-title">
          <h2 id="footer-company-title" class="site-footer__heading">
            collegefaqs.com
          </h2>

          <ul class="site-footer__links" role="list">
            <li v-for="item in primaryNavigation" :key="item.to">
              <NuxtLink class="site-footer__link" :to="item.to">
                {{ item.label }}
              </NuxtLink>
            </li>
          </ul>
        </nav>
      </div>
    </div>

    <div class="site-footer__bottom">
      <div class="container site-footer__bottom-inner">
        <p class="site-footer__copyright">
          © {{ currentYear }} Octans Edu Services Pvt Ltd. All rights reserved.
        </p>

        <nav aria-label="Legal navigation">
          <ul class="site-footer__legal" role="list">
            <li v-for="item in legalNavigation" :key="item.to">
              <NuxtLink class="site-footer__legal-link" :to="item.to">
                {{ item.label }}
              </NuxtLink>
            </li>
          </ul>
        </nav>
      </div>
    </div>

    <div class="site-footer__credit">
      <div class="container site-footer__credit-inner">
        <p class="site-footer__credit-text">
          Designed &amp; developed by
          <a
            class="site-footer__credit-link"
            href="https://www.webphin.com"
            target="_blank"
            rel="noopener noreferrer"
          >
            Webphin
          </a>
        </p>
      </div>
    </div>
  </footer>
</template>
