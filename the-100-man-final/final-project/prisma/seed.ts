import { PrismaClient } from '@prisma/client'

const db = new PrismaClient()

async function main() {
  console.log('🌱 Seeding database…')

  // Clean slate (safe for fresh dev databases).
  await db.workerJobRequest.deleteMany()
  await db.workerAvailability.deleteMany()
  await db.worker.deleteMany()

  const ismael = await db.worker.create({
    data: {
      name: 'Ismael Cruz',
      age: 44,
      experience:
        'Army infantry veteran with a disciplined, no-nonsense work ethic.' +
        ' Fifteen years running a printing press — precision and consistency under pressure.' +
        ' Warehouse manager for six years — inventory, logistics, and team coordination.' +
        ' Forklift certified with a clean safety record.' +
        ' Shows up on time, every time, and finishes the job.',
      bio: 'I spent years in the Army and in warehouses, so I know what "done right" means. You need a truck loaded, an office organized, or an extra pair of hands for the heavy stuff — that is what I do. Honest work, fair price, no excuses. Let\'s get it handled.',
      skills:
        'Moving & Lifting,Warehouse Work,Forklift Certified,Office Support,Bookkeeping,Driving,Handyman Help,Cleaning,Yard Work,Furniture Assembly,Inventory Management,General Labor',
      isActive: true,
    },
  })

  // Generate 15 availability slots within the next 30 days, each at 9:00 AM.
  const now = new Date()
  const slots: Date[] = []
  const usedDays = new Set<number>()

  while (slots.length < 15) {
    const dayOffset = 1 + Math.floor(Math.random() * 30) // 1–30 days ahead
    if (usedDays.has(dayOffset)) continue
    usedDays.add(dayOffset)

    const date = new Date(now)
    date.setDate(now.getDate() + dayOffset)
    date.setHours(9, 0, 0, 0)
    slots.push(date)
  }

  slots.sort((a, b) => a.getTime() - b.getTime())

  await db.workerAvailability.createMany({
    data: slots.map((startTime) => ({
      workerId: ismael.id,
      startTime,
      isBooked: false,
    })),
  })

  console.log(`✅ Seeded worker "${ismael.name}" with ${slots.length} availability slots.`)
}

main()
  .catch((error) => {
    console.error('❌ Seed failed:', error)
    process.exit(1)
  })
  .finally(async () => {
    await db.$disconnect()
  })
