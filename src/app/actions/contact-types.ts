export type ContactState = {
  ok: boolean;
  message: string;
};

export const initialContactState: ContactState = { ok: false, message: "" };

export const BUDGETS = ["100-200", "200-500", "500+"] as const;
export type Budget = (typeof BUDGETS)[number];
