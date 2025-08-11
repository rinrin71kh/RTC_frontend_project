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
        class="inline-flex items-center gap-2 rounded-xl bg-[#235AA6] px-4 py-2 text-white font-semibold shadow
              hover:bg-[#1f4f93] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#235AA6]"
      >
        <span class="text-xl leading-none"><Plus/></span>
        <span>Create Program</span>
        <span class="text-sm leading-none ml-1"><ChevronDown/></span>
      </button>
    </div>
    <!-- program listing -->
      <Accordion type="single" class="w-full mt-2" collapsible :default-value="defaultValue">
        <AccordionItem v-for="item in accordionItems" :key="item.value" :value="item.value" class="my-2">
          <AccordionTrigger class=" [&>svg]:hidden group border border-black">
            <div class="flex flex-row justify-between p-1">
              <div class="text-2xl font-semibold">{{ item.title }}</div>
            </div>
            <div class="flex flex-row gap-x-2 mt-2 mr-1">
              <button class="inline-flex h-8 w-8 items-center justify-center rounded bg-red-500 text-white hover:bg-red-600"> <X class="h-4 w-4" /></button>
              <button class="inline-flex h-8 w-8 items-center justify-center rounded bg-blue-500 text-white hover:bg-blue-600"> <Pencil class="h-4 w-4" /></button>
               <ChevronDown
                class="h-5 w-5 transition-transform group-data-[state=open]:rotate-180"
              />
            </div>
          </AccordionTrigger>
          <AccordionContent class="p-0">
            <!-- {{ item.content }} -->
              <Table class="w-full">
                <TableHeader>
                  <TableRow>
                    <TableHead>
                      <div class="flex items-center gap-2 ml-3">
                        <Checkbox v-model:checked="checked" />
                        <span>ID</span>
                      </div>
                    </TableHead>
                    <TableHead><div class="text-center">Department</div></TableHead>
                    <TableHead ><div class="text-right mr-8">Action</div></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow v-for="row in item.rows" :key = "row.id">
                    <TableCell>

                    <div class="flex items-center gap-2 ml-3">
                        <Checkbox v-model:checked="checked" />
                        <span> {{ row.id }}</span>
                      </div>
                    </TableCell>
                    <TableCell><div class="text-center">{{ row.department }}</div></TableCell>
                    <TableCell class="text-right">
                      <div class="flex flex-row gap-x-2 text-right justify-end mr-5">
                        <button class="inline-flex h-8 w-8 items-center justify-center rounded bg-red-500 text-white hover:bg-red-600"> <X class="h-4 w-4" /></button>
                        <button class="inline-flex h-8 w-8 items-center justify-center rounded bg-blue-500 text-white hover:bg-blue-600"> <Pencil class="h-4 w-4" /></button>
                      </div>
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
  </div>
</template>

<script setup>
import { Building, ChevronDown, Pencil, Plus ,X} from 'lucide-vue-next';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ref } from 'vue'
import { Checkbox } from "@/components/ui/checkbox"

const defaultValue = "item-1"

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
// Program management logic will be implemented here
</script>