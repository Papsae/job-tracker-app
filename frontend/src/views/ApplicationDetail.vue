<template>
  <div v-if="loading"><Loader /></div>
  <div v-else-if="app" class="space-y-6">
    <div class="flex items-center justify-between">
      <div>
        <RouterLink to="/applications" class="text-sm text-primary-500 hover:underline flex items-center gap-1 mb-1">
          <ArrowLeft class="w-4 h-4" /> Back to Applications
        </RouterLink>
        <h2 class="text-2xl font-bold text-primary-900 dark:text-white">{{ app.companyName }}</h2>
        <p class="text-primary-600 dark:text-surface/70">{{ app.position }}</p>
      </div>
      <div class="flex items-center gap-2">
        <StatusBadge :status="app.status" />
        <button class="btn-primary" @click="showEditModal = true">Edit</button>
      </div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <!-- Main info -->
      <div class="lg:col-span-2 space-y-6">
        <div class="glass-card p-5 grid grid-cols-2 gap-4">
          <Info label="Career Type" :value="app.careerType" />
          <Info label="Job Type" :value="app.jobType" />
          <Info label="Job Source" :value="app.jobSource" />
          <Info label="Priority" :value="app.priority" />
          <Info label="Salary" :value="app.salary || '—'" />
          <Info label="Location" :value="app.location || '—'" />
          <Info label="Date Applied" :value="app.dateApplied ? fmt(app.dateApplied) : '—'" />
          <Info label="Deadline" :value="app.applicationDeadline ? fmt(app.applicationDeadline) : '—'" />
          <Info label="Interview Date" :value="app.interviewDate ? fmtDT(app.interviewDate) : '—'" />
          <Info label="Recruiter" :value="app.recruiterName || '—'" />
          <Info label="Recruiter Email" :value="app.recruiterEmail || '—'" />
          <Info label="Recruiter Contact" :value="app.recruiterContactNumber || '—'" />
        </div>

        <div v-if="app.jobDescription" class="glass-card p-5">
          <h3 class="font-bold text-primary-900 dark:text-white mb-2">Job Description</h3>
          <p class="text-sm text-primary-700 dark:text-surface/80 whitespace-pre-line">{{ app.jobDescription }}</p>
        </div>

        <div v-if="app.notes" class="glass-card p-5">
          <h3 class="font-bold text-primary-900 dark:text-white mb-2">Notes</h3>
          <p class="text-sm text-primary-700 dark:text-surface/80 whitespace-pre-line">{{ app.notes }}</p>
        </div>

        <!-- Status timeline -->
        <div class="glass-card p-5">
          <h3 class="font-bold text-primary-900 dark:text-white mb-4">Interview Timeline</h3>
          <ol class="relative border-l-2 border-primary-200 dark:border-white/10 ml-2 space-y-4">
            <li v-for="(h, i) in app.statusHistory" :key="i" class="ml-4">
              <div class="absolute w-2.5 h-2.5 bg-secondary rounded-full -left-[5px] mt-1.5"></div>
              <p class="text-sm font-medium text-primary-900 dark:text-white">{{ h.status }}</p>
              <p class="text-xs text-primary-500 dark:text-surface/60">{{ fmtDT(h.changedAt) }}</p>
            </li>
          </ol>
        </div>
      </div>

      <!-- Sidebar: files -->
      <div class="space-y-6">
        <div class="glass-card p-5">
          <h3 class="font-bold text-primary-900 dark:text-white mb-3">Resume</h3>
          <a v-if="app.resumeFile" :href="app.resumeFile.path" target="_blank" class="text-sm text-secondary-700 dark:text-secondary-300 hover:underline flex items-center gap-1 mb-3">
            <FileText class="w-4 h-4" /> {{ app.resumeFile.filename }}
          </a>
          <label class="btn-secondary text-sm cursor-pointer inline-block">
            Upload Resume (PDF)
            <input type="file" accept="application/pdf" class="hidden" @change="(e) => handleUpload(e, 'resume')" />
          </label>
          <div v-if="app.resumeVersionHistory?.length" class="mt-3 space-y-1">
            <p class="text-xs font-semibold text-primary-500 dark:text-surface/60">Version History</p>
            <a
              v-for="(v, i) in app.resumeVersionHistory"
              :key="i"
              :href="v.path"
              target="_blank"
              class="text-xs text-primary-600 dark:text-surface/70 hover:underline block"
            >
              {{ v.versionName }} — {{ fmt(v.uploadedAt) }}
            </a>
          </div>
        </div>

        <div class="glass-card p-5">
          <h3 class="font-bold text-primary-900 dark:text-white mb-3">Cover Letter</h3>
          <a v-if="app.coverLetterFile" :href="app.coverLetterFile.path" target="_blank" class="text-sm text-secondary-700 dark:text-secondary-300 hover:underline flex items-center gap-1 mb-3">
            <FileText class="w-4 h-4" /> {{ app.coverLetterFile.filename }}
          </a>
          <label class="btn-secondary text-sm cursor-pointer inline-block">
            Upload Cover Letter (PDF)
            <input type="file" accept="application/pdf" class="hidden" @change="(e) => handleUpload(e, 'coverLetter')" />
          </label>
        </div>

        <div v-if="app.portfolioLink" class="glass-card p-5">
          <h3 class="font-bold text-primary-900 dark:text-white mb-2">Portfolio</h3>
          <a :href="app.portfolioLink" target="_blank" class="text-sm text-secondary-700 dark:text-secondary-300 hover:underline break-all">
            {{ app.portfolioLink }}
          </a>
        </div>
      </div>
    </div>

    <Modal v-model="showEditModal" title="Edit Application" size="xl">
      <ApplicationForm :initial-data="app" mode="edit" @submit="handleUpdate" @cancel="showEditModal = false" />
    </Modal>
  </div>
</template>

<script setup>
import { ref, onMounted, h } from 'vue';
import { useRoute } from 'vue-router';
import { ArrowLeft, FileText } from 'lucide-vue-next';
import { useApplicationsStore } from '../stores/applications';
import Loader from '../components/ui/Loader.vue';
import Modal from '../components/ui/Modal.vue';
import StatusBadge from '../components/ui/StatusBadge.vue';
import ApplicationForm from '../components/ApplicationForm.vue';

// Small inline info-row component
const Info = {
  props: ['label', 'value'],
  render() {
    return h('div', {}, [
      h('p', { class: 'text-xs text-primary-500 dark:text-surface/60' }, this.label),
      h('p', { class: 'text-sm font-medium text-primary-900 dark:text-white' }, this.value),
    ]);
  },
};

const route = useRoute();
const store = useApplicationsStore();
const app = ref(null);
const loading = ref(true);
const showEditModal = ref(false);

function fmt(d) {
  return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}
function fmtDT(d) {
  return new Date(d).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

async function load() {
  loading.value = true;
  app.value = await store.fetchOne(route.params.id);
  loading.value = false;
}

async function handleUpdate(payload) {
  app.value = await store.update(route.params.id, payload);
  showEditModal.value = false;
}

async function handleUpload(e, fileType) {
  const file = e.target.files[0];
  if (!file) return;
  app.value = await store.uploadFile(route.params.id, fileType, file);
}

onMounted(load);
</script>
