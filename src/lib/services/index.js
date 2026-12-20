import * as mock from "@/lib/services/mock";
import * as api from "@/lib/services/api";

/**
 * One switch decides where data comes from. Demo mode (the default) keeps
 * everything in localStorage; api mode talks to the AWS stack behind
 * VITE_API_BASE_URL. Both implement identical interfaces.
 */
export const DATA_MODE = import.meta.env.VITE_DATA_MODE === "api" ? "api" : "mock";

const impl = DATA_MODE === "api" ? api : mock;

export const authService = impl.authService;
export const groupService = impl.groupService;
export const wishlistService = impl.wishlistService;
export const exclusionService = impl.exclusionService;
export const drawService = impl.drawService;
export const matchService = impl.matchService;
export const hintChatService = impl.hintChatService;
export const giftStatusService = impl.giftStatusService;
export const shippingService = impl.shippingService;
export const notificationService = impl.notificationService;
export const GIFT_STATUSES = impl.GIFT_STATUSES;