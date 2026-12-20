import { getState, update } from "@/lib/demo/store";
import { requireUser } from "@/lib/services/mock/_helpers";

export const notificationService = {
  async listMine() {
    const user = requireUser();
    return getState().notifications
      .filter((entry) => entry.userId === user.id)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },

  async markAllRead() {
    const user = requireUser();
    update((state) => ({
      notifications: state.notifications.map((entry) =>
        entry.userId === user.id ? { ...entry, read: true } : entry,
      ),
    }));
  },

  async dismiss(id) {
    requireUser();
    update((state) => ({ notifications: state.notifications.filter((entry) => entry.id !== id) }));
  },
};