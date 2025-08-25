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
								>
									<option value="">Select Program</option>
									<option value="Bachelor">Bachelor</option>
									<option value="Associate">Associate</option>
									<option value="Master">Master</option>
								</select>
								<ChevronDown class="w-5 h-5 text-gray-400 absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none" />
							</div>
							<p v-if="errors.program" class="text-red-500 text-xs mt-1">
								{{ errors.program }}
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
								>
									<option value="">Select Department</option>
									<option value="ITC">ITC</option>
									<option value="Business">Business</option>
									<option value="ABA">ABA</option>
									<option value="Arts">Arts</option>
									<option value="Engineering">Engineering</option>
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
								>
									<option value="">Select Section</option>
									<option value="A">A</option>
									<option value="B">B</option>
									<option value="C">C</option>
									<option value="D">D</option>
								</select>
								<ChevronDown class="w-5 h-5 text-gray-400 absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none" />
							</div>
							<p v-if="errors.section" class="text-red-500 text-xs mt-1">
								{{ errors.section }}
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
								<option value="Semester 1">Semester 1</option>
								<option value="Semester 2">Semester 2</option>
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
					:disabled="!isFormValid"
					class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
				>
					Update Group
				</button>
			</div>
		</div>
	</div>
</template>

<script setup>
import { ref, computed, watch } from "vue";
import { X, ChevronDown } from "lucide-vue-next";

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

const groupForm = ref({
	name: "",
	program: "",
	department: "",
	section: "",
	semester: "",
	description: "",
});

const errors = ref({});

const isFormValid = computed(() => {
	return (
		groupForm.value.name &&
		groupForm.value.program &&
		groupForm.value.department &&
		groupForm.value.section &&
		groupForm.value.semester
	);
});

const closeModal = () => {
	emit("close");
	resetForm();
};

const resetForm = () => {
	if (props.group) {
		groupForm.value = {
			name: props.group.name || "",
			program: props.group.program || "",
			department: props.group.department || "",
			section: props.group.section || "",
			semester: props.group.semester || "",
			description: props.group.description || "",
		};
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
	emit("update-group", { ...groupForm.value });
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
