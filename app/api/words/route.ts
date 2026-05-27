import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// GET /api/words            — все слова
// GET /api/words?due=today  — слова на сегодня
export async function GET(request: NextRequest) {
  const due = new URL(request.url).searchParams.get('due')

  if (due === 'today') {
    const endOfDay = new Date()
    endOfDay.setHours(23, 59, 59, 999)
    const words = await prisma.word.findMany({
      where: { nextReviewAt: { lte: endOfDay } },
      orderBy: { nextReviewAt: 'asc' },
    })
    return NextResponse.json(words)
  }

  const words = await prisma.word.findMany({ orderBy: { createdAt: 'desc' } })
  return NextResponse.json(words)
}

// POST /api/words — создать слово (теперь с картинкой)
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    if (!body.hebrew || !body.russian) {
      return NextResponse.json({ error: 'hebrew и russian обязательны' }, { status: 400 })
    }
    const word = await prisma.word.create({
      data: {
        hebrew:        body.hebrew,
        russian:       body.russian,
        transcription: body.transcription ?? null,
        example:       body.example       ?? null,
        note:          body.note          ?? null,
        type:          body.type          ?? 'word',
        imageData:     body.imageData     ?? null,   // ← картинка (base64)
        nextReviewAt:  new Date(),
      },
    })
    return NextResponse.json(word, { status: 201 })
  } catch (error) {
    console.error('Ошибка:', error)
    return NextResponse.json({ error: 'Ошибка сервера' }, { status: 500 })
  }
}
