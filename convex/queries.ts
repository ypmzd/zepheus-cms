import { query } from "./_generated/server";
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

// List all clients for the authenticated user
// Available as: api.queries.listClients OR api.queries.getMyClients
export const listClients = query({
  args: {},
  handler: async (ctx) => {
    const user = await authComponent.getAuthUser(ctx) as BetterAuthUser | null;
    if (!user) return [];

    return await ctx.db
      .query("clients")
      .withIndex("by_user", (q: any) => q.eq("userId", user._id))
      .collect();
  },
});

// Alias for listClients - use whichever name you prefer
export const getMyClients = listClients;

// Get a single client by ID (only if owned by user)
export const getClient = query({
  args: { id: v.id("clients") },
  handler: async (ctx, args) => {
    const user = await authComponent.getAuthUser(ctx) as BetterAuthUser | null;
    if (!user) return null;

    const item = await ctx.db.get(args.id);
    if (!item || item.userId !== user._id) return null;
    return item;
  },
});

// List all projects for the authenticated user
// Available as: api.queries.listProjects OR api.queries.getMyProjects
export const listProjects = query({
  args: {},
  handler: async (ctx) => {
    const user = await authComponent.getAuthUser(ctx) as BetterAuthUser | null;
    if (!user) return [];

    return await ctx.db
      .query("projects")
      .withIndex("by_user", (q: any) => q.eq("userId", user._id))
      .collect();
  },
});

// Alias for listProjects - use whichever name you prefer
export const getMyProjects = listProjects;

// Get a single project by ID (only if owned by user)
export const getProject = query({
  args: { id: v.id("projects") },
  handler: async (ctx, args) => {
    const user = await authComponent.getAuthUser(ctx) as BetterAuthUser | null;
    if (!user) return null;

    const item = await ctx.db.get(args.id);
    if (!item || item.userId !== user._id) return null;
    return item;
  },
});

// List all tasks for the authenticated user
// Available as: api.queries.listTasks OR api.queries.getMyTasks
export const listTasks = query({
  args: {},
  handler: async (ctx) => {
    const user = await authComponent.getAuthUser(ctx) as BetterAuthUser | null;
    if (!user) return [];

    return await ctx.db
      .query("tasks")
      .withIndex("by_user", (q: any) => q.eq("userId", user._id))
      .collect();
  },
});

// Alias for listTasks - use whichever name you prefer
export const getMyTasks = listTasks;

// Get a single task by ID (only if owned by user)
export const getTask = query({
  args: { id: v.id("tasks") },
  handler: async (ctx, args) => {
    const user = await authComponent.getAuthUser(ctx) as BetterAuthUser | null;
    if (!user) return null;

    const item = await ctx.db.get(args.id);
    if (!item || item.userId !== user._id) return null;
    return item;
  },
});

// List all invoices for the authenticated user
// Available as: api.queries.listInvoices OR api.queries.getMyInvoices
export const listInvoices = query({
  args: {},
  handler: async (ctx) => {
    const user = await authComponent.getAuthUser(ctx) as BetterAuthUser | null;
    if (!user) return [];

    return await ctx.db
      .query("invoices")
      .withIndex("by_user", (q: any) => q.eq("userId", user._id))
      .collect();
  },
});

// Alias for listInvoices - use whichever name you prefer
export const getMyInvoices = listInvoices;

// Get a single invoice by ID (only if owned by user)
export const getInvoice = query({
  args: { id: v.id("invoices") },
  handler: async (ctx, args) => {
    const user = await authComponent.getAuthUser(ctx) as BetterAuthUser | null;
    if (!user) return null;

    const item = await ctx.db.get(args.id);
    if (!item || item.userId !== user._id) return null;
    return item;
  },
});

// List all subscriptions for the authenticated user
// Available as: api.queries.listSubscriptions OR api.queries.getMySubscriptions
export const listSubscriptions = query({
  args: {},
  handler: async (ctx) => {
    const user = await authComponent.getAuthUser(ctx) as BetterAuthUser | null;
    if (!user) return [];

    return await ctx.db
      .query("subscriptions")
      .withIndex("by_user", (q: any) => q.eq("userId", user._id))
      .collect();
  },
});

// Alias for listSubscriptions - use whichever name you prefer
export const getMySubscriptions = listSubscriptions;

// Get a single subscription by ID (only if owned by user)
export const getSubscription = query({
  args: { id: v.id("subscriptions") },
  handler: async (ctx, args) => {
    const user = await authComponent.getAuthUser(ctx) as BetterAuthUser | null;
    if (!user) return null;

    const item = await ctx.db.get(args.id);
    if (!item || item.userId !== user._id) return null;
    return item;
  },
});

// List all couponUsage
export const listCouponUsage = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("couponUsage").collect();
  },
});

// Get a single couponUsage by ID
export const getCouponUsage = query({
  args: { id: v.id("couponUsage") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.id);
  },
});
