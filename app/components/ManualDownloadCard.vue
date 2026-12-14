<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { game } from '~/data/site-content'
import { manualAsset } from '../../lib/localized-assets.mjs'
const { copy, locale } = useSiteLocale()
const manual = computed(() => manualAsset(locale.value))

const version = ref('')
const manualUrl = computed(() => version.value ? manual.value.url + '?v=' + version.value : manual.value.url)

onMounted(() => {
  version.value = String(Date.now())
})
</script>

<template>
  <a id="manual" class="manual-card" :href="manualUrl" :download="manual.filename" :aria-label="copy.manualLabel">
    <div class="manual-card__image">
      <img :src="game.manual.image" :alt="copy.manualImageAlt" width="2560" height="1440" loading="lazy">
      <span>{{ copy.manualTag }}</span>
    </div>
    <div class="manual-card__content">
      <p class="eyebrow">{{ copy.manualEyebrow }}</p>
      <h3>{{ copy.manualTitle }}</h3>
      <p>{{ copy.manualDescription }}</p>
      <span class="manual-card__meta">{{ copy.manualMetadata }}</span>
      <span class="manual-card__download">{{ copy.manualDownload }} <span aria-hidden="true">↓</span></span>
    </div>
  </a>
</template>

