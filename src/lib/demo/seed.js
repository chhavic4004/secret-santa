import { solve, toPairs, buildAllowed } from "@/lib/demo/draw-core";

export const DEMO_ACCOUNTS = [
  { id: "u_ava", name: "Ava Kapoor", email: "ava@demo.app", city: "Mumbai", address: "14 Pali Hill, Bandra West, Mumbai 400050", shareAddress: true, accent: "#C90018" },
  { id: "u_rohan", name: "Rohan Mehta", email: "rohan@demo.app", city: "Pune", address: "8 Koregaon Park Lane 5, Pune 411001", shareAddress: false, accent: "#1E4D3B" },
  { id: "u_meera", name: "Meera Iyer", email: "meera@demo.app", city: "Bengaluru", address: "302 Indiranagar 12th Main, Bengaluru 560038", shareAddress: true, accent: "#C89A4B" },
  { id: "u_kabir", name: "Kabir Sethi", email: "kabir@demo.app", city: "New Delhi", address: "B-12 Hauz Khas Enclave, New Delhi 110016", shareAddress: false, accent: "#8A7376" },
  { id: "u_zara", name: "Zara Sheikh", email: "zara@demo.app", city: "Goa", address: "Villa Nila, Anjuna, Goa 403509", shareAddress: true, accent: "#9B0012" },
  { id: "u_nikhil", name: "Nikhil Rao", email: "nikhil@demo.app", city: "Chennai", address: "21 Besant Nagar 2nd Avenue, Chennai 600090", shareAddress: true, accent: "#2B1B1E" },
  { id: "u_tara", name: "Tara Bose", email: "tara@demo.app", city: "Kolkata", address: "55 Ballygunge Place, Kolkata 700019", shareAddress: false, accent: "#6B4F8A" },
];

const XMAS_MEMBERS = ["u_ava", "u_rohan", "u_meera", "u_kabir", "u_zara", "u_nikhil"];
const OFFICE_MEMBERS = ["u_nikhil", "u_tara", "u_ava", "u_kabir"];

const XMAS_EXCLUSIONS = [
  { id: "x1", aId: "u_ava", bId: "u_rohan", label: "Roommates" },
  { id: "x2", aId: "u_rohan", bId: "u_meera", label: "Partners" },
  { id: "x3", aId: "u_kabir", bId: "u_zara", label: "Siblings" },
];

const OFFICE_EXCLUSIONS = [{ id: "x4", aId: "u_kabir", bId: "u_tara", label: "Same team" }];

