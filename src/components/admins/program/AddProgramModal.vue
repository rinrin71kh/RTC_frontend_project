<template>


 <!-- Top inputs -->
<div class="grid grid-cols-1 md:grid-cols-2 gap-6 items-start ">
  <div class="flex flex-col gap-y-2 w-full min-w-0">
    <div class="text-[12px] pr-2">Department Code</div>
    <Input
      v-model="code"
      placeholder="Input Department Code"
      class="transition-all border-black w-full placeholder:text-xs bg-white focus:border-black focus:ring-2 focus:ring-black"
      :class="code ? 'border-black ring-1 ring-black' : ''"
    />
  </div>

  <div class="flex flex-col gap-y-2 w-full min-w-0">
    <div class="text-[12px] pr-2">Department Name</div>
    <Input
      v-model="name"
      placeholder="Input Department Name"
      class="transition-all border-black w-full placeholder:text-xs bg-white focus:border-black focus:ring-2 focus:ring-black"
      :class="name ? 'border-black ring-1 ring-black' : ''"
    />
  </div>
</div>


  <!-- Add department -->
  <div class="mt-3">
    <button
      type="button"
      @click="addDepartment"
      class="ml-5 inline-flex items-center gap-2 rounded-xl bg-[#235AA6] px-2 py-1 text-white font-semibold shadow hover:bg-[#1f4f93]"
    >
      <span class="text-xs leading-none"><Plus /></span>
      <span class="text-xs">Add Section</span>
    </button>
  </div>

  <!-- Department accordions -->
  <div class="mx-5 my-4 space-y-3">
    <div
      v-for="(d, di) in departments"
      :key="d.id"
      class="rounded-xl bg-white shadow border border-gray-200"
    >
      <!-- Department header -->
      <div class="flex items-center justify-between px-4 py-3">
        <div class="flex items-center gap-3">
          <template v-if="d.editing">
            <input
              v-model.trim="d.title"
              v-autofocus
              @keyup.enter="finishDeptEdit(d)"
              @blur="finishDeptEdit(d)"
              class="border rounded-lg px-3 py-1 text-sm outline-none focus:ring-2 focus:ring-black"
            />
            <button class="p-1 rounded hover:bg-gray-100" @click="finishDeptEdit(d)">
              <Check class="w-5 h-5" />
            </button>
          </template>
          <template v-else>
            <span class="font-semibold text-lg select-none">{{ d.title }}</span>
          </template>
        </div>

        <div class="flex items-center gap-2">
          <button class="p-2 rounded bg-red-500 text-white hover:bg-red-600" @click="removeDepartment(di)">
            <X class="w-5 h-5" />
          </button>
          <button class="p-2 rounded bg-blue-600 text-white hover:bg-blue-700" @click="editDeptTitle(d)">
            <Pencil class="w-5 h-5" />
          </button>
          <button
            class="p-2 rounded hover:bg-gray-100 transition"
            @click="d.expanded = !d.expanded"
            :aria-expanded="d.expanded ? 'true' : 'false'"
          >
            <ChevronRight class="w-5 h-5 transition-transform" :class="d.expanded ? 'rotate-90' : ''" />
          </button>
        </div>
      </div>

      <!-- Department body -->
      <div v-show="d.expanded" class="px-5 pb-5 pt-0 space-y-3">
        <div class="flex justify-between items-center">
          <div class="text-sm text-gray-600">Sub-Departments</div>
          <button
            class="inline-flex items-center gap-1 rounded-lg bg-gray-800 text-white text-xs px-2 py-1 hover:bg-black mr-5"
            @click="addSubDepartment(d)"
          >
            <Plus class="w-4 h-4" />
          </button>
        </div>

        <!-- Sub-Department accordions -->
        <div class="space-y-2">
          <div
            v-for="(s, si) in d.subDeps"
            :key="s.id"
            class="rounded-lg border border-gray-200"
          >
            <!-- Sub header -->
            <div class="flex items-center justify-between px-3 py-2 bg-gray-50">
              <div class="flex items-center gap-2">
                <template v-if="s.editing">
                  <input
                    v-model.trim="s.title"
                    v-autofocus
                    @keyup.enter="finishSubEdit(s)"
                    @blur="finishSubEdit(s)"
                    class="border rounded px-2 py-0.5 text-sm outline-none focus:ring-2 focus:ring-black"
                  />
                  <button class="p-1 rounded hover:bg-gray-100" @click="finishSubEdit(s)">
                    <Check class="w-4 h-4" />
                  </button>
                </template>
                <template v-else>
                  <span class="font-medium select-none">{{ s.title }}</span>
                </template>
              </div>

              <div class="flex items-center gap-2">
                <button class="p-1.5 rounded bg-red-500 text-white hover:bg-red-600" @click="removeSubDepartment(d, si)">
                  <X class="w-4 h-4" />
                </button>
                <button class="p-1.5 rounded bg-blue-600 text-white hover:bg-blue-700" @click="editSubTitle(s)">
                  <Pencil class="w-4 h-4" />
                </button>
                <button
                  class="p-1.5 rounded hover:bg-gray-100"
                  @click="s.expanded = !s.expanded"
                  :aria-expanded="s.expanded ? 'true' : 'false'"
                >
                  <ChevronRight class="w-4 h-4 transition-transform" :class="s.expanded ? 'rotate-90' : ''" />
                </button>
              </div>
            </div>

            <!-- Sub body -->
            <div v-show="s.expanded" class="px-3 py-3 space-y-6">
              <!-- Semester 1 -->
              <div>
                <div class="flex justify-between items-center mb-2">
                  <div class="text-xs text-gray-700 font-medium">Semester 1</div>
                  <button
                    class="inline-flex items-center gap-1 rounded bg-gray-800 text-white text-xs px-2 py-1 hover:bg-black"
                    @click="addSubject(s, 1)"
                  >
                    + Add Subject
                  </button>
                </div>
                <SubjectTable :rows="s.sem1" />
              </div>

              <!-- Semester 2 -->
              <div>
                <div class="flex justify-between items-center mb-2">
                  <div class="text-xs text-gray-700 font-medium">Semester 2</div>
                  <button
                    class="inline-flex items-center gap-1 rounded bg-gray-800 text-white text-xs px-2 py-1 hover:bg-black"
                    @click="addSubject(s, 2)"
                  >
                    + Add Subject
                  </button>
                </div>
                <SubjectTable :rows="s.sem2" />
              </div>
            </div>
          </div> <!-- end sub dep -->
        </div>
      </div>
    </div>
  </div>

  <!-- Submit -->
  <div class="mx-5">
    <button
      type="button"
      class="inline-flex items-center rounded-xl bg-[#235AA6] px-4 py-2 text-white font-semibold shadow hover:bg-[#1f4f93]"
    >
      Create Department
    </button>
  </div>
