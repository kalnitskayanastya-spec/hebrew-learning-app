import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// GET /api/words/[id] — получить одно слово (для формы редактирования)
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const word = await prisma.word.findUnique({ where: { id: parseInt(id) } })
  if (!word) return NextResponse.json({ error: 'Не найдено' }, { status: 404 })
  return NextResponse.json(word)
}

// PATCH /api/words/[id] — изменить слово
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const word = await prisma.word.update({
      where: { id: parseInt(id) },
      data: {
        hebrew:        body.hebrew,
        russian:       body.russian,
        transcription: body.transcription ?? null,
        type:          body.type ?? 'word',
        example:       body.example ?? null,
        note:          body.note ?? null,
        imageData:     body.imageData ?? null,
      },
    })
    return NextResponse.json(word)
  } catch (error) {
    console.error('Ошибка:', error)
    return NextResponse.json({ error: 'Ошибка сервера' }, { status: 500 })
  }
}

// DELETE /api/words/[id] — удалить слово
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    // История ответов удалится автоматически (onDelete: Cascade в схеме)
    await prisma.word.delete({ where: { id: parseInt(id) } })
    return NextResponse.json({ deleted: true })
  } catch (error) {
    console.error('Ошибка:', error)
    return NextResponse.json({ error: 'Ошибка сервера' }, { status: 500 })
  }
}
