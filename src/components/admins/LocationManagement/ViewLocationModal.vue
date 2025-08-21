<!-- ViewLocationModal.vue -->
<template>
  <transition name="fade">
    <div v-if="open" class="fixed inset-0 z-50">
      <!-- Backdrop -->
      <div class="absolute inset-0 bg-black/40" @click="close"></div>

      <!-- Dialog -->
      <div class="absolute inset-0 flex items-center justify-center p-4 print:p-0">
        <div class="w-full max-w-3xl rounded-2xl bg-white shadow-xl print:shadow-none print:w-[380px]">
          <!-- Header -->
          <div class="flex items-center justify-between px-6 py-4 border-b print:hidden">
            <h2 class="text-lg font-semibold">View Location</h2>
            <button class="rounded p-1 hover:bg-gray-100" @click="close" aria-label="Close">✕</button>
          </div>

          <!-- Body -->
          <div class="px-6 py-5 space-y-6">
            <!-- Location Information -->
            <div>
              <div class="mb-3 flex items-center gap-2">
                <MapPin class="w-4 h-4 text-gray-900"/>
                <span class="text-sm font-semibold">Location Information</span>
              </div>

              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label class="block text-sm font-medium text-gray-700">Room Name</label>
                  <input :value="loc.name" disabled class="mt-1 w-full rounded-md border border-gray-300/70 bg-gray-50 px-3 py-2 text-sm" />
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700">Floor Number</label>
                  <input :value="loc.floor" disabled class="mt-1 w-full rounded-md border border-gray-300/70 bg-gray-50 px-3 py-2 text-sm" />
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700">Latitude</label>
                  <input :value="loc.latitude" disabled class="mt-1 w-full rounded-md border border-gray-300/70 bg-gray-50 px-3 py-2 text-sm" />
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700">Longitude</label>
                  <input :value="loc.longitude" disabled class="mt-1 w-full rounded-md border border-gray-300/70 bg-gray-50 px-3 py-2 text-sm" />
                </div>
              </div>
            </div>

            <!-- Building Information -->
            <div>
              <div class="mb-3 flex items-center gap-2">
                <Building class="w-4 h-4 text-gray-900"/>
                <span class="text-sm font-semibold">Building Information</span>
              </div>

              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label class="block text-sm font-medium text-gray-700">Building</label>
                  <input :value="buildingName" disabled class="mt-1 w-full rounded-md border border-gray-300/70 bg-gray-50 px-3 py-2 text-sm" />
                </div>
              </div>
            </div>

            <!-- QR from backend -->
            <div>
              <div class="mb-3 flex items-center gap-2">
                <QrCode class="w-4 h-4 text-gray-900"/>
                <span class="text-sm font-semibold">QR Code</span>
              </div>

              <div class="flex flex-col items-center gap-4">
                <div ref="qrWrap" class="p-3 border rounded-xl min-h-[240px] min-w-[240px] flex items-center justify-center">
                  <template v-if="loadingQr">
                    <span class="text-sm text-gray-500">Loading QR…</span>
                  </template>
                  <template v-else-if="qrError">
                    <span class="text-sm text-red-600">{{ qrError }}</span>
                  </template>
                  <template v-else>
                    <img v-if="qrDataUrl" :src="qrDataUrl" alt="Location QR" class="block w-[220px] h-[220px]" />
                  </template>
                </div>

                <div class="print:hidden flex gap-3">
                  <button
                    class="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:opacity-50"
                    type="button"
                    :disabled="loadingQr"
                    @click="fetchQr"
                  >
                    {{ qrDataUrl ? "Reload" : "Load QR" }}
                  </button>
                  
                  <button
                    v-if="qrDataUrl"
                    class="rounded-lg bg-green-600 px-4 py-2 text-white hover:bg-green-700 disabled:opacity-50"
                    type="button"
                    :disabled="loadingQr"
                    @click="regenerateQr"
                  >
                    Regenerate
                  </button>
                  
                  <!-- <button
                    v-if="qrDataUrl"
                    class="rounded-lg bg-purple-600 px-4 py-2 text-white hover:bg-purple-700"
                    type="button"
                    @click="downloadQr"
                  >
                    Download
                  </button> -->
                </div>
              </div>
            </div>
          </div>

          <!-- Footer -->
          <div class="flex items-center justify-end gap-3 px-6 py-4 border-t print:hidden">
            <button class="rounded-lg bg-gray-200 px-4 py-2 text-gray-900 hover:bg-gray-300" type="button" @click="close">Close</button>
            <button class="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:opacity-50" type="button" :disabled="!qrDataUrl" @click="printQr">Print</button>
          </div>
        </div>
      </div>
    </div>
  </transition>
</template>

<script setup>
import { computed, ref, watch, onMounted } from "vue";
import LocationCRUD from '@/stores/apis/LocationCRUD.js';
import { showNotification } from '@/lib/notifications';
import { MapPin, QrCode, Building } from "lucide-vue-next";

const props = defineProps({
  open: { type: Boolean, default: false },
  location: { type: Object, default: () => ({}) },
  buildings: { type: Array, default: () => [] },
  qrFormat: { type: String, default: "png" }
});
const emit = defineEmits(["update:open"]);

const loc = computed(() => props.location || {});
const buildingName = computed(() => {
  const b = props.buildings.find((x) => x.id === loc.value.building_id);
  return b ? b.name : `#${loc.value.building_id ?? "-"}`;
});

const qrWrap = ref(null);
const qrDataUrl = ref("");
const loadingQr = ref(false);
const qrError = ref("");

