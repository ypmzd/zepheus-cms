import { mutation } from "./_generated/server";
import { v } from "convex/values";
import { authComponent } from "./auth";

// Type for Better Auth user (for TypeScript)
interface BetterAuthUser {
  _id: string;
  email: string;
  name?: string | null;
  image?: string | null;
  emailVerified?: boolean;
  createdAt: number;
  updatedAt: number;
}

// Create a new client
export const createClient = mutation({
  args: {
    name: v.string(),
    email: v.string(),
    phone: v.optional(v.string()),
    company: v.optional(v.string()),
    status: v.string(),
    notes: v.optional(v.string()),
    tags: v.array(v.string()),
  },
  handler: async (ctx, args) => {
    const user = await authComponent.getAuthUser(ctx) as BetterAuthUser | null;
    if (!user) throw new Error("Not authenticated");

    return await ctx.db.insert("clients", {
      userId: user._id,
      name: args.name,
      email: args.email,
      phone: args.phone,
      company: args.company,
      status: args.status,
      notes: args.notes,
      tags: args.tags,
    });
  },
});

// Update a client (only if owned by user)
export const updateClient = mutation({
  args: {
    id: v.id("clients"),
    name: v.optional(v.string()),
    email: v.optional(v.string()),
    phone: v.optional(v.optional(v.string())),
    company: v.optional(v.optional(v.string())),
    status: v.optional(v.string()),
    notes: v.optional(v.optional(v.string())),
    tags: v.optional(v.array(v.string())),
  },
  handler: async (ctx, args) => {
    const user = await authComponent.getAuthUser(ctx) as BetterAuthUser | null;
    if (!user) throw new Error("Not authenticated");

    const existing = await ctx.db.get(args.id);
    if (!existing || existing.userId !== user._id) {
      throw new Error("Not found or not authorized");
    }

    const { id, ...updates } = args;
    // Filter out undefined values
    const cleanUpdates = Object.fromEntries(
      Object.entries(updates).filter(([_, v]) => v !== undefined)
    );

    await ctx.db.patch(args.id, cleanUpdates);
    return args.id;
  },
});

// Delete a client (only if owned by user)
export const deleteClient = mutation({
  args: { id: v.id("clients") },
  handler: async (ctx, args) => {
    const user = await authComponent.getAuthUser(ctx) as BetterAuthUser | null;
    if (!user) throw new Error("Not authenticated");

    const existing = await ctx.db.get(args.id);
    if (!existing || existing.userId !== user._id) {
      throw new Error("Not found or not authorized");
    }

    await ctx.db.delete(args.id);
    return args.id;
  },
});

// Create a new project
export const createProject = mutation({
  args: {
    clientId: v.id("clients"),
    name: v.string(),
    description: v.optional(v.string()),
    status: v.string(),
    budget: v.optional(v.number()),
    startDate: v.optional(v.string()),
    dueDate: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const user = await authComponent.getAuthUser(ctx) as BetterAuthUser | null;
    if (!user) throw new Error("Not authenticated");

    return await ctx.db.insert("projects", {
      userId: user._id,
      clientId: args.clientId,
      name: args.name,
      description: args.description,
      status: args.status,
      budget: args.budget,
      startDate: args.startDate,
      dueDate: args.dueDate,
    });
  },
});

// Update a project (only if owned by user)
export const updateProject = mutation({
  args: {
    id: v.id("projects"),
    clientId: v.optional(v.id("clients")),
    name: v.optional(v.string()),
    description: v.optional(v.optional(v.string())),
    status: v.optional(v.string()),
    budget: v.optional(v.optional(v.number())),
    startDate: v.optional(v.optional(v.string())),
    dueDate: v.optional(v.optional(v.string())),
  },
  handler: async (ctx, args) => {
    const user = await authComponent.getAuthUser(ctx) as BetterAuthUser | null;
    if (!user) throw new Error("Not authenticated");

    const existing = await ctx.db.get(args.id);
    if (!existing || existing.userId !== user._id) {
      throw new Error("Not found or not authorized");
    }

    const { id, ...updates } = args;
    // Filter out undefined values
    const cleanUpdates = Object.fromEntries(
      Object.entries(updates).filter(([_, v]) => v !== undefined)
    );

    await ctx.db.patch(args.id, cleanUpdates);
    return args.id;
  },
});

