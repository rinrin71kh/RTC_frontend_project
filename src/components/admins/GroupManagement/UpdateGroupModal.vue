<template>
	<div
		v-if="isOpen"
		class="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
		@click.self="closeModal"
	>
		<div
			class="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden"
		>
			<!-- Modal Header -->
			<div class="flex items-center justify-between p-6 border-b border-gray-200">
				<h2 class="text-xl font-semibold text-gray-900">
					Update Group
				</h2>
				<button
					@click="closeModal"
					class="text-gray-400 hover:text-gray-600 transition-colors"
				>
					<X class="w-6 h-6" />
				</button>
			</div>

			<!-- Modal Body -->
			<div class="p-6 overflow-y-auto max-h-[calc(90vh-140px)]">
				<div class="space-y-6">
					<!-- Group Basic Info -->
					<div class="grid grid-cols-1 md:grid-cols-2 gap-4">
						<div>
							<label class="block text-sm font-medium text-gray-700 mb-2">
								Group Name <span class="text-red-500">*</span>
							</label>
							<input
								v-model="groupForm.name"
								type="text"
								placeholder="Enter group name"
								class="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
								:class="{ 'border-red-500': errors.name }"
							/>
							<p v-if="errors.name" class="text-red-500 text-xs mt-1">
								{{ errors.name }}
							</p>
						</div>

						<div>
							<label class="block text-sm font-medium text-gray-700 mb-2">
								Group Program <span class="text-red-500">*</span>
							</label>
							<div class="relative">
								<select
									v-model="groupForm.program"
									class="w-full border border-gray-300 rounded-lg px-3 py-2 pr-10 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 appearance-none"
									:class="{ 'border-red-500': errors.program }"
									:disabled="programsLoading || !groupForm.department"
								>
									<option value="">{{ programsLoading ? 'Loading programs...' : 'Select Program' }}</option>
									<option 
										v-for="program in filteredPrograms" 
										:key="program.id" 
										:value="program.program_name"
									>
										{{ program.program_name }}
									</option>
								</select>
								<ChevronDown class="w-5 h-5 text-gray-400 absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none" />
							</div>
							<p v-if="errors.program" class="text-red-500 text-xs mt-1">
								{{ errors.program }}
							</p>
							<p v-if="!groupForm.department" class="text-gray-500 text-xs mt-1">
								Please select a department first
							</p>
						</div>
					</div>

					<div class="grid grid-cols-1 md:grid-cols-2 gap-4">
						<div>
							<label class="block text-sm font-medium text-gray-700 mb-2">
								Group Department <span class="text-red-500">*</span>
							</label>
							<div class="relative">
								<select
									v-model="groupForm.department"
									class="w-full border border-gray-300 rounded-lg px-3 py-2 pr-10 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 appearance-none"
									:class="{ 'border-red-500': errors.department }"
									:disabled="departmentsLoading"
								>
									<option value="">{{ departmentsLoading ? 'Loading departments...' : 'Select Department' }}</option>
									<option 
										v-for="department in departmentOptions" 
										:key="department.id" 
										:value="department.name"
									>
										{{ department.name }}
									</option>
								</select>
								<ChevronDown class="w-5 h-5 text-gray-400 absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none" />
							</div>
							<p v-if="errors.department" class="text-red-500 text-xs mt-1">
								{{ errors.department }}
							</p>
						</div>

						<div>
							<label class="block text-sm font-medium text-gray-700 mb-2">
								Group Section <span class="text-red-500">*</span>
							</label>
							<div class="relative">
								<select
									v-model="groupForm.section"
									class="w-full border border-gray-300 rounded-lg px-3 py-2 pr-10 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 appearance-none"
									:class="{ 'border-red-500': errors.section }"
									:disabled="sectionsLoading || !groupForm.department"
								>
									<option value="">{{ sectionsLoading ? 'Loading sections...' : 'Select Section' }}</option>
									<option 
										v-for="section in filteredSections" 
										:key="section.id" 
										:value="section.name"
									>
										{{ section.name }}
									</option>
								</select>
								<ChevronDown class="w-5 h-5 text-gray-400 absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none" />
							</div>
							<p v-if="errors.section" class="text-red-500 text-xs mt-1">
								{{ errors.section }}
							</p>
							<p v-if="!groupForm.department" class="text-gray-500 text-xs mt-1">
								Please select a department first
							</p>
						</div>
					</div>

					<div>
						<label class="block text-sm font-medium text-gray-700 mb-2">
							Group Semester <span class="text-red-500">*</span>
						</label>
						<div class="relative">
							<select
								v-model="groupForm.semester"
								class="w-full border border-gray-300 rounded-lg px-3 py-2 pr-10 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 appearance-none"
								:class="{ 'border-red-500': errors.semester }"
							>
								<option value="">Select Semester</option>
								<option value="1">Semester 1</option>
								<option value="2">Semester 2</option>
								<option value="3">Semester 3</option>
								<option value="4">Semester 4</option>
								<option value="5">Semester 5</option>
								<option value="6">Semester 6</option>
								<option value="7">Semester 7</option>
								<option value="8">Semester 8</option>
							</select>
							<ChevronDown class="w-5 h-5 text-gray-400 absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none" />
						</div>
						<p v-if="errors.semester" class="text-red-500 text-xs mt-1">
							{{ errors.semester }}
						</p>
					</div>

					<!-- Description -->
					<div>
						<label class="block text-sm font-medium text-gray-700 mb-2">
							Group Description
						</label>
						<textarea
							v-model="groupForm.description"
							rows="3"
							placeholder="Enter group description (optional)"
							class="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
						></textarea>
					</div>
				</div>
			</div>

			<!-- Modal Footer -->
			<div class="flex items-center justify-end gap-3 p-6 border-t border-gray-200 bg-gray-50">
				<button
					@click="closeModal"
					class="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
				>
					Cancel
				</button>
				<button
					@click="updateGroup"
					:disabled="!isFormValid || departmentsLoading || programsLoading || sectionsLoading"
					class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
				>
					<span v-if="departmentsLoading || programsLoading || sectionsLoading">
						Loading...
					</span>
					<span v-else>
						Update Group
					</span>
				</button>
			</div>
		</div>
	</div>
