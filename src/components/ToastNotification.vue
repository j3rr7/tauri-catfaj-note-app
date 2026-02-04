<script setup lang="ts">
import { ref, watch } from "vue";

// Props
defineProps<{
    message: string;
}>();

// Auto-dismiss logic (optional, can be handled by parent)
const show = ref(false);

watch(
    () => show.value,
    (val) => {
        if (val) {
            setTimeout(() => {
                show.value = false;
            }, 3000);
        }
    },
);
</script>

<template>
    <Transition enter-active-class="transition ease-out duration-300"
        enter-from-class="transform translate-y-10 opacity-0" enter-to-class="transform translate-y-0 opacity-100"
        leave-active-class="transition ease-in duration-300" leave-from-class="transform translate-y-0 opacity-100"
        leave-to-class="transform translate-y-10 opacity-0">
        <div v-if="message" class="fixed bottom-6 left-1/2 -translate-x-1/2 z-[60] w-full max-w-xs px-4">
            <div
                class="bg-slate-800 text-white px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-3 justify-center">
                <svg class="w-6 h-6 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
                </svg>
                <span class="text-base font-medium">{{ message }}</span>
            </div>
        </div>
    </Transition>
</template>