const WISHLIST = [
  { userId: "u_ava", name: "Ceramic pour-over set", price: 1250, size: "One size", colour: "Matte cream", notes: "The slow kind of Sunday mornings. Any neutral glaze works.", image: "https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=600&q=70", url: "https://example.com/pour-over" },
  { userId: "u_ava", name: "Sandalwood candle", price: 780, size: "200g", colour: "Amber glass", notes: "Woody, not sweet. I burn these almost every evening.", image: "https://images.unsplash.com/photo-1602874801007-bd458bb1b8b6?auto=format&fit=crop&w=600&q=70", url: "" },
  { userId: "u_rohan", name: "Trail running socks", price: 950, size: "UK 9", colour: "Charcoal", notes: "Cushioned ones, please. My feet are the only thing I'm precious about.", image: "", url: "" },
  { userId: "u_rohan", name: "Hardcover notebook", price: 620, size: "A5", colour: "Deep green", notes: "Dotted pages. I keep one for every project.", image: "https://images.unsplash.com/photo-1517842645767-c639042777db?auto=format&fit=crop&w=600&q=70", url: "" },
  { userId: "u_meera", name: "Studio headphones", price: 1450, size: "Over-ear", colour: "Blush", notes: "For late edits. Wired is fine, comfort matters more.", image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=70", url: "" },
  { userId: "u_meera", name: "Linen apron", price: 890, size: "M", colour: "Oat", notes: "I have ruined three shirts this year. Please help.", image: "", url: "" },
  { userId: "u_kabir", name: "Cold brew kit", price: 1150, size: "1L", colour: "Clear", notes: "Anything that makes mornings faster.", image: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=600&q=70", url: "" },
  { userId: "u_kabir", name: "Film camera strap", price: 1600, size: "Adjustable", colour: "Tan leather", notes: "Slightly over budget, but it's the only thing on my list.", image: "", url: "" },
  { userId: "u_zara", name: "Silk hair scarf", price: 1050, size: "70cm", colour: "Red paisley", notes: "Goes with everything I own.", image: "", url: "" },
  { userId: "u_zara", name: "Sea salt bath soak", price: 540, size: "500g", colour: "—", notes: "Post-beach ritual.", image: "https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=600&q=70", url: "" },
  { userId: "u_nikhil", name: "Bamboo desk organiser", price: 720, size: "Medium", colour: "Natural", notes: "My desk is a disaster zone.", image: "", url: "" },
  { userId: "u_nikhil", name: "Illustrated atlas", price: 1320, size: "Hardcover", colour: "—", notes: "I want to plan a long trip next year.", image: "https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=600&q=70", url: "" },
  { userId: "u_tara", name: "Scented bath oil", price: 690, size: "100ml", colour: "—", notes: "Lavender or neroli.", image: "", url: "" },
];

function buildXmasDraw() {
  const allowed = buildAllowed(XMAS_MEMBERS, XMAS_EXCLUSIONS);
  const solution = solve(XMAS_MEMBERS, allowed);
  return { assignments: toPairs(solution), createdAt: "2026-12-12T19:20:00.000Z" };
}

export function createSeedState() {
  const xmasDraw = buildXmasDraw();
  const pairs = xmasDraw.assignments;
  const santaOfAva = pairs.find((pair) => pair.recipientId === "u_ava")?.santaId;
  const recipientOfAva = pairs.find((pair) => pair.santaId === "u_ava")?.recipientId;

  const messages = [];
  if (santaOfAva) {
    messages.push({
      id: "m1",
      groupId: "g_xmas",
      santaId: santaOfAva,
      recipientId: "u_ava",
      fromRole: "santa",
      text: "Hello from your Secret Santa. I saw the pour-over set — is the cream glaze the one you want?",
      createdAt: "2026-12-14T09:12:00.000Z",
    });
    messages.push({
      id: "m2",
      groupId: "g_xmas",
      santaId: santaOfAva,
      recipientId: "u_ava",
      fromRole: "recipient",
      text: "Yes! Cream or oat, whichever is easier to find. Thank you for asking.",
      createdAt: "2026-12-14T09:40:00.000Z",
    });
  }
  if (recipientOfAva) {
    messages.push({
      id: "m3",
      groupId: "g_xmas",
      santaId: "u_ava",
      recipientId: recipientOfAva,
      fromRole: "santa",
      text: "Anonymous question: are you strictly on the list, or would a small surprise be welcome?",
      createdAt: "2026-12-15T17:05:00.000Z",
    });
  }

  return {
    version: 1,
    sessionUserId: null,
    activeGroupId: "g_xmas",
    users: DEMO_ACCOUNTS,
    groups: [
      {
        id: "g_xmas",
        name: "Christmas at the Malhotras",
        budget: 1500,
        eventDate: "2026-12-25",
        inviteCode: "JINGLE",
        organizerId: "u_ava",
        memberIds: XMAS_MEMBERS,
        createdAt: "2026-12-01T10:00:00.000Z",
        draw: xmasDraw,
      },
      {
        id: "g_office",
        name: "Office Secret Santa",
        budget: 800,
        eventDate: "2026-12-22",
        inviteCode: "MISTLE",
        organizerId: "u_nikhil",
        memberIds: OFFICE_MEMBERS,
        createdAt: "2026-12-05T08:30:00.000Z",
        draw: null,
      },
    ],
    wishlist: WISHLIST.map((item, index) => ({
      id: `w${index + 1}`,
      groupId: item.groupId || "g_xmas",
      createdAt: "2026-12-03T12:00:00.000Z",
      url: "",
      ...item,
    })),
    exclusions: [
      ...XMAS_EXCLUSIONS.map((rule) => ({ ...rule, groupId: "g_xmas" })),
      ...OFFICE_EXCLUSIONS.map((rule) => ({ ...rule, groupId: "g_office" })),
    ],
    messages,
    gifts: [
      { id: "gs1", groupId: "g_xmas", santaId: "u_rohan", status: "delivered", updatedAt: "2026-12-18T11:00:00.000Z" },
      { id: "gs2", groupId: "g_xmas", santaId: "u_meera", status: "shipped", updatedAt: "2026-12-17T15:20:00.000Z" },
      { id: "gs3", groupId: "g_xmas", santaId: "u_kabir", status: "bought", updatedAt: "2026-12-16T09:05:00.000Z" },
      { id: "gs4", groupId: "g_xmas", santaId: "u_zara", status: "not_started", updatedAt: "2026-12-12T19:20:00.000Z" },
      { id: "gs5", groupId: "g_xmas", santaId: "u_ava", status: "bought", updatedAt: "2026-12-16T18:45:00.000Z" },
      { id: "gs6", groupId: "g_xmas", santaId: "u_nikhil", status: "not_started", updatedAt: "2026-12-12T19:20:00.000Z" },
    ],
    notifications: [],
  };
}

export const DEMO_GROUP_IDS = { xmas: "g_xmas", office: "g_office" };