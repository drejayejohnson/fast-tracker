import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

export const get = query({
  args: { type: v.string() },
  handler: async (ctx, { type }) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return null;
    const userId = identity.subject;
    return await ctx.db
      .query("measurements")
      .withIndex("by_user_type", (q) => q.eq("userId", userId).eq("type", type))
      .first();
  },
});

export const save = mutation({
  args: {
    type: v.string(),
    weight: v.optional(v.string()),
    neck: v.optional(v.string()),
    chest: v.optional(v.string()),
    waist: v.optional(v.string()),
    hips: v.optional(v.string()),
    bicep: v.optional(v.string()),
    tricep: v.optional(v.string()),
    wrist: v.optional(v.string()),
    thigh: v.optional(v.string()),
    knee: v.optional(v.string()),
    calf: v.optional(v.string()),
    ankle: v.optional(v.string()),
    energy: v.optional(v.string()),
    notes: v.optional(v.string()),
    recordedAt: v.string(),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");
    const userId = identity.subject;
    const existing = await ctx.db
      .query("measurements")
      .withIndex("by_user_type", (q) =>
        q.eq("userId", userId).eq("type", args.type)
      )
      .first();
    if (existing) {
      await ctx.db.replace(existing._id, { ...args, userId });
    } else {
      await ctx.db.insert("measurements", { ...args, userId });
    }
  },
});