</template>

<script setup>
import { ref, computed, watch } from "vue";
import { X, ChevronDown } from "lucide-vue-next";
import { useFilteredByDepartment, useProgramsFilteredByDepartment, useSectionsFilteredByDepartment } from "@/stores/global/FilterByDepartment.js";

const props = defineProps({
	isOpen: {
		type: Boolean,
		default: false,
	},
	group: {
		type: Object,
		default: () => ({}),
	},
});

const emit = defineEmits(["close", "update-group"]);

// Use FilterByDepartment composables
// Get departments for the dropdown
const { 
  departments, 
  departmentOptions,
  loading: departmentsLoading 
} = useFilteredByDepartment({ immediate: true });

// Get programs filtered by department
const { 
  selectedDepartmentId: selectedDepartmentIdForPrograms,
  filtered: programsFiltered, 
  rawList: allPrograms,
  loading: programsLoading,
  setDepartment: setProgramsDepartment
} = useProgramsFilteredByDepartment({ immediate: true });

// Get sections filtered by department  
const { 
  selectedDepartmentId: selectedDepartmentIdForSections,
  filtered: sectionsFiltered, 
  rawList: allSections,
  loading: sectionsLoading,
  setDepartment: setSectionsDepartment
} = useSectionsFilteredByDepartment({ immediate: true });

const groupForm = ref({
	name: "",
	program: "",
	department: "",
	section: "",
	semester: "",
	description: "",
});

const errors = ref({});

// Computed properties for filtered options
const filteredPrograms = computed(() => {
  if (!groupForm.value.department) return allPrograms.value;
  return programsFiltered.value;
});

