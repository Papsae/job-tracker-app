<template>
  <form @submit.prevent="handleSubmit" class="space-y-4">
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div>
        <label class="text-sm font-medium">Company Name *</label>
        <input v-model="form.companyName" required class="input-field mt-1" />
      </div>
      <div>
        <label class="text-sm font-medium">Position *</label>
        <input v-model="form.position" required class="input-field mt-1" />
      </div>

      <div>
        <label class="text-sm font-medium">Career Type *</label>
        <select v-model="form.careerType" required class="input-field mt-1">
          <option value="Civil Engineer">Civil Engineer</option>
          <option value="Web Developer">Web Developer</option>
        </select>
      </div>
      <div>
        <label class="text-sm font-medium">Job Source *</label>
        <select v-model="form.jobSource" required class="input-field mt-1">
          <option v-for="s in jobSources" :key="s" :value="s">{{ s }}</option>
        </select>
      </div>

      <div>
        <label class="text-sm font-medium">Job Type *</label>
        <select v-model="form.jobType" required class="input-field mt-1">
          <option v-for="t in jobTypes" :key="t" :value="t">{{ t }}</option>
        </select>
      </div>
      <div>
        <label class="text-sm font-medium">Status</label>
        <select v-model="form.status" class="input-field mt-1">
          <option v-for="s in statuses" :key="s" :value="s">{{ s }}</option>
        </select>
      </div>

      <div>
        <label class="text-sm font-medium">Priority</label>
        <select v-model="form.priority" class="input-field mt-1">
          <option>High</option>
          <option>Medium</option>
          <option>Low</option>
        </select>
      </div>
      <div>
        <label class="text-sm font-medium">Salary</label>
        <input v-model="form.salary" class="input-field mt-1" placeholder="e.g. ₱40,000 - ₱55,000" />
      </div>

      <div>
        <label class="text-sm font-medium">Location</label>
        <input v-model="form.location" class="input-field mt-1" />
      </div>
      <div>
        <label class="text-sm font-medium">Portfolio Link</label>
        <input v-model="form.portfolioLink" class="input-field mt-1" placeholder="https://..." />
      </div>

      <div>
        <label class="text-sm font-medium">Date Applied</label>
        <input v-model="form.dateApplied" type="date" class="input-field mt-1" />
      </div>
      <div>
        <label class="text-sm font-medium">Application Deadline</label>
        <input v-model="form.applicationDeadline" type="date" class="input-field mt-1" />
      </div>

      <div>
        <label class="text-sm font-medium">Interview Date</label>
        <input v-model="form.interviewDate" type="datetime-local" class="input-field mt-1" />
      </div>
      <div>
        <label class="text-sm font-medium">Resume Version Used</label>
        <input v-model="form.resumeVersionUsed" class="input-field mt-1" />
      </div>

      <div>
        <label class="text-sm font-medium">Recruiter Name</label>
        <input v-model="form.recruiterName" class="input-field mt-1" />
      </div>
      <div>
        <label class="text-sm font-medium">Recruiter Email</label>
        <input v-model="form.recruiterEmail" type="email" class="input-field mt-1" />
      </div>

      <div class="md:col-span-2">
        <label class="text-sm font-medium">Recruiter Contact Number</label>
        <input v-model="form.recruiterContactNumber" class="input-field mt-1" />
      </div>

      <div class="md:col-span-2">
        <label class="text-sm font-medium">Job Description</label>
        <textarea v-model="form.jobDescription" rows="3" class="input-field mt-1"></textarea>
      </div>
      <div class="md:col-span-2">
        <label class="text-sm font-medium">Notes</label>
        <textarea v-model="form.notes" rows="3" class="input-field mt-1"></textarea>
      </div>

      <div class="flex items-center gap-2">
        <input v-model="form.coverLetterUsed" type="checkbox" id="coverLetterUsed" class="w-4 h-4 accent-primary" />
        <label for="coverLetterUsed" class="text-sm font-medium">Cover Letter Used</label>
      </div>
      <div class="flex items-center gap-2">
        <input v-model="form.isFavorite" type="checkbox" id="isFavorite" class="w-4 h-4 accent-primary" />
        <label for="isFavorite" class="text-sm font-medium">Favorite Company</label>
      </div>
    </div>

    <div class="flex justify-end gap-2 pt-2">
      <button type="button" class="btn-ghost" @click="$emit('cancel')">Cancel</button>
      <button type="submit" class="btn-primary" :disabled="submitting">
        {{ submitting ? 'Saving...' : mode === 'edit' ? 'Update Application' : 'Add Application' }}
      </button>
    </div>
  </form>
</template>

<script setup>
import { reactive, ref, watch } from 'vue';

const props = defineProps({
  initialData: { type: Object, default: () => ({}) },
  mode: { type: String, default: 'create' }, // create | edit
});
const emit = defineEmits(['submit', 'cancel']);

const jobSources = ['LinkedIn', 'JobStreet', 'Indeed', 'Kalibrr', 'Company Website', 'Referral'];
const jobTypes = ['Full-time', 'Contract', 'Remote', 'Hybrid', 'Onsite'];
const statuses = [
  'Wishlist',
  'Applied',
  'HR Interview',
  'Technical Interview',
  'Technical Exam',
  'Final Interview',
  'Job Offer',
  'Accepted',
  'Rejected',
];

const submitting = ref(false);

function toDateInput(val) {
  if (!val) return '';
  return new Date(val).toISOString().slice(0, 10);
}
function toDatetimeLocal(val) {
  if (!val) return '';
  const d = new Date(val);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

const form = reactive({
  companyName: '',
  position: '',
  careerType: 'Web Developer',
  jobSource: 'LinkedIn',
  jobType: 'Full-time',
  status: 'Wishlist',
  priority: 'Medium',
  salary: '',
  location: '',
  portfolioLink: '',
  dateApplied: '',
  applicationDeadline: '',
  interviewDate: '',
  resumeVersionUsed: '',
  recruiterName: '',
  recruiterEmail: '',
  recruiterContactNumber: '',
  jobDescription: '',
  notes: '',
  coverLetterUsed: false,
  isFavorite: false,
});

watch(
  () => props.initialData,
  (data) => {
    if (data && data._id) {
      Object.assign(form, {
        ...data,
        dateApplied: toDateInput(data.dateApplied),
        applicationDeadline: toDateInput(data.applicationDeadline),
        interviewDate: toDatetimeLocal(data.interviewDate),
      });
    }
  },
  { immediate: true }
);

async function handleSubmit() {
  submitting.value = true;
  try {
    emit('submit', { ...form });
  } finally {
    submitting.value = false;
  }
}
</script>
