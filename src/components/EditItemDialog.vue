<script setup lang="ts">
import { ref, watch, nextTick } from "vue";

// Props & Emits
const props = defineProps<{
    modelValue: boolean;
    itemName: string;
    itemQty: number;
}>();

const emit = defineEmits<{
    "update:modelValue": [value: boolean];
    save: [payload: { name: string; qty: number }];
}>();

// Local state
const name = ref(props.itemName);
const qty = ref(props.itemQty);
const nameInputRef = ref<HTMLInputElement | null>(null);

// Watch for prop changes to update local state
watch(
    () => props.modelValue,
    (isOpen) => {
        if (isOpen) {
            name.value = props.itemName;
            qty.value = props.itemQty;
            nextTick(() => {
                nameInputRef.value?.focus();
            });
        }
    },
);

// Actions
const close = () => {
    emit("update:modelValue", false);
};

const save = () => {
    if (!name.value.trim()) {
        return;
    }
    emit("save", { name: name.value, qty: qty.value });
    close();
};

const increment = () => {
    qty.value++;
};

const decrement = () => {
    if (qty.value > 1) {
        qty.value--;
    }
};
</script>

<template>
    <Transition enter-active-class="transition duration-200 ease-out"
        enter-from-class="opacity-0 translate-y-full sm:translate-y-0 sm:scale-95"
        enter-to-class="opacity-100 translate-y-0 sm:scale-100" leave-active-class="transition duration-150 ease-in"
        leave-from-class="opacity-100 translate-y-0 sm:scale-100"
        leave-to-class="opacity-0 translate-y-full sm:translate-y-0 sm:scale-95">
        <div v-if="modelValue" class="fixed inset-0 z-[60] flex items-end sm:items-center justify-center sm:p-4">
            <div class="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" @click="close"></div>

            <div
                class="bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl w-full max-w-full sm:max-w-sm relative z-10 overflow-hidden">
                <div class="p-4 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
                    <h3 class="font-bold text-lg text-slate-800">Edit Item</h3>
                    <button @click="close" class="text-slate-400 hover:text-slate-600">
                        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                d="M6 18L18 6M6 6l12 12"></path>
                        </svg>
                    </button>
                </div>

                <div class="p-5 space-y-4">
                    <div>
                        <label class="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Nama
                            Item</label>
                        <input ref="nameInputRef" v-model="name" @keydown.enter="save" type="text" inputmode="text"
                            class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-base font-medium focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500" />
                    </div>

                    <div>
                        <label class="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                            Jumlah
                        </label>

                        <div
                            class="flex items-center bg-slate-50 border border-slate-300 rounded-2xl overflow-hidden shadow-sm focus-within:ring-2 focus-within:ring-amber-500 focus-within:border-amber-500 transition-all">

                            <button @click="decrement" type="button"
                                class="w-16 h-14 flex items-center justify-center bg-slate-100 text-slate-600 active:bg-slate-200 border-r border-slate-200 transition-colors touch-manipulation select-none">
                                <span class="text-2xl font-bold leading-none mb-1">−</span>
                            </button>

                            <input v-model.number="qty" type="number" inputmode="numeric" pattern="[0-9]*"
                                class="no-spinner flex-1 h-14 w-full bg-transparent text-center text-xl font-bold text-slate-800 focus:outline-none" />

                            <button @click="increment" type="button"
                                class="w-16 h-14 flex items-center justify-center bg-amber-500 text-white active:bg-amber-600 border-l border-amber-600/20 transition-colors touch-manipulation select-none">
                                <span class="text-2xl font-bold leading-none mb-1">+</span>
                            </button>
                        </div>
                    </div>
                    <button @click="save"
                        class="w-full bg-amber-500 hover:bg-amber-600 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-amber-500/30 active:scale-[0.98] transition-all mt-2">
                        Simpan Perubahan
                    </button>
                </div>
            </div>
        </div>
    </Transition>
</template>

<style scoped>
/* Utility to hide number input arrows (spinners) */
.no-spinner::-webkit-inner-spin-button,
.no-spinner::-webkit-outer-spin-button {
    -webkit-appearance: none;
    margin: 0;
}

.no-spinner {
    -moz-appearance: textfield;
    /* Firefox */
}
</style>