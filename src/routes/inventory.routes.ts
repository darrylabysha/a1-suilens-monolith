import { Elysia } from "elysia"
import { db } from "../db"
import { inventory } from "../db/schema"
import { eq } from "drizzle-orm"

export const inventoryRoutes = new Elysia({
  prefix: "/api/inventory"
})
.get("/lenses/:lensId", async ({ params }) => {
  return db
    .select()
    .from(inventory)
    .where(eq(inventory.lensId, params.lensId))
})