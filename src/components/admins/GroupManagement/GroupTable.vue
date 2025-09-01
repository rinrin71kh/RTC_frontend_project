<template>
	<ListTable
		:data="groups"
		:columns="columns"
		:loading="loading"
		:show-selection="showSelection"
		:selected-ids="selectedIds"
		:show-actions="true"
		:show-view-action="true"
		:show-edit-action="true"
		:show-delete-action="true"
		empty-state-title="No groups found"
		empty-state-message="There are no groups to display."
		loading-message="Loading groups..."
		@view="$emit('view', $event)"
		@edit="$emit('edit', $event)"
		@delete="$emit('delete', $event)"
		@select="$emit('select', $event)"
		@selectAll="$emit('selectAll', $event)"
	>
		<!-- Students count slot -->
		<template #column-students="{ row }">
			<span class="font-semibold">{{ row.student_ids ? row.student_ids.length : 0 }}</span>
		</template>
		<!-- Created date slot -->
		<template #column-created_at="{ value }">
			<span>{{ formatDate(value) }}</span>
		</template>
	</ListTable>
</template>

<script setup>
import ListTable from '@/components/features/ListTable.vue';
import { computed } from 'vue';

const props = defineProps({
	groups: {
		type: Array,
		default: () => []
	},
	loading: {
		type: Boolean,
		default: false
	},
	showSelection: {
		type: Boolean,
		default: false
	},
	selectedIds: {
		type: Array,
		default: () => []
	}
});

const columns = [
	{ key: 'name', label: 'Group Name' },
	{ key: 'department', label: 'Department' },
	{ key: 'program', label: 'Program' },
	{ key: 'section', label: 'Section' },
	{ key: 'students', label: 'Students' },
	{ key: 'created_at', label: 'Created Date', type: 'date' },
];

function formatDate(dateString) {
	if (!dateString) return 'N/A';
	try {
		return new Date(dateString).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
	} catch (e) {
		return dateString;
	}
}
</script>
