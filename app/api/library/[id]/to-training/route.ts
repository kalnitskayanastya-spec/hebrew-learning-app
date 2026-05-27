import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// POST /api/library/[id]/to-training
// Копирует термин из библиотеки в личные карточки (таблица Word)
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const itemId = parseInt(id)

    const item = await prisma.libraryItem.findUnique({ where: { id: itemId } })
    if (!item) {
      return NextResponse.json({ error: 'Термин не найден' }, { status: 404 })
    }

    // Проверяем, нет ли уже такого слова в тренировке
    const existing = await prisma.word.findFirst({
      where: { hebrew: item.hebrew, russian: item.russian },
    })
    if (existing) {
      return NextResponse.json({ alreadyExists: true, word: existing })
    }

    // Создаём слово для тренировки
    const word = await prisma.word.create({
      data: {
        hebrew:        item.hebrew,
        russian:       item.russian,
        transcription: item.transcription,
        type:          'word',
        nextReviewAt:  new Date(),
      },
    })

    return NextResponse.json({ added: true, word }, { status: 201 })
  } catch (error) {
    console.error('Ошибка:', error)
    return NextResponse.json({ error: 'Ошибка сервера' }, { status: 500 })
  }
}