// Delete a project (only if owned by user)
export const deleteProject = mutation({
  args: { id: v.id("projects") },
  handler: async (ctx, args) => {
    const user = await authComponent.getAuthUser(ctx) as BetterAuthUser | null;
    if (!user) throw new Error("Not authenticated");

    const existing = await ctx.db.get(args.id);
    if (!existing || existing.userId !== user._id) {
      throw new Error("Not found or not authorized");
    }

    await ctx.db.delete(args.id);
    return args.id;
  },
});

// Create a new task
export const createTask = mutation({
  args: {
    projectId: v.id("projects"),
    title: v.string(),
    description: v.optional(v.string()),
    status: v.string(),
    priority: v.string(),
    dueDate: v.optional(v.string()),
    completed: v.boolean(),
  },
  handler: async (ctx, args) => {
    const user = await authComponent.getAuthUser(ctx) as BetterAuthUser | null;
    if (!user) throw new Error("Not authenticated");

    return await ctx.db.insert("tasks", {
      userId: user._id,
      projectId: args.projectId,
      title: args.title,
      description: args.description,
      status: args.status,
      priority: args.priority,
      dueDate: args.dueDate,
      completed: args.completed,
    });
  },
});

// Update a task (only if owned by user)
export const updateTask = mutation({
  args: {
    id: v.id("tasks"),
    projectId: v.optional(v.id("projects")),
    title: v.optional(v.string()),
    description: v.optional(v.optional(v.string())),
    status: v.optional(v.string()),
    priority: v.optional(v.string()),
    dueDate: v.optional(v.optional(v.string())),
    completed: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const user = await authComponent.getAuthUser(ctx) as BetterAuthUser | null;
    if (!user) throw new Error("Not authenticated");

    const existing = await ctx.db.get(args.id);
    if (!existing || existing.userId !== user._id) {
      throw new Error("Not found or not authorized");
    }

    const { id, ...updates } = args;
    // Filter out undefined values
    const cleanUpdates = Object.fromEntries(
      Object.entries(updates).filter(([_, v]) => v !== undefined)
    );

    await ctx.db.patch(args.id, cleanUpdates);
    return args.id;
  },
});

// Delete a task (only if owned by user)
export const deleteTask = mutation({
  args: { id: v.id("tasks") },
  handler: async (ctx, args) => {
    const user = await authComponent.getAuthUser(ctx) as BetterAuthUser | null;
    if (!user) throw new Error("Not authenticated");

    const existing = await ctx.db.get(args.id);
    if (!existing || existing.userId !== user._id) {
      throw new Error("Not found or not authorized");
    }

    await ctx.db.delete(args.id);
    return args.id;
  },
});

// Create a new invoice
export const createInvoice = mutation({
  args: {
    clientId: v.id("clients"),
    projectId: v.id("projects"),
    invoiceNumber: v.string(),
    amount: v.number(),
    status: v.string(),
    dueDate: v.optional(v.string()),
    paidDate: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const user = await authComponent.getAuthUser(ctx) as BetterAuthUser | null;
    if (!user) throw new Error("Not authenticated");

    return await ctx.db.insert("invoices", {
      userId: user._id,
      clientId: args.clientId,
      projectId: args.projectId,
      invoiceNumber: args.invoiceNumber,
      amount: args.amount,
      status: args.status,
      dueDate: args.dueDate,
      paidDate: args.paidDate,
    });
  },
});

