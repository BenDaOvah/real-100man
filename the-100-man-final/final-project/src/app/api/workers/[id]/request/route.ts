import { NextResponse } from 'next/server'
import { z } from 'zod'
import { db } from '@/lib/db'

const requestSchema = z.object({
  customerName: z.string().trim().min(2, 'Enter your full name.').max(200),
  customerEmail: z.string().trim().email('Enter a valid email address.').max(320),
  customerPhone: z.string().trim().min(7, 'Enter a valid phone number.').max(50),
  jobDescription: z
    .string()
    .trim()
    .min(12, 'Please share a few details about the job.')
    .max(4000),
  availabilityId: z.string().optional().nullable(),
})

// POST /api/workers/[id]/request — submit a job request against a worker.
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params

    const worker = await db.worker.findUnique({ where: { id } })
    if (!worker || !worker.isActive) {
      return NextResponse.json(
        { error: 'Worker not found.' },
        { status: 404 },
      )
    }

    const body = await request.json().catch(() => null)
    const parsed = requestSchema.safeParse(body)
    if (!parsed.success) {
      const message = parsed.error.issues[0]?.message ?? 'Invalid request.'
      return NextResponse.json({ error: message }, { status: 400 })
    }

    const { availabilityId, ...fields } = parsed.data

    // If an availability slot is provided, validate it belongs to this worker.
    let slot = null
    if (availabilityId) {
      slot = await db.workerAvailability.findFirst({
        where: { id: availabilityId, workerId: id },
      })
      if (!slot) {
        return NextResponse.json(
          { error: 'Selected time slot is not available.' },
          { status: 400 },
        )
      }
    }

    const jobRequest = await db.workerJobRequest.create({
      data: {
        workerId: id,
        availabilityId: slot?.id ?? null,
        customerName: fields.customerName,
        customerEmail: fields.customerEmail,
        customerPhone: fields.customerPhone,
        jobDescription: fields.jobDescription,
        status: 'pending',
      },
    })

    return NextResponse.json(
      { id: jobRequest.id, status: 'pending' },
      { status: 201 },
    )
  } catch (error) {
    console.error('[POST /api/workers/[id]/request]', error)
    return NextResponse.json(
      { error: 'Could not submit your request. Please try again.' },
      { status: 500 },
    )
  }
}
