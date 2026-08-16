import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET /api/workers — all active workers with future availability dates.
export async function GET() {
  try {
    const now = new Date()
    const workers = await db.worker.findMany({
      where: { isActive: true },
      include: {
        availability: {
          where: { startTime: { gte: now } },
          orderBy: { startTime: 'asc' },
        },
      },
      orderBy: { createdAt: 'asc' },
    })

    return NextResponse.json(workers)
  } catch (error) {
    console.error('[GET /api/workers]', error)
    return NextResponse.json(
      { error: 'Failed to load workers.' },
      { status: 500 },
    )
  }
}
