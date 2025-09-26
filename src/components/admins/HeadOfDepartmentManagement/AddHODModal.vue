<template>
  <!-- Add HOD Modal -->
  <transition name="fade">
    <div v-if="showAdd" class="fixed inset-0 z-50">
      <div class="absolute inset-0 bg-black/40" @click="closeAdd"></div>

      <div class="absolute inset-0 flex items-center justify-center p-4">
        <div role="dialog" aria-modal="true" class="w-full max-w-2xl rounded-2xl bg-white shadow-xl" @click.stop>
          <!-- header -->
          <div class="flex items-center justify-between px-5 py-4 border-b">
            <h3 class="text-lg font-semibold">Add Head of Department</h3>
            <button class="p-2 rounded-md hover:bg-gray-100" @click="closeAdd" aria-label="Close">
              <X class="w-5 h-5" />
            </button>
          </div>

          <!-- body -->
          <div class="px-6 py-5 max-h-[70vh] overflow-y-auto">
            <div class="flex flex-col items-center gap-4">
              <!-- Photo -->
              <div class="flex flex-col items-center">
                <label class="relative w-32 h-40 border-2 border-gray-300 rounded-sm overflow-hidden bg-gray-50 cursor-pointer hover:border-blue-400 hover:bg-gray-100 transition-colors">
                  <input type="file" accept="image/*" class="hidden" @change="onPhotoChange" />
                  <div v-if="!newHOD.photo_url" class="absolute inset-0 flex flex-col items-center justify-center text-gray-500">
                    <Plus class="w-8 mb-2" />
                    <span class="text-xs text-center">Upload photo</span>
                  </div>
                  <img v-else :src="newHOD.photo_url" alt="Preview" class="w-full h-full object-cover" />
                </label>
              </div>

              <!-- Form -->
              <div class="flex flex-col gap-6 w-full">
                <!-- Personal Information -->
                <section>
                  <div class="flex items-center font-semibold mb-3">
                    <Info class="w-4 text-gray-500 mr-1" />
                    <h2>Personal Information</h2>
                  </div>

                  <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label class="block text-sm text-gray-600 mb-1">Name Latin <span class="text-red-500">*</span></label>
                      <input v-model.trim="newHOD.latin_name" type="text" class="w-full rounded-lg border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500" placeholder="Enter name in Latin" required />
                    </div>

                    <div>
                      <label class="block text-sm text-gray-600 mb-1">Name Khmer <span class="text-red-500">*</span></label>
                      <input v-model.trim="newHOD.khmer_name" type="text" class="w-full rounded-lg border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500" placeholder="Enter name in Khmer" required />
                    </div>

                    <div>
                      <label class="block text-sm text-gray-600 mb-1">Gender <span class="text-red-500">*</span></label>
                      <div class="relative">
                        <select v-model="newHOD.gender" class="w-full rounded-lg border px-3 py-2 pr-10 outline-none focus:ring-2 focus:ring-blue-500 appearance-none" required>
                          <option value="" disabled>Select Gender</option>
                          <option value="Male">Male</option>
                          <option value="Female">Female</option>
                        </select>
                        <ChevronDown class="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
                      </div>
                    </div>

                    <div>
                      <label class="block text-sm text-gray-600 mb-1">Date of Birth <span class="text-red-500">*</span></label>
                      <input v-model="newHOD.date_of_birth" type="date" class="w-full rounded-lg border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500" required />
                    </div>

                    <div>
                      <label class="block text-sm text-gray-600 mb-1">Email</label>
                      <input v-model.trim="newHOD.email" type="email" class="w-full rounded-lg border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500" placeholder="Enter email address" />
                    </div>

                    <div>
                      <label class="block text-sm text-gray-600 mb-1">Phone Number</label>
                      <input v-model.trim="newHOD.phone" type="tel" class="w-full rounded-lg border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500" placeholder="Enter phone number" />
                    </div>
                  </div>
                </section>

                <!-- Professional Information -->
                <section>
                  <div class="flex items-center font-semibold mb-3">
                    <Info class="w-4 text-gray-500 mr-1" />
                    <h2>Professional Information</h2>
                  </div>

                  <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label class="block text-sm text-gray-600 mb-1">Department <span class="text-red-500">*</span></label>

                      <!-- exactly one of these will show -->
                      <div v-if="isDeptLoading" class="text-sm text-gray-500 py-2">
                        Loading departments…
                      </div>

                      <div v-else-if="deptErrorString" class="text-sm text-red-600 py-2">
                        {{ deptErrorString }}
                        <button class="ml-2 underline" @click="reloadDepts">Retry</button>
                      </div>

                      <div v-else-if="deptOptions.length === 0" class="text-sm text-gray-500 py-2">
                        No departments found. <button class="underline" @click="reloadDepts">Reload</button>
                      </div>

                      <div v-else class="relative">
                        <select
                          v-model="selectedDepartmentId"
                          class="w-full rounded-lg border px-3 py-2 pr-10 outline-none focus:ring-2 focus:ring-blue-500 appearance-none"
                          required
                        >
                          <option value="" disabled>Select Department</option>
                          <option v-for="d in deptOptions" :key="d.value" :value="String(d.value)">
                            {{ d.label }}
                          </option>
                        </select>
                        <ChevronDown class="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
                      </div>
                    </div>
                  </div>
                </section>
              </div>
            </div>
          </div>

          <!-- footer -->
          <div class="px-6 py-4 border-t flex justify-end gap-2">
            <button class="px-4 py-2 rounded-lg bg-gray-100 text-gray-700 hover:bg-gray-200" @click="closeAdd">Cancel</button>
            <button class="px-4 py-2 rounded-lg bg-[#235AA6] text-white hover:bg-[#1e4a94]" @click="saveHOD">Save HOD</button>
          </div>
        </div>
      </div>
    </div>
  </transition>
