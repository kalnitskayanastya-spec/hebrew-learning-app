// app/stats/page.tsx — Статистика (Server Component, читает БД напрямую)

import { prisma } from '@/lib/prisma'
import Link from 'next/link'

// Ключ даты в формате ГГГГ-ММ-ДД (для группировки по дням)
function dateKey(d: Date | string): string {
  const date = new Date(d)
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`
}

export default async function StatsPage() {
  const [words, verbs, reviews] = await Promise.all([
    prisma.word.findMany(),
    prisma.verb.findMany(),
    prisma.reviewLog.findMany({ orderBy: { createdAt: 'asc' } }),
  ])

  // ── Статусы слов ─────────────────────────────────────────────────────────
  const byStatus = (s: string) => words.filter(w => w.status === s).length
  const learned  = byStatus('learned') + verbs.filter(v => v.status === 'learned').length
  const learning = words.filter(w => ['learning','reviewing','almost'].includes(w.status)).length
  const newW     = byStatus('new')
  const problem  = byStatus('problem')

  // ── Точность ───────────────────────────────────────────────────────────────
  const totalReviews = reviews.length
  const correctCount = reviews.filter(r => r.result === 'correct').length
  const accuracy = totalReviews > 0 ? Math.round((correctCount / totalReviews) * 100) : 0

  // ── Серия (сколько дней подряд занимаешься) ─────────────────────────────────
  const activeDays = new Set(reviews.map(r => dateKey(r.createdAt)))
  let streak = 0
  const cursor = new Date()
  if (!activeDays.has(dateKey(cursor))) cursor.setDate(cursor.getDate() - 1) // сегодня ещё не занималась — не обнуляем
  while (activeDays.has(dateKey(cursor))) {
    streak++
    cursor.setDate(cursor.getDate() - 1)
  }

  // ── Активность за 14 дней ───────────────────────────────────────────────────
  const days: { label: string; count: number }[] = []
  for (let i = 13; i >= 0; i--) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    const key = dateKey(d)
    const count = reviews.filter(r => dateKey(r.createdAt) === key).length
    days.push({ label: d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' }), count })
  }
  const maxCount = Math.max(1, ...days.map(d => d.count))

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-[#222831] mb-6">Статистика</h1>

      {/* Большие цифры */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        <BigStat value={learned}  label="Выучено"     color="text-[#34C759]" emoji="✅" />
        <BigStat value={streak}   label="Дней подряд" color="text-[#F2A65A]" emoji="🔥" />
        <BigStat value={`${accuracy}%`} label="Точность" color="text-[#2DA8A0]" emoji="🎯" />
        <BigStat value={totalReviews}   label="Всего ответов" color="text-[#222831]" emoji="📊" />
      </div>

      {/* По статусам */}
      <div className="bg-white rounded-2xl border border-[#ECECEC] p-6 mb-6">
        <h2 className="font-semibold text-[#222831] mb-4">Слова по статусам</h2>
        <div className="space-y-3">
          <StatusBar label="Выучено"     count={byStatus('learned')} total={words.length} color="bg-[#34C759]" />
          <StatusBar label="В процессе"  count={learning}            total={words.length} color="bg-[#2DA8A0]" />
          <StatusBar label="Новые"       count={newW}                total={words.length} color="bg-gray-300" />
          <StatusBar label="Проблемные"  count={problem}             total={words.length} color="bg-[#E8615C]" />
        </div>
      </div>

      {/* График активности */}
      <div className="bg-white rounded-2xl border border-[#ECECEC] p-6">
        <h2 className="font-semibold text-[#222831] mb-4">Активность за 14 дней</h2>
        {totalReviews === 0 ? (
          <div className="text-center py-8">
            <p className="text-[#8A8F98] mb-3">Пока нет тренировок</p>
            <Link href="/today" className="text-[#2DA8A0] hover:underline">Начать тренировку →</Link>
          </div>
        ) : (
          <div className="flex items-end justify-between gap-1 h-32">
            {days.map((d, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-1">
                <div className="w-full bg-[#F0FAFA] rounded-t-md relative flex items-end" style={{ height: '100%' }}>
                  <div className="w-full bg-[#2DA8A0] rounded-t-md transition-all" style={{ height: `${(d.count / maxCount) * 100}%` }}
                    title={`${d.count} ответов`} />
                </div>
                <span className="text-[9px] text-[#8A8F98] rotate-45 origin-left whitespace-nowrap mt-1">{d.label}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function BigStat({ value, label, color, emoji }: { value: number | string; label: string; color: string; emoji: string }) {
  return (
    <div className="bg-white rounded-2xl border border-[#ECECEC] p-5 text-center">
      <div className="text-2xl mb-1">{emoji}</div>
      <div className={`text-2xl font-bold ${color}`}>{value}</div>
      <div className="text-xs text-[#8A8F98] mt-0.5">{label}</div>
    </div>
  )
}

function StatusBar({ label, count, total, color }: { label: string; count: number; total: number; color: string }) {
  const pct = total > 0 ? Math.round((count / total) * 100) : 0
  return (
    <div>
      <div className="flex justify-between text-sm mb-1">
        <span className="text-[#222831]">{label}</span>
        <span className="text-[#8A8F98]">{count}</span>
      </div>
      <div className="h-2 bg-[#F5F5F0] rounded-full overflow-hidden">
        <div className={`h-full ${color} rounded-full transition-all`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}
