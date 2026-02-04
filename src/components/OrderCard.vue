<script setup lang="ts">
import type { Order, PrepItem } from "../services/db";

// Props & Emits
const props = defineProps<{
    order: Order;
    index: number;
}>();

const emit = defineEmits<{
    "toggle-item": [payload: { order: Order; itemIndex: number }];
    "edit-item": [
        payload: { order: Order; itemIndex: number; item: PrepItem },
    ];
    "delete-order": [payload: { index: number }];
    "toggle-completion": [payload: { order: Order }];
}>();

// Computed
const getOrderProgress = () => {
    if (props.order.items.length === 0) return 0;
    const doneCount = props.order.items.filter((i) => i.done).length;
    return (doneCount / props.order.items.length) * 100;
};

const isOrderComplete = () => {
    return (
        props.order.items.length > 0 && props.order.items.every((i) => i.done)
    );
};

// Actions
const toggleExpand = () => {
    props.order.expanded = !props.order.expanded;
};

const handleToggleItem = (itemIndex: number) => {
    emit("toggle-item", { order: props.order, itemIndex });
};

const handleEditItem = (
    itemIndex: number,
    item: PrepItem,
    event: Event,
) => {
    event.stopPropagation();
    emit("edit-item", { order: props.order, itemIndex, item });
};

const handleDeleteOrder = (event: Event) => {
    event.stopPropagation();
    emit("delete-order", { index: props.index });
};

const handleToggleCompletion = (event: Event) => {
    event.stopPropagation();
    emit("toggle-completion", { order: props.order });
};
</script>

<template>
    <div class="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden transition-all duration-300"
        :class="{
            'opacity-60 grayscale-[0.5]': isOrderComplete(),
        }">
        <div @click="toggleExpand"
            class="p-4 flex items-center justify-between bg-slate-50/50 border-b border-slate-100 cursor-pointer active:bg-slate-100 transition-colors">
            <div class="flex items-center gap-3 overflow-hidden">
                <div class="text-slate-400 transition-transform duration-300" :class="{ 'rotate-180': order.expanded }">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path>
                    </svg>
                </div>

                <div class="min-w-0">
                    <h3 class="font-bold text-slate-800 leading-tight break-words pr-2">
                        {{ order.customer }}
                    </h3>
                    <div class="flex items-center gap-2 mt-0.5 overflow-hidden">
                        <div class="h-1.5 w-16 bg-slate-200 rounded-full overflow-hidden">
                            <div class="h-full bg-amber-500 rounded-full transition-all duration-300" :style="{
                                width: getOrderProgress() + '%',
                            }"></div>
                        </div>
                        <span class="text-xs text-slate-500 font-medium whitespace-nowrap">{{
                            order.items.filter((i) => i.done).length
                        }}/{{ order.items.length }}</span>
                    </div>
                </div>
            </div>

            <div class="flex items-center gap-1">
                <button @click="handleToggleCompletion"
                    class="p-2 rounded-full transition-colors hover:bg-emerald-50 text-slate-400 hover:text-emerald-500"
                    :class="{
                        'text-emerald-500 bg-emerald-50': isOrderComplete(),
                    }" title="Tandai Semua">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                            d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                    </svg>
                </button>
                <button @click="handleDeleteOrder"
                    class="p-2 rounded-full transition-colors hover:bg-red-50 text-slate-400 hover:text-red-500">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                            d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16">
                        </path>
                    </svg>
                </button>
            </div>
        </div>

        <div v-show="order.expanded" class="divide-y divide-slate-100 bg-white">
            <div v-for="(item, i) in order.items" :key="i"
                class="flex items-center justify-between p-4 cursor-pointer hover:bg-slate-50 transition-colors group active:bg-slate-100"
                @click="
                    item.done = !item.done;
                handleToggleItem(i);
                ">
                <div class="flex items-center gap-3 flex-1">
                    <div class="w-6 h-6 rounded-md border-2 flex items-center justify-center transition-all duration-200 flex-shrink-0"
                        :class="item.done
                                ? 'bg-emerald-500 border-emerald-500'
                                : 'border-slate-300 bg-white group-hover:border-amber-400'
                            ">
                        <svg v-if="item.done" class="w-4 h-4 text-white" fill="none" stroke="currentColor"
                            viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7">
                            </path>
                        </svg>
                    </div>

                    <span
                        class="text-base font-medium transition-all duration-200 select-none wrap-break-word leading-snug"
                        :class="item.done
                                ? 'text-slate-400 line-through'
                                : 'text-slate-800'
                            " style="word-break: break-word; hyphens: auto">
                        {{ item.name }}
                    </span>
                </div>

                <div class="flex items-center gap-2 ml-2">
                    <button @click="(e) => handleEditItem(i, item, e)"
                        class="p-1.5 rounded-lg text-slate-300 hover:text-amber-500 hover:bg-amber-50 transition-colors">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z">
                            </path>
                        </svg>
                    </button>

                    <div class="text-xs font-bold px-2 py-1 rounded bg-slate-100 text-slate-600 shrink-0"
                        :class="{ 'opacity-50': item.done }">
                        x{{ item.qty }}
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>