</template>

<script>
import { ChevronDown, Info, Plus, X } from "lucide-vue-next";
import { reactive, onMounted, onBeforeUnmount, computed } from "vue";
import { useFilteredByDepartment } from "@/stores/global/FilterByDepartment.js";

export default {
  name: "AddHODModal",
  components: { ChevronDown, Info, Plus, X },
  props: {
    showAdd: { type: Boolean, required: true },
  },
  emits: ["close", "save"],
  setup(props, { emit }) {
    // Composable
    const dept = useFilteredByDepartment({ immediate: true });

    // --- Safe proxies ---
    const isDeptLoading = computed(() => {
      const l = dept.loading;
      return typeof l === "object" && l !== null && "value" in l ? !!l.value : !!l;
    });

    const deptErrorString = computed(() => {
      const e = (typeof dept.error === "object" && dept.error && "value" in dept.error) ? dept.error.value : dept.error;
      if (!e) return "";
      if (typeof e === "string") return e;
      if (e && typeof e.message === "string") return e.message;
      try { return JSON.stringify(e); } catch { return String(e); }
    });

    const deptOptions = computed(() => {
      const opts = (typeof dept.departmentOptions === "object" && dept.departmentOptions && "value" in dept.departmentOptions)
        ? dept.departmentOptions.value
        : dept.departmentOptions;
      return Array.isArray(opts) ? opts : [];
    });

    const selectedDepartmentId = computed({
      get() {
        const v = (typeof dept.selectedDepartmentId === "object" && dept.selectedDepartmentId && "value" in dept.selectedDepartmentId)
          ? dept.selectedDepartmentId.value
          : dept.selectedDepartmentId;
        return v ?? "";
      },
      set(id) {
        dept.setDepartment(id);
      },
    });

    async function reloadDepts() {
      try {
        await dept.load();
      } catch (err) {
        /* swallow; will surface via deptErrorString */
      }
    }

    // Ensure load completes once
    onMounted(async () => {
      await reloadDepts();
      window.addEventListener("keydown", onEsc);
    });
    onBeforeUnmount(() => window.removeEventListener("keydown", onEsc));

    // Form
    const newHOD = reactive({
      photo_url: "",
      file: null,
      latin_name: "",
      khmer_name: "",
      gender: "",
      date_of_birth: "",
      phone: "",
      email: "",
      status: "Active",
      active: true,
    });

    function resetForm() {
      Object.assign(newHOD, {
        photo_url: "",
        file: null,
        latin_name: "",
        khmer_name: "",
        gender: "",
        date_of_birth: "",
        phone: "",
        email: "",
        status: "Active",
        active: true,
      });
      dept.setDepartment("");
    }

    function closeAdd() {
      emit("close");
      resetForm();
    }

    function saveHOD() {
      if (!newHOD.latin_name.trim()) return alert("Please enter the Latin name");
      if (!newHOD.khmer_name.trim()) return alert("Please enter the Khmer name");
      if (!newHOD.gender) return alert("Please select gender");
      if (!newHOD.date_of_birth) return alert("Please enter date of birth");
      if (!String(selectedDepartmentId.value)) return alert("Please select department");

      const fallbackEmail =
        newHOD.latin_name.toLowerCase().replace(/\s+/g, ".").replace(/[^a-z.]/g, "") + "@rtc.edu.kh";

      const hodData = {
        khmer_name: newHOD.khmer_name,
        latin_name: newHOD.latin_name,
        full_name: newHOD.khmer_name,
        first_name: newHOD.latin_name.split(" ").slice(1).join(" "),
        last_name: newHOD.latin_name.split(" ")[0],
        gender: newHOD.gender,
        date_of_birth: newHOD.date_of_birth,
        phone: newHOD.phone,
        email: newHOD.email || fallbackEmail,
        department_id: String(selectedDepartmentId.value),
        status: newHOD.status,
        active: newHOD.active,
        file: newHOD.file || undefined,     // File
        photo_url: newHOD.file ? undefined : newHOD.photo_url || undefined,
      };

      emit("save", hodData);
      closeAdd();
    }

    function onPhotoChange(e) {
      const file = e.target.files?.[0];
      if (!file) return;
      newHOD.file = file;
      const reader = new FileReader();
      reader.onload = () => (newHOD.photo_url = reader.result);
      reader.readAsDataURL(file);
    }

    function onEsc(e) {
      if (e.key === "Escape") closeAdd();
    }

    return {
      // dept proxies
      isDeptLoading,
      deptErrorString,
      deptOptions,
      selectedDepartmentId,
      reloadDepts,

      // form + methods
      newHOD,
      closeAdd,
      saveHOD,
      onPhotoChange,
    };
  },
};
</script>

<style scoped>
.fade-enter-active, .fade-leave-active { transition: opacity 0.3s ease; }
.fade-enter-from, .fade-leave-to { opacity: 0; }

/* Custom select caret */
select {
  background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e");
  background-position: right 0.5rem center;
  background-repeat: no-repeat;
  background-size: 1.5em 1.5em;
  padding-right: 2.5rem;
}
</style>
