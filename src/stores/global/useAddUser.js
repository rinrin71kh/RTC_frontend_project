// import { reactive, readonly, computed } from 'vue'

// const baseDefaults = {
//   photo_url: '',
//   file: null,
//   khmer_name: '',
//   latin_name: '',
//   gender: '',
//   date_of_birth: '',
//   phone: '',
//   email: '',
//   active: true,
// }

// function getCurrentAcademicYear() {
//   const now = new Date()
//   const y = now.getFullYear()
//   const start = now.getMonth() >= 7 ? y : y - 1 // Aug–Jul
//   return `${start}-${start + 1}`
// }

// function defaultsFor(type) {
//   if (type === 'student') {
//     return {
//       ...baseDefaults,
//       academic_year: getCurrentAcademicYear(),
//       program: 'Bachelor', // Changed from promotion
//       department: '',
//       section: '',
//       degree: 'Bachelor',
//       branch: 'Battambang',
//       origin: 'Local',
//       grade: 'A',
//       is_radie: false,
//     }
//   }
//   if (type === 'teacher') {
//     return { ...baseDefaults, department: '', position: '' }
//   }
//   return { ...baseDefaults, department: '', tenure_start: '' }
// }

// function deriveNames(latin_name) {
//   const parts = (latin_name || '').trim().split(/\s+/)
//   const last_name = parts[0] || ''
//   const first_name = parts.slice(1).join(' ')
//   return { first_name, last_name }
// }

// export function useAddUser(type, options = {}) {
//   const state = reactive(defaultsFor(type))

//   const nameParts = computed(() => deriveNames(state.latin_name))

//   function setPhotoFile(file) {
//     state.file = file
//     const reader = new FileReader()
//     reader.onload = () => (state.photo_url = String(reader.result || ''))
//     reader.readAsDataURL(file)
//   }

//   function validate() {
//     const errors = []
//     if (!String(state.latin_name || '').trim()) errors.push('Latin name is required')
//     if (!String(state.khmer_name || '').trim()) errors.push('Khmer name is required')
//     if (!state.gender) errors.push('Gender is required')
//     if (!state.date_of_birth) errors.push('Date of birth is required')
//     if (type === 'student' && !state.academic_year) errors.push('Academic year is required')
//     if (type === 'student' && !state.program) errors.push('Program is required')
//     if (type === 'student' && !state.department) errors.push('Department is required')
//     if (type === 'student' && !state.section) errors.push('Section is required')
//     return errors
//   }

//   function buildPayload() {
//     const { first_name, last_name } = nameParts.value
//     const base = {
//       khmer_name: state.khmer_name,
//       latin_name: state.latin_name,
//       full_name:
//         type === 'student' && options.studentFullNameFromKhmer !== false
//           ? state.khmer_name
//           : `${first_name} ${last_name}`.trim(),
//       first_name,
//       last_name,
//       gender: state.gender,
//       date_of_birth: state.date_of_birth,
//       phone: state.phone,
//       email: state.email, // leave empty unless user types it
//       active: state.active,
//     }

//     if (type === 'student') {
//       return { ...base, academic_year: state.academic_year, program: state.program, department: state.department, section: state.section, degree: state.degree, branch: state.branch, origin: state.origin, grade: state.grade, is_radie: state.is_radie }
//     }
//     if (type === 'teacher') {
//       return { ...base, department: state.department, position: state.position }
//     }
//     return { ...base, department: state.department, tenure_start: state.tenure_start }
//   }

//   async function submit() {
//     const errors = validate()
//     if (errors.length) return { ok: false, errors }

//     const payload = buildPayload()
//     if (options.createFn) {
//       const res = await options.createFn(payload)
//       if (!res.success) return { ok: false, errors: [String(res.error || 'Create failed')] }
//       return { ok: true, data: res.data, payload }
//     }
//     return { ok: true, payload }
//   }

//   function reset() {
//     Object.assign(state, defaultsFor(type))
//   }

//   return {
//     type,
//     state: readonly(state),
//     setPhotoFile,
//     nameParts,
//     submit,
//     reset,
//   }
// }
