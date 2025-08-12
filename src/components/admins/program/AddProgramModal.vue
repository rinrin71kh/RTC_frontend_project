<template>
    <h1 class="text-lg font-semibold ml-5">Department</h1>
    <div class="flex-row flex gap-x-20 items-center justify-center">
        <div class="flex-col flex gap-y-2 max-w-[500px] min-w-[300px]" >
            <div class="text-[12px] pr-2">Department Code</div>
            <Input
                v-model="code"
                placeholder="Input Department Code"
                class="transition-all border-black w-full hover:border-black  placeholder:text-xs bg-white focus:border-black focus:ring-2 focus:ring-black"
                :class="code ? 'border-black ring-1 ring-black' : ''"
                />

        </div>
        <div class="flex-col flex gap-y-2 max-w-[500px] min-w-[300px]">
             <div class="text-[12px] pr-2">Department Name</div>
            <Input
                v-model="text"
                placeholder="Input Department Name"
                class="transition-all border-black hover:border-black bg-white  placeholder:text-xs focus:border-black focus:ring-2 focus:ring-black"
                :class="code ? 'border-black ring-1 ring-black' : ''"
                />
        </div>
    </div>
    <div>
        <button 
        type="button"
        class="ml-5 inline-flex items-center gap-2 rounded-xl bg-[#235AA6] px-2 py-1 text-white font-semibold shadow
              hover:bg-[#1f4f93] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#235AA6]">
            <span class="text-xs leading-none"><Plus/></span>  
            <span class="text-xs">Add Section</span>
        </button>
    </div>
</template>
<script setup>
import { Input } from "@/components/ui/input"
import { Plus } from "lucide-vue-next";
</script>