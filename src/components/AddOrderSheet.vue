<script setup lang="ts">
import { ref, watch, nextTick } from "vue";
import { kSheet, kToolbar, kBlock } from "konsta/vue";
import type { PrepItem } from "../services/db";

// Props & Emits
const props = defineProps<{
    modelValue: boolean;
}>();

const emit = defineEmits<{
    "update:modelValue": [value: boolean];
    submit: [payload: { customer: string; items: PrepItem[] }];
    toast: [payload: { message: string }];
}>();

// Local state
const formCustomer = ref("");
const formItemName = ref("");
const formItemQty = ref(1);
const formItems = ref<PrepItem[]>([]);
const customerInputRef = ref<HTMLInputElement | null>(null);
const itemNameInputRef = ref<HTMLInputElement | null>(null);
const itemsListRef = ref<HTMLElement | null>(null);

// Watch for sheet open to reset and focus
watch(
    () => props.modelValue,
    (isOpen) => {
        if (isOpen) {
            formCustomer.value = "";
            formItemName.value = "";
            formItemQty.value = 1;
            formItems.value = [];
            setTimeout(() => {
                customerInputRef.value?.focus();
            }, 300);
        }
    },
);

// Actions
const close = () => {
    emit("update:modelValue", false);
};

const addTempItem = async () => {
    if (!formItemName.value.trim()) {
        emit("toast", { message: "Nama item wajib diisi" });
        return;
    }

    formItems.value.push({
        name: formItemName.value,
        qty: formItemQty.value,
        done: false,
    });

    formItemName.value = "";
    formItemQty.value = 1;
    itemNameInputRef.value?.focus();

    await nextTick();
    if (itemsListRef.value) {
        itemsListRef.value.scrollTop = itemsListRef.value.scrollHeight;
    }
};

const removeTempItem = (index: number) => {
    formItems.value.splice(index, 1);
};

const submitOrder = () => {
    if (!formCustomer.value.trim()) {
        emit("toast", { message: "Nama pelanggan wajib diisi" });
        return;
    }
    if (formItems.value.length === 0) {
        emit("toast", { message: "Tambahkan minimal satu item" });
        return;
    }

    emit("submit", {
        customer: formCustomer.value,
        items: [...formItems.value],
    });
    close();
};
</script>

<template>
    <k-sheet class="pb-safe !bg-white !rounded-t-[2rem] overflow-hidden z-50 shadow-2xl" :opened="modelValue"
        @backdropclick="close">
        <k-toolbar top class="!bg-slate-50/80 !backdrop-blur-md !border-b !border-slate-100 px-4 h-16">
            <div class="font-bold text-xl text-slate-800">Tambah Baru</div>
            <div class="right">
                <button @click="close"
                    class="p-2 bg-slate-200/50 hover:bg-slate-200 text-slate-500 rounded-full transition-colors">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5"
                            d="M6 18L18 6M6 6l12 12"></path>
                    </svg>
                </button>
            </div>
        </k-toolbar>

        <k-block class="space-y-6 !my-6">
            <div>
                <label class="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                    Acara / Pelanggan
                </label>
                <input ref="customerInputRef" v-model="formCustomer" type="text" placeholder="cth. Jl. Sudirman No. 123"
                    @keydown.enter="itemNameInputRef?.focus()"
                    class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3.5 text-base font-medium focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500 transition-all placeholder:text-slate-400" />
            </div>

            <div>
                <label class="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                    Item Persiapan
                </label>
                <div class="space-y-3">
                    <input ref="itemNameInputRef" v-model="formItemName" @keyup.enter="addTempItem" type="text"
                        placeholder="Nama item (cth. Ayam Bakar Madu Special)"
                        class="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3.5 text-base font-medium focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500 transition-all" />

                    <div class="flex gap-3">
                        <div class="relative w-24 flex-shrink-0">
                            <span
                                class="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-sm pointer-events-none">x</span>
                            <input v-model="formItemQty" @keyup.enter="addTempItem" type="number" placeholder="1"
                                class="w-full bg-slate-50 border border-slate-200 rounded-xl pl-7 pr-3 py-3.5 text-center text-base font-medium focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500 transition-all" />
                        </div>

                        <button @click="addTempItem"
                            class="flex-1 bg-slate-800 text-white px-4 rounded-xl font-bold hover:bg-slate-700 active:scale-95 transition-transform flex items-center justify-center gap-2 shadow-lg shadow-slate-900/20">
                            <span>Tambah Item</span>
                            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                    d="M12 4v16m8-8H4"></path>
                            </svg>
                        </button>
                    </div>
                </div>
            </div>

            <div v-if="formItems.length > 0"
                class="bg-slate-50 rounded-xl border border-slate-100 flex flex-col max-h-[25vh]">
                <div ref="itemsListRef" class="overflow-y-auto p-2 space-y-2">
                    <div v-for="(item, idx) in formItems" :key="idx" style="overflow-wrap: anywhere"
                        class="flex items-start justify-between p-3 bg-white rounded-lg shadow-sm border border-slate-100 gap-2">
                        <span class="text-base font-medium text-slate-700 wrap-break-word leading-snug"
                            style="word-break: break-word">{{ item.name }}</span>
                        <div class="flex items-center gap-3 shrink-0">
                            <span class="text-sm font-bold bg-slate-100 text-slate-600 px-2.5 py-1 rounded">
                                x{{ item.qty }}
                            </span>
                            <button @click="removeTempItem(idx)" class="text-slate-400 hover:text-red-500 p-1">
                                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                        d="M6 18L18 6M6 6l12 12"></path>
                                </svg>
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <div class="pt-2 pb-6">
                <button @click="submitOrder"
                    class="w-full bg-amber-500 hover:bg-amber-600 text-white font-bold py-4 rounded-xl shadow-lg shadow-amber-500/30 active:scale-[0.98] transition-all flex items-center justify-center gap-2 text-lg">
                    <span>Simpan Pesanan</span>
                    <span v-if="formItems.length > 0" class="opacity-80 text-sm font-normal">
                        ({{ formItems.length }} item)
                    </span>
                </button>
            </div>
        </k-block>
    </k-sheet>
</template>
