// prisma/seed-library.ts — загрузка библиотеки (Медицина)
// Запуск: npx tsx prisma/seed-library.ts
//
// ВАЖНО: заполнены только базовые термины, которые легко сверить.
// Остальные подтемы — каркас. Наполняй их из своих учебников через
// кнопку «+ Добавить термин» — так термины будут гарантированно верными.

import { PrismaClient } from '@prisma/client'
const prisma = new PrismaClient()

async function main() {
  // ── Область: Медицина ──────────────────────────────────────────────────
  const medicine = await prisma.domain.upsert({
    where: { slug: 'medicine' },
    update: {},
    create: { name: 'Медицина', slug: 'medicine', emoji: '🏥' },
  })

  // ── Подтемы ────────────────────────────────────────────────────────────
  const subtopics = [
    { name: 'Анатомия',            slug: 'anatomy',      emoji: '🦴' },
    { name: 'Клеточная биология',  slug: 'cell-biology', emoji: '🔬' },
    { name: 'Физиология',          slug: 'physiology',   emoji: '🫀' },
    { name: 'Биохимия',            slug: 'biochemistry', emoji: '🧪' },
    { name: 'Фармакология',        slug: 'pharmacology', emoji: '💊' },
    { name: 'Патология и симптомы', slug: 'pathology',    emoji: '🩺' },
    { name: 'Микробиология',       slug: 'microbiology', emoji: '🦠' },
    { name: 'Клиническое общение', slug: 'clinical',     emoji: '💬' },
    { name: 'Лабораторный иврит',  slug: 'lab',          emoji: '⚗️' },
  ]

  const subtopicMap: Record<string, number> = {}
  for (const s of subtopics) {
    // Проверяем нет ли уже такой подтемы
    let sub = await prisma.subtopic.findFirst({
      where: { domainId: medicine.id, slug: s.slug },
    })
    if (!sub) {
      sub = await prisma.subtopic.create({
        data: { domainId: medicine.id, name: s.name, slug: s.slug, emoji: s.emoji },
      })
    }
    subtopicMap[s.slug] = sub.id
  }

  // ── Термины (базовый набор для проверки) ─────────────────────────────────
  // Формат: [подтема, иврит, русский, транскрипция, тип]
  const items: [string, string, string, string, string][] = [
    // Анатомия
    ['anatomy', 'ראש',     'голова',    'рош',     'term'],
    ['anatomy', 'לב',      'сердце',    'лев',     'term'],
    ['anatomy', 'ריאות',   'лёгкие',    'реот',    'term'],
    ['anatomy', 'כבד',     'печень',    'кавед',   'term'],
    ['anatomy', 'כליות',   'почки',     'клайот',  'term'],
    ['anatomy', 'מוח',     'мозг',      'моах',    'term'],
    ['anatomy', 'עצם',     'кость',     'эцем',    'term'],
    ['anatomy', 'שריר',    'мышца',     'шрир',    'term'],
    ['anatomy', 'דם',      'кровь',     'дам',     'term'],
    ['anatomy', 'עור',     'кожа',      'ор',      'term'],
    ['anatomy', 'עין',     'глаз',      'аин',     'term'],
    ['anatomy', 'אוזן',    'ухо',       'озен',    'term'],
    ['anatomy', 'בטן',     'живот',     'бетен',   'term'],
    ['anatomy', 'גב',      'спина',     'гав',     'term'],
    ['anatomy', 'צוואר',   'шея',       'цавар',   'term'],
    ['anatomy', 'עצב',     'нерв',      'эцев',    'term'],
    ['anatomy', 'גיד',     'сухожилие', 'гид',     'term'],
    ['anatomy', 'קיבה',    'желудок',   'кева',    'term'],

    // Клеточная биология
    ['cell-biology', 'תא',        'клетка',            'та',        'term'],
    ['cell-biology', 'גרעין',     'ядро',              'гарин',     'term'],
    ['cell-biology', 'קרום התא',  'клеточная мембрана', 'крум hа-та', 'term'],
    ['cell-biology', 'חלבון',     'белок',             'хелбон',    'term'],
    ['cell-biology', 'חלוקת תא',  'деление клетки',     'халукат та', 'term'],

    // Клиническое общение
    ['clinical', 'איפה כואב?',          'где болит?',           'эйфо коэв?',         'phrase'],
    ['clinical', 'קח נשימה עמוקה',      'сделай глубокий вдох',  'ках нешима амука',   'phrase'],
    ['clinical', 'יש לך כאבים?',        'у тебя есть боли?',     'еш леха кеавим?',    'phrase'],
    ['clinical', 'מתי זה התחיל?',       'когда это началось?',   'матай зе hитхиль?',  'phrase'],
  ]

  let added = 0
  for (const [slug, hebrew, russian, transcription, type] of items) {
    const subtopicId = subtopicMap[slug]
    if (!subtopicId) continue

    const existing = await prisma.libraryItem.findFirst({
      where: { subtopicId, hebrew },
    })
    if (!existing) {
      await prisma.libraryItem.create({
        data: { subtopicId, hebrew, russian, transcription, type },
      })
      added++
    }
  }

  console.log('✅ Библиотека загружена!')
  console.log(`   Область: Медицина`)
  console.log(`   Подтем: ${subtopics.length}`)
  console.log(`   Добавлено терминов: ${added}`)
}

main()
  .catch(e => { console.error(e); process.exit(1) })
  .finally(() => prisma.$disconnect())
