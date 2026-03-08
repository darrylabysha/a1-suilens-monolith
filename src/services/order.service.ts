// src/services/order.service.ts
import { db } from '../db';
import { orders, lenses, notifications } from '../db/schema';
import { inventory } from "../db/schema"
import { and, eq, sql } from "drizzle-orm"

interface CreateOrderInput {
  customerName: string;
  customerEmail: string;
  branchCode: string;
  lensId: string;
  startDate: string;
  endDate: string;
}
export const OrderService = {
  async createOrder(input: CreateOrderInput) {
    return db.transaction(async (tx) => {

      const lens = await tx
        .select()
        .from(lenses)
        .where(eq(lenses.id, input.lensId));

      if (!lens[0]) {
        throw new Error("Lens not found");
      }

      // cek inventory
      const inv = await tx
        .select()
        .from(inventory)
        .where(
          and(
            eq(inventory.lensId, input.lensId),
            eq(inventory.branchCode, input.branchCode)
          )
        );

      if (!inv[0] || inv[0].availableQuantity <= 0) {
        throw new Error("Lens not available in this branch");
      }

      const start = new Date(input.startDate);
      const end = new Date(input.endDate);

      const days = Math.ceil(
        (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)
      );

      if (days <= 0) {
        throw new Error("End date must be after start date");
      }

      const totalPrice = (
        days * parseFloat(lens[0].dayPrice)
      ).toFixed(2);

      // reserve inventory
      await tx
        .update(inventory)
        .set({
          availableQuantity: sql`${inventory.availableQuantity} - 1`
        })
        .where(eq(inventory.id, inv[0].id));

      const [order] = await tx
        .insert(orders)
        .values({
          customerName: input.customerName,
          customerEmail: input.customerEmail,
          lensId: input.lensId,
          branchCode: input.branchCode,
          startDate: start,
          endDate: end,
          totalPrice
        })
        .returning();

      if (!order) {
        throw new Error("Failed to create order");
      }

      await tx.insert(notifications).values({
        orderId: order.id,
        type: "order_placed",
        recipient: input.customerEmail,
        message: `Hi ${input.customerName}, your rental order for ${lens[0].modelName} has been placed. Order ID: ${order.id}`
      });

      return order;
    });
  },

  async getOrderById(id: string) {
    const results = await db
      .select()
      .from(orders)
      .where(eq(orders.id, id));

    return results[0] || null;
  },

  async getAllOrders() {
    return db.select().from(orders);
  },

  async cancelOrder(id: string) {
  return db.transaction(async (tx) => {

    const order = await tx
      .select()
      .from(orders)
      .where(eq(orders.id, id))

    if (!order[0]) throw new Error("Order not found")

    await tx
      .update(orders)
      .set({ status: "cancelled" })
      .where(eq(orders.id, id))

    await tx
      .update(inventory)
      .set({
        availableQuantity: sql`${inventory.availableQuantity} + 1`
      })
      .where(
        and(
          eq(inventory.lensId, order[0].lensId),
          eq(inventory.branchCode, order[0].branchCode)
        )
      )

    return { status: "cancelled" }
  })
},
};
