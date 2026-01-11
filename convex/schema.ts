import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  // Better Auth tables (user, session, account, verification) are managed
  // automatically by the @convex-dev/better-auth component.

  // Application tables
  clients: defineTable({
    userId: v.string(),
    name: v.string(),
    email: v.string(),
    phone: v.optional(v.string()),
    company: v.optional(v.string()),
    status: v.string(),
    notes: v.optional(v.string()),
    tags: v.array(v.string()),
  })
    .index("by_user", ["userId"])
    .index("by_status", ["status"])
    .index("by_email", ["email"]),

  projects: defineTable({
    userId: v.string(),
    clientId: v.id("clients"),
    name: v.string(),
    description: v.optional(v.string()),
    status: v.string(),
    budget: v.optional(v.number()),
    startDate: v.optional(v.string()),
    dueDate: v.optional(v.string()),
  })
    .index("by_user", ["userId"])
    .index("by_status", ["status"])
    .index("by_clientId", ["clientId"]),

  tasks: defineTable({
    userId: v.string(),
    projectId: v.id("projects"),
    title: v.string(),
    description: v.optional(v.string()),
    status: v.string(),
    priority: v.string(),
    dueDate: v.optional(v.string()),
    completed: v.boolean(),
  })
    .index("by_user", ["userId"])
    .index("by_status", ["status"])
    .index("by_projectId", ["projectId"])
    .index("by_priority", ["priority"]),

  invoices: defineTable({
    userId: v.string(),
    clientId: v.id("clients"),
    projectId: v.id("projects"),
    invoiceNumber: v.string(),
    amount: v.number(),
    status: v.string(),
    dueDate: v.optional(v.string()),
    paidDate: v.optional(v.string()),
  })
    .index("by_user", ["userId"])
    .index("by_status", ["status"])
    .index("by_clientId", ["clientId"])
    .index("by_invoiceNumber", ["invoiceNumber"]),

  subscriptions: defineTable({
    userId: v.string(),
    plan: v.string(),
    status: v.string(),
    couponCode: v.optional(v.string()),
    discountPercent: v.optional(v.number()),
    startDate: v.string(),
    endDate: v.optional(v.string()),
  })
    .index("by_user", ["userId"])
    .index("by_status", ["status"])
    .index("by_plan", ["plan"]),

  couponUsage: defineTable({
    couponCode: v.string(),
    usedAt: v.string(),
  })
    .index("by_couponCode", ["couponCode"]),
});
