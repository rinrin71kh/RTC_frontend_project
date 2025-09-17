<!-- src/components/UniversalFilePreview.vue -->
<template>
  <div class="w-full">
    <!-- IMAGE -->
    <img
      v-if="isImage"
      :src="src"
      :alt="displayName"
      class="max-w-full h-auto rounded"
    />

    <!-- VIDEO -->
    <video
      v-else-if="isVideo"
      :src="src"
      controls
      class="w-full rounded"
      :style="{ height }"
    />

    <!-- AUDIO -->
    <audio
      v-else-if="isAudio"
      :src="src"
      controls
      class="w-full"
    ></audio>

    <!-- OFFICE DOCS VIA GOOGLE/OFFICE VIEWERS -->
    <iframe
      v-else-if="isOffice"
      :src="officeViewerUrl"
      class="w-full border rounded"
      :style="{ height }"
      referrerpolicy="no-referrer"
    ></iframe>

    <!-- PDF: try @vue-pdf-viewer/viewer dynamically; fallback to iframe -->
    <component
      v-else-if="isPdf && PdfComponent"
      :is="PdfComponent"
      :source="src"
      class="w-full"
      :style="{ height }"
    />
    <iframe
      v-else-if="isPdf"
      :src="src"
      class="w-full border rounded"
      :style="{ height }"
    ></iframe>

    <!-- Fallback -->
    <div v-else class="text-sm text-gray-600">
      No inline preview available for <strong>{{ displayName }}</strong>.
      <a :href="src" target="_blank" class="text-blue-600 underline">Open anyway</a>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, shallowRef } from 'vue'

type OfficePref = 'google' | 'office'

const props = defineProps<{
  /** File URL (public if using Google/Office viewers) */
  src: string
  /** Optional filename (used for display & type guessing) */
  filename?: string
  /** Optional mime (overrides extension guessing) */
  mime?: string
  /** Height for iframes/viewers (e.g. '70vh' or '600px') */
  height?: string
  /** Which Office viewer to use */
  officeViewer?: OfficePref
}>()

const height = computed(() => props.height ?? '70vh')
const officeViewer = computed<OfficePref>(() => props.officeViewer ?? 'google')

/** Try to load @vue-pdf-viewer/viewer dynamically; if not installed, fallback iframe */
const PdfComponent = shallowRef<any | null>(null)
onMounted(async () => {
  try {
    // This will succeed only if you've installed the package:
    // npm i @vue-pdf-viewer/viewer
    const mod = await import('@vue-pdf-viewer/viewer')
    PdfComponent.value = (mod as any).default ?? mod
  } catch {
    PdfComponent.value = null
  }
})

/** Helpers for type detection */
const lower = (s: string) => s.toLowerCase()
const extFrom = (nameOrUrl: string): string => {
  try {
    const clean = nameOrUrl.split('?')[0].split('#')[0]
    const parts = clean.split('.')
    return lower(parts[parts.length - 1] || '')
  } catch { return '' }
}

const guessExt = computed(() => {
  if (props.filename) return extFrom(props.filename)
  if (props.src) return extFrom(props.src)
  return ''
})

const mime = computed(() => props.mime?.toLowerCase() ?? '')

const isPdf = computed(() =>
  mime.value === 'application/pdf' || guessExt.value === 'pdf'
)

const isImage = computed(() =>
  mime.value.startsWith('image/') ||
  ['png','jpg','jpeg','gif','webp','bmp','svg'].includes(guessExt.value)
)

const isVideo = computed(() =>
  mime.value.startsWith('video/') ||
  ['mp4','webm','ogg','mov','m4v','mkv'].includes(guessExt.value)
)

const isAudio = computed(() =>
  mime.value.startsWith('audio/') ||
  ['mp3','wav','ogg','m4a','aac','flac'].includes(guessExt.value)
)

const isOffice = computed(() => {
  if (!mime.value && !guessExt.value) return false
  const officeExts = ['doc','docx','ppt','pptx','xls','xlsx']
  const officeMimes = [
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-powerpoint',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  ]
  return officeExts.includes(guessExt.value) || officeMimes.includes(mime.value)
})

/** Viewer URLs for Office docs */
const officeViewerUrl = computed(() => {
  const encoded = encodeURIComponent(props.src)
  return officeViewer.value === 'office'
    ? `https://view.officeapps.live.com/op/embed.aspx?src=${encoded}`
    : `https://docs.google.com/gview?url=${encoded}&embedded=true`
})

/** Display name */
const displayName = computed(() =>
  props.filename || props.src.split('/').pop() || 'file'
)
</script>
