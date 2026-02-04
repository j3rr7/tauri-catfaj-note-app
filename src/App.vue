<script setup lang="ts">
import { ref, computed, onMounted, watch } from "vue";
import { kApp } from "konsta/vue";
import { dbService, type Order, type PrepItem } from "./services/db";
import DateNavigation from "./components/DateNavigation.vue";
import OrderList from "./components/OrderList.vue";
import AddOrderSheet from "./components/AddOrderSheet.vue";
import EditItemDialog from "./components/EditItemDialog.vue";
import ToastNotification from "./components/ToastNotification.vue";

// --- State ---
const currentDate = ref<Date>(new Date());
const orders = ref<Order[]>([]);
const sheetOpened = ref<boolean>(false);
const toastMsg = ref<string>("");
const isDbReady = ref(false);

// Edit Dialog State
const editModalOpen = ref(false);
const editState = ref<{
    orderId: number | string;
    itemIndex: number;
    name: string;
    qty: number;
}>({
    orderId: 0,
    itemIndex: -1,
    name: "",
    qty: 1,
});

// --- Computed ---
const isToday = computed(() => {
    return currentDate.value.toDateString() === new Date().toDateString();
});

const formattedDate = computed<string>(() => {
    const options: Intl.DateTimeFormatOptions = {
        weekday: "short",
        month: "long",
        day: "numeric",
        year: "numeric",
    };
    if (isToday.value) return `Hari Ini`;
    return currentDate.value.toLocaleDateString("id-ID", options);
});

const dateKey = computed<string>(
    () => currentDate.value.toISOString().split("T")[0],
);

const stats = computed(() => {
    let total = 0;
    let done = 0;
    orders.value.forEach((order) => {
        order.items.forEach((item) => {
            total++;
            if (item.done) done++;
        });
    });
    return {
        total,
        done,
        percent: total === 0 ? 0 : Math.round((done / total) * 100),
    };
});

// --- Actions ---

const changeDate = (payload: { days: number }) => {
    const newDate = new Date(currentDate.value);
    newDate.setDate(newDate.getDate() + payload.days);
    currentDate.value = newDate;
};

const goToToday = () => {
    if (!isToday.value) {
        currentDate.value = new Date();
    }
};

const loadOrders = async () => {
    if (!isDbReady.value) return;
    try {
        const data = await dbService.getOrders(dateKey.value);
        orders.value = data;
    } catch (e) {
        console.error("Failed to load orders", e);
        showToast("Error memuat database");
    }
};

const saveOrderToDb = async (order: Order) => {
    if (!isDbReady.value) return;
    try {
        await dbService.saveOrder(order, dateKey.value);
    } catch (e) {
        console.error("Save failed", e);
        showToast("Gagal menyimpan (Offline?)");
    }
};

const deleteOrderFromDb = async (id: number | string) => {
    if (!isDbReady.value) return;
    try {
        await dbService.deleteOrder(id);
    } catch (e) {
        console.error("Delete failed", e);
    }
};

const toggleItemDone = async (payload: { order: Order; itemIndex: number }) => {
    await saveOrderToDb(payload.order);
};

const toggleOrderCompletion = async (payload: { order: Order }) => {
    const order = payload.order;
    const allDone = order.items.every((i) => i.done);
    order.items.forEach((i) => (i.done = !allDone));
    await saveOrderToDb(order);
};

const deleteOrder = async (payload: { index: number }) => {
    if (confirm("Hapus pesanan ini?")) {
        const orderId = orders.value[payload.index].id;
        orders.value.splice(payload.index, 1);
        showToast("Pesanan dihapus");

        await deleteOrderFromDb(orderId);
    }
};

const openEditItem = (payload: {
    order: Order;
    itemIndex: number;
    item: PrepItem;
}) => {
    editState.value = {
        orderId: payload.order.id,
        itemIndex: payload.itemIndex,
        name: payload.item.name,
        qty: payload.item.qty,
    };
    editModalOpen.value = true;
};

const saveEditedItem = (payload: { name: string; qty: number }) => {
    const orderIndex = orders.value.findIndex(
        (o) => o.id.toString() === editState.value.orderId.toString(),
    );
    if (orderIndex === -1) return;

    const order = orders.value[orderIndex];
    const item = order.items[editState.value.itemIndex];

    item.name = payload.name;
    item.qty = payload.qty;

    saveOrderToDb(order);
    editModalOpen.value = false;
};

const submitNewOrder = async (payload: {
    customer: string;
    items: PrepItem[];
}) => {
    const newOrder: Order = {
        id: Date.now().toString(),
        customer: payload.customer,
        items: [...payload.items],
        expanded: true,
    };

    orders.value.push(newOrder);
    await saveOrderToDb(newOrder);
};

const showToast = (msg: string) => {
    toastMsg.value = msg;
    setTimeout(() => (toastMsg.value = ""), 3000);
};

// --- Lifecycle ---
watch(dateKey, () => loadOrders());

onMounted(async () => {
    try {
        await dbService.init();
        isDbReady.value = true;
        await loadOrders();
    } catch (e) {
        console.error("DB Init Failed", e);
        showToast("Database Error");
    }
});
</script>

<template>
    <k-app>
        <div class="min-h-screen bg-slate-50 font-sans text-slate-800 pb-24 selection:bg-amber-100">
            <main class="max-w-md mx-auto px-4 pt-6 space-y-6">
                <!-- Date Navigation -->
                <DateNavigation :current-date="currentDate" :is-today="isToday" :formatted-date="formattedDate"
                    :stats="stats" @change-date="changeDate" @go-to-today="goToToday" />

                <!-- Order List -->
                <OrderList :orders="orders" @toggle-item="toggleItemDone" @edit-item="openEditItem"
                    @delete-order="deleteOrder" @toggle-completion="toggleOrderCompletion" />
            </main>

            <!-- Floating Add Button -->
            <button @click="sheetOpened = true"
                class="fixed bottom-8 right-6 w-14 h-14 bg-slate-900 text-white rounded-2xl shadow-xl shadow-slate-900/30 flex items-center justify-center active:scale-90 transition-transform z-40 hover:bg-slate-800 ring-4 ring-white">
                <svg class="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5"
                        d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path>
                </svg>
            </button>

            <!-- Add Order Sheet -->
            <AddOrderSheet v-model="sheetOpened" @submit="submitNewOrder" @toast="(e) => showToast(e.message)" />

            <!-- Edit Item Dialog -->
            <EditItemDialog v-model="editModalOpen" :item-name="editState.name" :item-qty="editState.qty"
                @save="saveEditedItem" />

            <!-- Toast Notification -->
            <ToastNotification :message="toastMsg" />
        </div>
    </k-app>
</template>

<style>
/* Remove chrome input spinners */
input[type="number"]::-webkit-inner-spin-button,
input[type="number"]::-webkit-outer-spin-button {
    -webkit-appearance: none;
    margin: 0;
}
</style>
