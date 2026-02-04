<script setup lang="ts">
// Props & Emits
defineProps<{
    currentDate: Date;
    isToday: boolean;
    formattedDate: string;
    stats: {
        total: number;
        done: number;
        percent: number;
    };
}>();

const emit = defineEmits<{
    "change-date": [payload: { days: number }];
    "go-to-today": [];
}>();
</script>

<template>
    <div
        class="bg-white rounded-2xl p-2 shadow-sm border border-slate-200 flex items-center justify-between relative overflow-hidden">
        <div class="absolute bottom-0 left-0 h-1 bg-slate-100 w-full">
            <div class="h-full bg-emerald-500 transition-all duration-500 ease-out"
                :style="{ width: stats.percent + '%' }"></div>
        </div>

        <button @click="emit('change-date', { days: -1 })"
            class="w-14 h-14 flex items-center justify-center rounded-xl bg-slate-50 text-slate-600 hover:bg-slate-100 active:scale-95 transition-all z-10">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M15 19l-7-7 7-7" />
            </svg>
        </button>

        <button @click="emit('go-to-today')"
            class="flex flex-col items-center z-10 px-4 py-1 rounded-lg transition-all duration-300 active:scale-95 group"
            :class="!isToday ? 'hover:bg-amber-50' : ''">
            <span class="text-lg font-bold transition-colors duration-300" :class="isToday
                    ? 'text-slate-900'
                    : 'text-amber-600 group-hover:text-amber-700'
                ">
                {{ formattedDate }}
            </span>

            <span v-if="!isToday"
                class="text-[10px] font-bold uppercase tracking-wider text-slate-400 group-hover:text-amber-500 transition-colors">
                Kembali ke Hari Ini
            </span>
            <span v-else-if="stats.total > 0"
                class="text-xs font-bold uppercase tracking-wider text-emerald-600 mt-0.5">
                {{ stats.percent }}% Selesai
            </span>
            <span v-else class="text-xs font-bold uppercase tracking-wider text-slate-400 mt-0.5">
                Tidak Ada Tugas
            </span>
        </button>

        <button @click="emit('change-date', { days: 1 })"
            class="w-14 h-14 flex items-center justify-center rounded-xl bg-slate-50 text-slate-600 hover:bg-slate-100 active:scale-95 transition-all z-10">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M9 5l7 7-7 7" />
            </svg>
        </button>
    </div>
</template>
