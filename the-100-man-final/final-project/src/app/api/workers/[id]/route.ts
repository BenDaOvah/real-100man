import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET /api/workers/[id] — single worker by CUID with filtered future availability.
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params
    const now = new Date()

    const worker = await db.worker.findUnique({
      where: { id },
      include: {
        availability: {
          where: { startTime: { gte: now } },
          orderBy: { startTime: 'asc' },
        },
      },
    })

    if (!worker || !worker.isActive) {
      return NextResponse.json(
        { error: 'Worker not found.' },
        { status: 404 },
      )
    }

    return NextResponse.json(worker)
  } catch (error) {
    console.error('[GET /api/workers/[id]]', error)
    return NextResponse.json(
      { error: 'Failed to load worker.' },
      { status: 500 },
    )
  }
}
