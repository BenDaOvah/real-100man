import { NextResponse } from 'next/server'
import { z } from 'zod'
import { db } from '@/lib/db'

const applicationSchema = z.object({
  fullName: z.string().trim().min(2, 'Enter your full name.').max(200),
  email: z.string().trim().email('Enter a valid email address.').max(320),
  phone: z.string().trim().min(7, 'Enter a valid phone number.').max(50),
  availability: z.string().trim().min(2, 'Tell us when you are available.').max(400),
  serviceCategories: z.array(z.string()).min(1, 'Select at least one skill.'),
  bio: z.string().trim().min(12, 'Share a few sentences about yourself.').max(2000),
})

// POST /api/applications — submit a worker application.
export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null)
    const parsed = applicationSchema.safeParse(body)
    if (!parsed.success) {
      const message = parsed.error.issues[0]?.message ?? 'Invalid request.'
      return NextResponse.json({ error: message }, { status: 400 })
    }

    const application = await db.workerApplication.create({
      data: {
        fullName: parsed.data.fullName,
        email: parsed.data.email,
        phone: parsed.data.phone,
        availability: parsed.data.availability,
        serviceCategories: parsed.data.serviceCategories.join(', '),
        bio: parsed.data.bio,
        status: 'new',
      },
    })

    return NextResponse.json(
      { id: application.id, status: 'new' },
      { status: 201 },
    )
  } catch (error) {
    console.error('[POST /api/applications]', error)
    return NextResponse.json(
      { error: 'Could not submit your application. Please try again.' },
      { status: 500 },
    )
  }
}
