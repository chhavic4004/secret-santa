import { update } from "@/lib/demo/store";
import { requireUser } from "@/lib/services/mock/_helpers";

export const shippingService = {
  async getMine() {
    const user = requireUser();
    return {
      city: user.city || "",
      address: user.address || "",
      shareAddress: Boolean(user.shareAddress),
    };
  },

  async save({ city, address, shareAddress }) {
    const user = requireUser();
    const cleanCity = String(city || "").trim();
    const cleanAddress = String(address || "").trim();
    if (!cleanCity) throw new Error("Add your city so your Santa knows where to send the gift.");
    if (shareAddress && cleanAddress.length < 10) {
      throw new Error("Add a full address before sharing it, or keep it private.");
    }
    update((state) => ({
      users: state.users.map((entry) =>
        entry.id === user.id
          ? { ...entry, city: cleanCity, address: cleanAddress, shareAddress: Boolean(shareAddress) }
          : entry,
      ),
    }));
    return { city: cleanCity, address: cleanAddress, shareAddress: Boolean(shareAddress) };
  },
};