import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  measurements: defineTable({
    userId: v.string(),
    type: v.string(), // "start" or "end"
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
  }).index("by_user_type", ["userId", "type"]),

  dailyLogs: defineTable({
    userId: v.string(),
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
  }).index("by_user_day", ["userId", "day"]),
});