const filteredSections = computed(() => {
  if (!groupForm.value.department) return allSections.value;
  return sectionsFiltered.value;
});

const isFormValid = computed(() => {
  return (
    groupForm.value.name &&
    groupForm.value.program &&
    groupForm.value.department &&
    groupForm.value.section &&
    groupForm.value.semester
  );
});const closeModal = () => {
	emit("close");
	resetForm();
};

// Watch for department changes to reset dependent fields and update filters
watch(() => groupForm.value.department, (newDept, oldDept) => {
  if (newDept !== oldDept) {
    groupForm.value.program = "";
    groupForm.value.section = "";
    
    // Update the filters based on selected department
    const selectedDept = departments.value.find(d => d.department_name === newDept);
    if (selectedDept) {
      setProgramsDepartment(selectedDept.id);
      setSectionsDepartment(selectedDept.id);
    } else {
      setProgramsDepartment(''); // Reset to show all
      setSectionsDepartment(''); // Reset to show all
    }
  }
});

// Helper functions
const getDepartmentName = (departmentId) => {
  const dept = departments.value.find(d => d.id === departmentId);
  return dept ? dept.department_name : null;
};

const getSectionName = (sectionId) => {
  const section = allSections.value.find(s => s.id === sectionId);
  return section ? section.name : null;
};

const getProgramName = (programId) => {
  const program = allPrograms.value.find(p => p.id === programId);
  return program ? program.program_name : null;
};

const resetForm = () => {
	if (props.group) {
		// Initialize form with existing group data, resolving IDs to names
		groupForm.value = {
			name: props.group.name || "",
			program: props.group.program || props.group.program_name || getProgramName(props.group.program_id) || "",
			department: props.group.department || props.group.department_name || getDepartmentName(props.group.department_id) || "",
			section: props.group.section || props.group.section_name || getSectionName(props.group.section_id || props.group.sub_department_id) || "",
			semester: props.group.semester || "",
			description: props.group.description || "",
		};

		// Set up filters for existing department
		const selectedDept = departments.value.find(d => 
			d.department_name === groupForm.value.department || d.id === props.group.department_id
		);
		if (selectedDept) {
			setProgramsDepartment(selectedDept.id);
			setSectionsDepartment(selectedDept.id);
		}
	} else {
		groupForm.value = {
			name: "",
			program: "",
			department: "",
			section: "",
			semester: "",
			description: "",
		};
	}
	errors.value = {};
};

const validateForm = () => {
	errors.value = {};
	if (!groupForm.value.name) errors.value.name = "Group name is required";
	if (!groupForm.value.program) errors.value.program = "Program is required";
	if (!groupForm.value.department) errors.value.department = "Department is required";
	if (!groupForm.value.section) errors.value.section = "Section is required";
	if (!groupForm.value.semester) errors.value.semester = "Semester is required";
	return Object.keys(errors.value).length === 0;
};

const updateGroup = () => {
	if (!validateForm()) return;

	// Get the selected department, program, and section IDs
	const selectedDepartment = departments.value.find(d => d.department_name === groupForm.value.department);
	const selectedSection = allSections.value.find(s => s.name === groupForm.value.section);
	const selectedProgram = allPrograms.value.find(p => p.program_name === groupForm.value.program);

	const updatedGroup = {
		...groupForm.value,
		// Add IDs for backend compatibility
		department_id: selectedDepartment?.id,
		section_id: selectedSection?.id,
		program_id: selectedProgram?.id,
		// Keep original group ID if it exists
		id: props.group?.id,
	};

	console.log('Updating group with data:', updatedGroup);
	console.log('Selected department:', selectedDepartment);
	console.log('Selected program:', selectedProgram);
	console.log('Selected section:', selectedSection);

	emit("update-group", updatedGroup);
	closeModal();
};

// Watch for modal open/close and group prop changes
watch(
	() => [props.isOpen, props.group],
	([isOpen]) => {
		if (isOpen) {
			resetForm();
		}
	},
	{ immediate: true, deep: true }
);
</script>