// Update a invoice (only if owned by user)
export const updateInvoice = mutation({
  args: {
    id: v.id("invoices"),
    clientId: v.optional(v.id("clients")),
    projectId: v.optional(v.id("projects")),
    invoiceNumber: v.optional(v.string()),
    amount: v.optional(v.number()),
    status: v.optional(v.string()),
    dueDate: v.optional(v.optional(v.string())),
    paidDate: v.optional(v.optional(v.string())),
  },
  handler: async (ctx, args) => {
    const user = await authComponent.getAuthUser(ctx) as BetterAuthUser | null;
    if (!user) throw new Error("Not authenticated");

    const existing = await ctx.db.get(args.id);
    if (!existing || existing.userId !== user._id) {
      throw new Error("Not found or not authorized");
    }

    const { id, ...updates } = args;
    // Filter out undefined values
    const cleanUpdates = Object.fromEntries(
      Object.entries(updates).filter(([_, v]) => v !== undefined)
    );

    await ctx.db.patch(args.id, cleanUpdates);
    return args.id;
  },
});

// Delete a invoice (only if owned by user)
export const deleteInvoice = mutation({
  args: { id: v.id("invoices") },
  handler: async (ctx, args) => {
    const user = await authComponent.getAuthUser(ctx) as BetterAuthUser | null;
    if (!user) throw new Error("Not authenticated");

    const existing = await ctx.db.get(args.id);
    if (!existing || existing.userId !== user._id) {
      throw new Error("Not found or not authorized");
    }

    await ctx.db.delete(args.id);
    return args.id;
  },
});

// Create a new subscription
export const createSubscription = mutation({
  args: {
    plan: v.string(),
    status: v.string(),
    couponCode: v.optional(v.string()),
    discountPercent: v.optional(v.number()),
    startDate: v.string(),
    endDate: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const user = await authComponent.getAuthUser(ctx) as BetterAuthUser | null;
    if (!user) throw new Error("Not authenticated");

    return await ctx.db.insert("subscriptions", {
      userId: user._id,
      plan: args.plan,
      status: args.status,
      couponCode: args.couponCode,
      discountPercent: args.discountPercent,
      startDate: args.startDate,
      endDate: args.endDate,
    });
  },
});

// Update a subscription (only if owned by user)
export const updateSubscription = mutation({
  args: {
    id: v.id("subscriptions"),
    plan: v.optional(v.string()),
    status: v.optional(v.string()),
    couponCode: v.optional(v.optional(v.string())),
    discountPercent: v.optional(v.optional(v.number())),
    startDate: v.optional(v.string()),
    endDate: v.optional(v.optional(v.string())),
  },
  handler: async (ctx, args) => {
    const user = await authComponent.getAuthUser(ctx) as BetterAuthUser | null;
    if (!user) throw new Error("Not authenticated");

    const existing = await ctx.db.get(args.id);
    if (!existing || existing.userId !== user._id) {
      throw new Error("Not found or not authorized");
    }

    const { id, ...updates } = args;
    // Filter out undefined values
    const cleanUpdates = Object.fromEntries(
      Object.entries(updates).filter(([_, v]) => v !== undefined)
    );

    await ctx.db.patch(args.id, cleanUpdates);
    return args.id;
  },
});

// Delete a subscription (only if owned by user)
export const deleteSubscription = mutation({
  args: { id: v.id("subscriptions") },
  handler: async (ctx, args) => {
    const user = await authComponent.getAuthUser(ctx) as BetterAuthUser | null;
    if (!user) throw new Error("Not authenticated");

    const existing = await ctx.db.get(args.id);
    if (!existing || existing.userId !== user._id) {
      throw new Error("Not found or not authorized");
    }

    await ctx.db.delete(args.id);
    return args.id;
  },
});

// Create a new couponUsage
export const createCouponUsage = mutation({
  args: {
    couponCode: v.string(),
    usedAt: v.string(),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("couponUsage", {
      couponCode: args.couponCode,
      usedAt: args.usedAt,
    });
  },
});

// Update a couponUsage
export const updateCouponUsage = mutation({
  args: {
    id: v.id("couponUsage"),
    couponCode: v.optional(v.string()),
    usedAt: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const { id, ...updates } = args;
    const cleanUpdates = Object.fromEntries(
      Object.entries(updates).filter(([_, v]) => v !== undefined)
    );
    await ctx.db.patch(args.id, cleanUpdates);
    return args.id;
  },
});

// Delete a couponUsage
export const deleteCouponUsage = mutation({
  args: { id: v.id("couponUsage") },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.id);
    return args.id;
  },
});
