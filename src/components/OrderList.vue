<script setup lang="ts">
import { type Order, type PrepItem } from "../services/db";
import OrderCard from "./OrderCard.vue";

// Props & Emits
defineProps<{
    orders: Order[];
}>();

const emit = defineEmits<{
    "toggle-item": [payload: { order: Order; itemIndex: number }];
    "edit-item": [
        payload: { order: Order; itemIndex: number; item: PrepItem },
    ];
    "delete-order": [payload: { index: number }];
    "toggle-completion": [payload: { order: Order }];
}>();
</script>

<template>
    <div v-if="orders.length === 0">
        <div class="flex flex-col items-center justify-center py-12 text-center opacity-60">
            <div class="w-24 h-24 bg-slate-200 rounded-full flex items-center justify-center mb-4 animate-pulse">
                <svg class="w-12 h-12 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"
                        d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01">
                    </path>
                </svg>
            </div>
            <p class="text-xl font-medium text-slate-600">
                Tidak Ada Pesanan
            </p>
            <p class="text-slate-500">Ketuk tombol + besar untuk memulai.</p>
        </div>
    </div>

    <div v-else class="space-y-4">
        <OrderCard v-for="(order, index) in orders" :key="order.id" :order="order" :index="index"
            @toggle-item="emit('toggle-item', $event)" @edit-item="emit('edit-item', $event)"
            @delete-order="emit('delete-order', $event)" @toggle-completion="emit('toggle-completion', $event)" />
    </div>
</template>
