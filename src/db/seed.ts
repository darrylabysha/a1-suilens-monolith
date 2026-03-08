import { db } from './index'
import { lenses, branches, inventory } from "./schema"

const seedLenses = [
  {
    modelName: 'Summilux-M 35mm f/1.4 ASPH.',
    manufacturerName: 'Leica',
    minFocalLength: 35,
    maxFocalLength: 35,
    maxAperture: '1.4',
    mountType: 'Leica M',
    dayPrice: '450000.00',
    weekendPrice: '750000.00',
    description: 'Lensa 35mm legendaris.'
  },
  {
    modelName: 'Art 24-70mm f/2.8 DG DN',
    manufacturerName: 'Sigma',
    minFocalLength: 24,
    maxFocalLength: 70,
    maxAperture: '2.8',
    mountType: 'Sony E',
    dayPrice: '200000.00',
    weekendPrice: '350000.00',
    description: 'Zoom standar profesional.'
  }
]

const seedBranches = [
  { code: "KB-JKT-S", name: "Kebayoran Baru", address: "Jakarta Selatan" },
  { code: "KB-JKT-E", name: "Jatinegara", address: "Jakarta Timur" },
  { code: "KB-JKT-N", name: "Kelapa Gading", address: "Jakarta Utara" }
]

async function seed() {

  console.log("Seeding lenses...")
  await db.insert(lenses).values(seedLenses)

  console.log("Seeding branches...")
  await db.insert(branches).values(seedBranches)

  const lensesData = await db.select().from(lenses)

  console.log("Seeding inventory...")

  await db.insert(inventory).values([
    {
      lensId: lensesData[0]!.id,
      branchCode: "KB-JKT-S",
      totalQuantity: 3,
      availableQuantity: 2
    },
    {
      lensId: lensesData[0]!.id,
      branchCode: "KB-JKT-N",
      totalQuantity: 1,
      availableQuantity: 0
    },
    {
      lensId: lensesData[1]!.id,
      branchCode: "KB-JKT-E",
      totalQuantity: 2,
      availableQuantity: 1
    }
  ])

  console.log("Seed complete")
  process.exit(0)
}

seed().catch((error) => {
  console.error(error)
  process.exit(1)
})