// 🔄 Updated fetchQr method using LocationCRUD
async function fetchQr() {
  if (!loc.value?.id) return;
  loadingQr.value = true;
  qrError.value = "";
  qrDataUrl.value = "";

  try {
    const result = await LocationCRUD.getLocationQR(loc.value.id, props.qrFormat);
    
    if (result.success && result.qrUrl) {
      // Use the QR URL directly from the API response
      qrDataUrl.value = result.qrUrl;
      showNotification('QR code loaded successfully', 'success');
    } else {
      qrError.value = result.message || "No QR code available";
      showNotification(result.message || 'No QR code found', 'error');
    }
  } catch (error) {
    qrError.value = "Failed to load QR. Please try again.";
    showNotification('Failed to load QR code', 'error');
    console.error(error);
  } finally {
    loadingQr.value = false;
  }
}

// 🔄 New regenerateQr method
async function regenerateQr() {
  if (!loc.value?.id) return;
  loadingQr.value = true;
  qrError.value = "";

  try {
    const result = await LocationCRUD.regenerateLocationQR(loc.value.id, props.qrFormat);
    
    if (result.success && result.qrUrl) {
      qrDataUrl.value = result.qrUrl;
      showNotification('QR code regenerated successfully', 'success');
    } else {
      qrError.value = result.message || "Failed to regenerate QR";
      showNotification(result.message || 'Failed to regenerate QR', 'error');
    }
  } catch (error) {
    qrError.value = "Failed to regenerate QR. Please try again.";
    showNotification('Failed to regenerate QR code', 'error');
    console.error(error);
  } finally {
    loadingQr.value = false;
    fetchQr();
  }
}

// 📥 New downloadQr method
// async function downloadQr() {
//   if (!qrDataUrl.value) return;

//   try {
//     // If it's a data URL (base64), convert to blob and download
//     if (qrDataUrl.value.startsWith('data:')) {
//       const res = await fetch(qrDataUrl.value);
//       const blob = await res.blob();
//       const url = window.URL.createObjectURL(blob);
//       const a = document.createElement('a');
//       a.href = url;
//       a.download = `location-${loc.value.id}-qr.${props.qrFormat}`;
//       document.body.appendChild(a);
//       a.click();
//       a.remove();
//       window.URL.revokeObjectURL(url);
//       showNotification('QR code downloaded successfully', 'success');
//       return;
//     }

//     // If it's an http(s) URL, try fetch (CORS must be allowed)
//     const resp = await fetch(qrDataUrl.value, { mode: 'cors' });
//     if (!resp.ok) throw new Error('Network error');
//     const blob = await resp.blob();
//     const url = window.URL.createObjectURL(blob);
//     const a = document.createElement('a');
//     a.href = url;
//     a.download = `location-${loc.value.id}-qr.${props.qrFormat}`;
//     document.body.appendChild(a);
//     a.click();
//     a.remove();
//     window.URL.revokeObjectURL(url);
//     showNotification('QR code downloaded successfully', 'success');
//   } catch (err) {
//     // Fallback via same-origin axios helper
//     const fallback = await LocationCRUD.downloadByUrl(
//       qrDataUrl.value,
//       `location-${loc.value.id}-qr.${props.qrFormat}`
//     );
//     if (fallback.success) {
//       showNotification('QR code downloaded successfully', 'success');
//     } else {
//       showNotification('Failed to download QR code', 'error');
//       console.error(err);
//     }
//   }
// }


function close() {
  emit("update:open", false);
}

function printQr() {
  if (!qrDataUrl.value) return;

  const w = window.open('', '_blank', 'width=360,height=420');

  w.document.write(`
    <html>
      <head>
        <title>Location QR - ${loc.value.name}</title>
        <style>
          * { font-family: system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif; }
          html, body { margin: 0; padding: 0; }
          /* Keep content compact, no full-viewport centering */
          .wrap { padding: 8mm; }
          .card {
            display: inline-block;
            padding: 6mm;
            border: 1px solid #e5e7eb;
            border-radius: 10px;
            text-align: center;
          }
          h3 {
            margin: 0 0 4mm 0;
            color: #374151;
            font-weight: 600;
            font-size: 14px;
          }
          img {
            width: 200px; /* tweak if you want smaller/larger */
            height: 200px;
            display: block;
            margin: 0 auto;
          }

          /* Trim printer margins */
          @page { size: auto; margin: 6mm; }
          @media print {
            html, body { margin: 0; padding: 0; }
            .wrap { padding: 0; }
            .card { margin: 0; }
          }
        </style>
      </head>
      <body>
        <div class="wrap">
          <div class="card">
            <h3>${loc.value.name} - Floor ${loc.value.floor}</h3>
            <img id="qr-img" src="${qrDataUrl.value}" alt="Location QR" />
          </div>
        </div>
      </body>
    </html>
  `);

  w.document.close();

  const img = w.document.getElementById('qr-img');
  if (!img) { w.print(); w.close(); return; }

  const done = () => {
    // small delay to ensure layout is ready
    setTimeout(() => { w.focus(); w.print(); w.close(); }, 100);
  };
  img.onload = done;
  img.onerror = done;
}

// auto-load QR when modal opens
watch(
  () => [props.open, loc.value?.id],
  ([isOpen, id]) => { if (isOpen && id) fetchQr(); },
  { immediate: true }
);

onMounted(() => { if (props.open && loc.value?.id) fetchQr(); });
</script>

<style scoped>
.fade-enter-active, .fade-leave-active { transition: opacity .15s ease; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>
