import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// GET /api/library                  → все области с подтемами (и счётчиками)
// GET /api/library?subtopicId=5     → термины конкретной подтемы
export async function GET(request: NextRequest) {
  const subtopicId = new URL(request.url).searchParams.get('subtopicId')

  if (subtopicId) {
    const items = await prisma.libraryItem.findMany({
      where: { subtopicId: parseInt(subtopicId) },
      orderBy: { createdAt: 'asc' },
    })
    return NextResponse.json(items)
  }

  const domains = await prisma.domain.findMany({
    include: {
      subtopics: {
        include: { _count: { select: { items: true } } },
        orderBy: { id: 'asc' },
      },
    },
    orderBy: { id: 'asc' },
  })
  return NextResponse.json(domains)
}

// POST /api/library — добавить новый термин в подтему
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    if (!body.subtopicId || !body.hebrew || !body.russian) {
      return NextResponse.json({ error: 'Заполни подтему, иврит и перевод' }, { status: 400 })
    }

    const item = await prisma.libraryItem.create({
      data: {
        subtopicId:    parseInt(body.subtopicId),
        hebrew:        body.hebrew,
        russian:       body.russian,
        transcription: body.transcription || null,
        type:          body.type || 'term',
        note:          body.note || null,
      },
    })

    return NextResponse.json(item, { status: 201 })
  } catch (error) {
    console.error('Ошибка:', error)
    return NextResponse.json({ error: 'Ошибка сервера' }, { status: 500 })
  }
}
