'use client'
// app/library/page.tsx — Библиотека терминов
// Три уровня: Области → Подтемы → Термины

import { useState, useEffect } from 'react'
import Link from 'next/link'
import SpeakButton from '@/components/SpeakButton'

interface Subtopic { id: number; name: string; emoji: string; _count: { items: number } }
interface Domain   { id: number; name: string; emoji: string; subtopics: Subtopic[] }
interface Item     { id: number; hebrew: string; russian: string; transcription: string | null; type: string }

export default function LibraryPage() {
  const [domains, setDomains]   = useState<Domain[]>([])
  const [loading, setLoading]   = useState(true)

  // Что сейчас открыто
  const [openDomain, setOpenDomain]     = useState<Domain | null>(null)
  const [openSubtopic, setOpenSubtopic] = useState<Subtopic | null>(null)
  const [items, setItems]               = useState<Item[]>([])
  const [itemsLoading, setItemsLoading] = useState(false)

  // Сообщение «добавлено в тренировку»
  const [toast, setToast] = useState('')

  useEffect(() => {
    fetch('/api/library').then(r => r.json()).then(data => { setDomains(data); setLoading(false) })
  }, [])

  async function openSub(sub: Subtopic) {
    setOpenSubtopic(sub)
    setItemsLoading(true)
    const res = await fetch(`/api/library?subtopicId=${sub.id}`)
    setItems(await res.json())
    setItemsLoading(false)
  }

  async function addToTraining(item: Item) {
    const res = await fetch(`/api/library/${item.id}/to-training`, { method: 'POST' })
    const data = await res.json()
    if (data.alreadyExists) setToast(`«${item.russian}» уже в тренировке`)
    else                    setToast(`«${item.russian}» добавлено в тренировку ✓`)
    setTimeout(() => setToast(''), 2500)
  }

  if (loading) return <div className="flex items-center justify-center min-h-[60vh]"><p className="text-[#8A8F98]">Загружаем...</p></div>

  // ── Уровень 3: Термины подтемы ──────────────────────────────────────────
  if (openSubtopic) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-8">
        <button onClick={() => setOpenSubtopic(null)} className="text-[#2DA8A0] text-sm mb-4 hover:underline">
          ← Назад к подтемам
        </button>
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-[#222831]">{openSubtopic.emoji} {openSubtopic.name}</h1>
          <Link href={`/library/add?subtopicId=${openSubtopic.id}`}
            className="bg-[#2DA8A0] text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-[#1F8F88]">
            + Добавить термин
          </Link>
        </div>

        {itemsLoading ? (
          <p className="text-[#8A8F98]">Загружаем...</p>
        ) : items.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-4xl mb-3">📝</div>
            <p className="text-[#8A8F98] mb-4">В этой подтеме пока нет терминов</p>
            <p className="text-sm text-[#8A8F98]">Добавь термины из своих учебников — так они будут точными</p>
            <Link href={`/library/add?subtopicId=${openSubtopic.id}`}
              className="inline-block mt-4 bg-[#2DA8A0] text-white px-5 py-2.5 rounded-xl text-sm font-medium hover:bg-[#1F8F88]">
              + Добавить первый термин
            </Link>
          </div>
        ) : (
          <div className="space-y-2">
            {items.map(item => (
              <div key={item.id} className="bg-white rounded-xl border border-[#ECECEC] px-4 py-3 flex items-center gap-3">
                <SpeakButton text={item.hebrew} size="sm" />
                <span className="hebrew text-lg font-medium text-right flex-shrink-0 min-w-[90px]" dir="rtl">{item.hebrew}</span>
                <div className="flex-1 min-w-0">
                  <div className="text-[#222831] truncate">{item.russian}</div>
                  {item.transcription && <div className="text-[#8A8F98] text-xs">[{item.transcription}]</div>}
                </div>
                {item.type === 'phrase' && <span className="text-xs px-2 py-0.5 rounded-full bg-blue-100 text-blue-600">фраза</span>}
                <button onClick={() => addToTraining(item)}
                  className="text-xs px-3 py-1.5 rounded-lg bg-[#F0FAFA] text-[#2DA8A0] hover:bg-[#2DA8A0] hover:text-white transition-colors flex-shrink-0 font-medium">
                  В тренировку
                </button>
              </div>
            ))}
          </div>
        )}

        {toast && <Toast message={toast} />}
      </div>
    )
  }

  // ── Уровень 2: Подтемы области ──────────────────────────────────────────
  if (openDomain) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-8">
        <button onClick={() => setOpenDomain(null)} className="text-[#2DA8A0] text-sm mb-4 hover:underline">
          ← Назад к областям
        </button>
        <h1 className="text-2xl font-bold text-[#222831] mb-6">{openDomain.emoji} {openDomain.name}</h1>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {openDomain.subtopics.map(sub => (
            <button key={sub.id} onClick={() => openSub(sub)}
              className="bg-white border border-[#ECECEC] rounded-xl p-5 text-left hover:border-[#2DA8A0] hover:shadow-sm transition-all group">
              <div className="text-3xl mb-2">{sub.emoji}</div>
              <div className="font-medium text-[#222831] group-hover:text-[#2DA8A0] transition-colors text-sm">{sub.name}</div>
              <div className="text-xs text-[#8A8F98] mt-1">{sub._count.items} терминов</div>
            </button>
          ))}
        </div>
      </div>
    )
  }

  // ── Уровень 1: Области ──────────────────────────────────────────────────
  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-[#222831] mb-1">Библиотека</h1>
      <p className="text-[#8A8F98] text-sm mb-6">Термины и выражения по областям. Листай, слушай, отправляй в тренировку.</p>

      {domains.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-[#8A8F98]">Библиотека пуста. Выполни:</p>
          <code className="block bg-gray-100 p-3 rounded-lg mt-2 text-sm">npx tsx prisma/seed-library.ts</code>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {domains.map(domain => {
            const totalItems = domain.subtopics.reduce((sum, s) => sum + s._count.items, 0)
            return (
              <button key={domain.id} onClick={() => setOpenDomain(domain)}
                className="bg-white border border-[#ECECEC] rounded-2xl p-6 text-left hover:border-[#2DA8A0] hover:shadow-sm transition-all group">
                <div className="text-4xl mb-3">{domain.emoji}</div>
                <div className="font-semibold text-[#222831] group-hover:text-[#2DA8A0] transition-colors text-lg">{domain.name}</div>
                <div className="text-xs text-[#8A8F98] mt-1">{domain.subtopics.length} подтем · {totalItems} терминов</div>
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

function Toast({ message }: { message: string }) {
  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-[#222831] text-white px-5 py-3 rounded-xl shadow-lg text-sm z-50">
      {message}
    </div>
  )
}
