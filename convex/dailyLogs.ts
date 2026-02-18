import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

export const getAll = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return {};
    const userId = identity.subject;
    const logs = await ctx.db
      .query("dailyLogs")
      .withIndex("by_user_day", (q) => q.eq("userId", userId))
      .collect();
    const map: Record<number, any> = {};
    logs.forEach((log) => { map[log.day] = log; });
    return map;
  },
});

export const save = mutation({
  args: {
    day: v.number(),
    weight: v.optional(v.string()),
    emotional: v.optional(v.string()),
    mental: v.optional(v.string()),
    physical: v.optional(v.string()),
    spiritual: v.optional(v.string()),
    gratitude: v.optional(v.string()),
    morning_notes: v.optional(v.string()),
    evening_notes: v.optional(v.string()),
    practices: v.optional(v.any()),
    savedAt: v.string(),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");
    const userId = identity.subject;
    const existing = await ctx.db
      .query("dailyLogs")
      .withIndex("by_user_day", (q) =>
        q.eq("userId", userId).eq("day", args.day)
      )
      .first();
    if (existing) {
      await ctx.db.replace(existing._id, { ...args, userId });
    } else {
      await ctx.db.insert("dailyLogs", { ...args, userId });
    }
  },
});

export const togglePractice = mutation({
  args: {
    day: v.number(),
    practiceId: v.string(),
  },
  handler: async (ctx, { day, practiceId }) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");
    const userId = identity.subject;
    const existing = await ctx.db
      .query("dailyLogs")
      .withIndex("by_user_day", (q) => q.eq("userId", userId).eq("day", day))
      .first();
    const practices = existing?.practices || {};
    const updated = { ...practices, [practiceId]: !practices[practiceId] };
    if (existing) {
      await ctx.db.patch(existing._id, { practices: updated, savedAt: new Date().toISOString() });
    } else {
      await ctx.db.insert("dailyLogs", {
        userId, day, practices: updated, savedAt: new Date().toISOString(),
      });
    }
  },
});