</template>

<script setup>
import { ref, h, defineComponent } from "vue";
import { Input } from "@/components/ui/input";
import { Plus, X, Pencil, ChevronRight, Check } from "lucide-vue-next";

/* autofocus */
const vAutofocus = { mounted: el => requestAnimationFrame(() => el?.focus?.()) };

/* SubjectTable without inline template (works in runtime-only builds) */
const SubjectTable = defineComponent({
  name: "SubjectTable",
  props: { rows: { type: Array, required: true } },
  setup(props) {
    return () =>
      h("div", { class: "overflow-x-auto border rounded-lg" }, [
        h(
          "table",
          { class: "min-w-full text-sm" },
          [
            h("thead", null, [
              h("tr", { class: "text-left bg-gray-100" }, [
                h("th", { class: "px-3 py-2 font-semibold w-28" }, "ID"),
                h("th", { class: "px-3 py-2 font-semibold" }, "Subject"),
                h("th", { class: "px-3 py-2 font-semibold w-24" }, "Credit"),
                h("th", { class: "px-3 py-2 font-semibold w-24" }, "Hour"),
              ]),
            ]),
            h(
              "tbody",
              null,
              [
                ...(props.rows.length
                  ? props.rows.map((r, i) =>
                      h("tr", { class: "border-t", key: i }, [
                        h("td", { class: "px-3 py-2" }, [
                          h("input", {
                            class: "w-full border rounded px-2 py-1 text-sm outline-none focus:ring-2 focus:ring-black",
                            value: r.id,
                            onInput: e => (r.id = e.target.value),
                          }),
                        ]),
                        h("td", { class: "px-3 py-2" }, [
                          h("input", {
                            class: "w-full border rounded px-2 py-1 text-sm outline-none focus:ring-2 focus:ring-black",
                            value: r.name,
                            placeholder: "Subject name",
                            onInput: e => (r.name = e.target.value),
                          }),
                        ]),
                        h("td", { class: "px-3 py-2" }, [
                          h("input", {
                            type: "number",
                            min: 0,
                            class: "w-full border rounded px-2 py-1 text-sm outline-none focus:ring-2 focus:ring-black",
                            value: r.credit ?? "",
                            onInput: e => (r.credit = e.target.value === "" ? null : +e.target.value),
                          }),
                        ]),
                        h("td", { class: "px-3 py-2" }, [
                          h("input", {
                            type: "number",
                            min: 0,
                            class: "w-full border rounded px-2 py-1 text-sm outline-none focus:ring-2 focus:ring-black",
                            value: r.hour ?? "",
                            onInput: e => (r.hour = e.target.value === "" ? null : +e.target.value),
                          }),
                        ]),
                      ])
                    )
                  : [
                      h("tr", { key: "empty" }, [
                        h(
                          "td",
                          {
                            class: "px-3 py-3 text-center text-gray-500 italic",
                            colspan: 4,
                          },
                          "No subjects"
                        ),
                      ]),
                    ]),
              ]
            ),
          ]
        ),
      ]);
  },
});

/* ===== State ===== */
const code = ref("");
const name = ref("");
const departments = ref([]);

/* ===== Factories ===== */
const newRow = () => ({
  id: Math.floor(100000 + Math.random() * 900000), // editable starter ID
  name: "",
  credit: null,
  hour: null,
});

const newSubDepartment = () => ({
  id: uid(),
  title: "sub_department",
  expanded: true,
  editing: true,
  sem1: [],
  sem2: [],
});

/* ===== Department actions ===== */
function addDepartment() {
  departments.value.push({
    id: uid(),
    title: "department_name",
    expanded: true,
    editing: true,
    subDeps: [newSubDepartment()], // start with one so Add Subject is visible immediately
  });
}
function removeDepartment(index) { departments.value.splice(index, 1); }
function editDeptTitle(d) { d.editing = true; d.expanded = true; }
function finishDeptEdit(d) { d.title = d.title?.trim() || "Untitled Department"; d.editing = false; }

/* ===== Sub-Department actions ===== */
function addSubDepartment(dept) { dept.subDeps.push(newSubDepartment()); }
function removeSubDepartment(dept, index) { dept.subDeps.splice(index, 1); }
function editSubTitle(s) { s.editing = true; s.expanded = true; }
function finishSubEdit(s) { s.title = s.title?.trim() || "Untitled Sub-Department"; s.editing = false; }

/* ===== Subject rows (per semester) ===== */
function addSubject(subDep, semester) {
  (semester === 1 ? subDep.sem1 : subDep.sem2).push(newRow());
}

/* util id */
function uid() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}
</script>
