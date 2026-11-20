<script setup lang="ts">
import MbaIcon from "~~/app/components/mba/MbaIcon.vue";

const items = [
  { label: "Enter Rank", icon: "rank" },
  { label: "Confirm Category", icon: "category" },
  { label: "Confirm Budget", icon: "budget" },
  { label: "Confirm City Choice", icon: "city" },
  { label: "Get Coupons", icon: "coupon" },
  { label: "Complete Application", icon: "complete" },
];
</script>

<template>
  <section class="section mba-guidance" aria-labelledby="mba-guidance-title">
    <div class="container mba-guidance__inner">
      <div class="flow">
        <h2 id="mba-guidance-title">
          Choosing the Right College can be Confusing
        </h2>
        <p>Our mentors are there to guide you at every step.</p>
      </div>
      <ul class="mba-guidance__items" role="list">
        <li v-for="item in items" :key="item.label">
          <MbaIcon :name="item.icon" />
          <span>{{ item.label }}</span>
        </li>
      </ul>
      <NuxtLink
        class="btn btn--primary btn--lg"
        to="/programs/mba/start-your-application"
        >Let’s Start Your Application</NuxtLink
      >
    </div>
  </section>
</template>

<style scoped lang="scss">
@use "~~/app/assets/scss/abstracts/mixins" as *;

.mba-guidance__inner {
  display: grid;
  justify-items: start;
  gap: var(--space-8);
}
.mba-guidance__items {
  display: grid;
  width: 100%;
  gap: var(--space-4);
  padding: 0;
  list-style: none;
}
.mba-guidance__items li {
  display: flex;
  align-items: center;
  gap: var(--space-4);
  padding: var(--space-5);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  background: var(--color-surface-subtle);
  font-weight: var(--font-weight-semibold);
}
.mba-guidance__items svg {
  width: 2.5rem;
  height: 2.5rem;
  flex-shrink: 0;
  color: var(--color-primary-700);
}
@include respond-to(sm) {
  .mba-guidance__items {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
@include respond-to(lg) {
  .mba-guidance__items {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}
</style>
