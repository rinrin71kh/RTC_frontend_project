<template>
  <div class="p-6">
    <!--program header section -->
    <div class="w-full flex flex-row justify-between">
      <div class="flex flex-row gap-x-2 w-[40%]">
         <div>
          <Building class="text-2xl mt-1 font-semibold"/>
         </div>
          <div class="text-2xl font-semibold"> 
            Department
          </div>
      </div>
      <!-- Left: Create Program button -->
      <button
        type="button"
         @click="openCreate = true"
        class="inline-flex items-center gap-2 rounded-xl bg-[#235AA6] px-4 py-2 text-white font-semibold shadow
              hover:bg-[#1f4f93] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#235AA6]"
      >
        <span class="text-xl leading-none"><Plus/></span>
        <span>Create Program</span>
        <span class="text-sm leading-none ml-1"><ChevronDown/></span>
      </button>
    </div>
    <!-- program listing -->
   <Accordion type="single" collapsible :default-value="defaultValue" class="w-full mt-2 space-y-2">
    <AccordionItem
      v-for="item in accordionItems"
      :key="item.value"
      :value="item.value"
    >
      <!-- one box = continuous border (top + sides + bottom) -->
      <div class="rounded-lg border border-black overflow-hidden bg-white">
        <AccordionTrigger
          class="group flex w-full items-center justify-between px-3 py-2 [&>svg]:hidden"
        >
          <div class="text-2xl font-semibold">{{ item.title }}</div>

          <div class="flex items-center gap-2">
            <!-- Delete (AlertDialog) -->
            <AlertDialog>
              <AlertDialogTrigger as-child>
                <span
                  role="button"
                  tabindex="0"
                  @click.stop
                  @keydown.stop.prevent
                  class="inline-flex h-8 w-8 items-center justify-center rounded bg-red-500 text-white hover:bg-red-600 cursor-pointer"
                >
                  <X class="h-4 w-4" />
                </span>
              </AlertDialogTrigger>

              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete Program</AlertDialogTitle>
                  <AlertDialogDescription>
                    Are you sure you want to delete this program? This action cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction @click="deleteProgram">Delete</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>

            <!-- Edit -->
            <span
              role="button"
              tabindex="0"
              @click.stop
              @keydown.stop.prevent
              class="inline-flex h-8 w-8 items-center justify-center rounded bg-blue-500 text-white hover:bg-blue-600 cursor-pointer"
            >
              <Pencil class="h-4 w-4" />
            </span>

            <ChevronDown class="h-5 w-5 transition-transform group-data-[state=open]:rotate-180" />
          </div>
        </AccordionTrigger>


        <AccordionContent class="p-0">
          <Table class="w-full">
            <TableHeader class="bg-gray-300">
              <TableRow>
                <TableHead>
                  <div class="flex items-center gap-2 ml-3">
                    <Checkbox v-model:checked="checked" />
                    <span>ID</span>
                  </div>
                </TableHead>
                <TableHead><div class="text-center">Department</div></TableHead>
                <TableHead><div class="text-right mr-8">Action</div></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow v-for="row in item.rows" :key="row.id">
                <TableCell>
                  <div class="flex items-center gap-2 ml-3">
                    <Checkbox v-model:checked="checked" />
                    <span>#{{ row.id }}</span>
                  </div>
                </TableCell>
                <TableCell><div class="text-center">{{ row.department }}</div></TableCell>
                <TableCell class="text-right">
                  <div class="flex gap-2 justify-end mr-5">
                    <button class="inline-flex h-8 w-8 items-center justify-center rounded bg-red-500 text-white hover:bg-red-600"><X class="h-4 w-4"/></button>
                    <button class="inline-flex h-8 w-8 items-center justify-center rounded bg-blue-500 text-white hover:bg-blue-600"><Pencil class="h-4 w-4"/></button>
                  </div>
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </AccordionContent>
      </div>
    </AccordionItem>
  </Accordion>

  </div>
<Dialog v-model:open="openCreate">
  <DialogContent
    class="max-w-none w-[80vw] sm:w-[80vw] sm:!max-w-[1500px] rounded-sm p-0"
  >
    <div class="flex flex-col h-[85vh] bg-gray-50 rounded-sm overflow-hidden">
      <div class="sticky top-0 z-10 bg-white border-b rounded-t-sm flex items-center justify-between px-6 py-4">
        <button @click="openCreate = false" class="p-1 rounded hover:bg-gray-100" aria-label="Close">
          <X class="w-5 h-5" />
        </button>
        <DialogHeader class="p-0">
          <DialogTitle>Department</DialogTitle>
        </DialogHeader>
        <div class="w-5"></div>
      </div>

      <div class="flex-1 overflow-y-auto px-6 py-4">
        <AddProgramModal inline />
      </div>
    </div>
  </DialogContent>
</Dialog>




</template>

<script setup>
import { Building, ChevronDown, Pencil, Plus ,X} from 'lucide-vue-next';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ref } from 'vue'
import { Checkbox } from "@/components/ui/checkbox"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import AddProgramModal from '@/components/admins/program/AddProgramModal.vue';

const defaultValue = "item-1"
const openCreate = ref(false)
const alertVisible = ref(false)
const alertTitle = ref("")


const accordionItems = [
  { value: "item-1", title: "Associate Degree"
  ,rows: [
      { id: "109933", department: "ABA" },
      { id: "109934", department: "ABA" },
    ],
  },
  { value: "item-2", title: "Engineer"
    , rows: [
      { id: "109933", department: "ABA" },
      { id: "109934", department: "ABA" },
    ],
   },
  { value: "item-3", title: "Master" 
    , rows: [
      { id: "109933", department: "ABA" },
      { id: "109934", department: "ABA" },
    ],
  },
]
function showAlert(title){
      alertTitle.value =title
      setTimeout(()=>{
        alertVisible.value = false
      }, 3000
    )
}
function deleteProgram() {
  console.log("Program deleted!") // Replace with API call later
  openAlert.value = false
}
// Program management logic will be implemented here
</script>