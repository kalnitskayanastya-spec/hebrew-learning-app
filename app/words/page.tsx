'use client'
// app/words/page.tsx — Мои слова (с датой, картинкой, озвучкой, ред./удалением)

import { useState, useEffect } from 'react'
import Link from 'next/link'
import SpeakButton from '@/components/SpeakButton'

interface Word {
  id: number; hebrew: string; russian: string; transcription: string | null
  type: string; status: string; imageData: string | null; createdAt: string
}

const STATUS_COLORS: Record<string, string> = {
  new: 'bg-gray-100 text-gray-500', learning: 'bg-blue-100 text-blue-600',
  reviewing: 'bg-orange-100 text-orange-600', almost: 'bg-lime-100 text-lime-700',
  learned: 'bg-green-100 text-green-700', problem: 'bg-red-100 text-red-600',
}
const STATUS_LABELS: Record<string, string> = {
  new: 'Новое', learning: 'Учится', reviewing: 'Повторяется',
  almost: 'Почти', learned: 'Выучено ✓', problem: 'Проблемное',
}

export default function WordsPage() {
  const [words, setWords] = useState<Word[]>([])
  const [loading, setLoading] = useState(true)
  const [deleting, setDeleting] = useState<number | null>(null)

  function load() {
    fetch('/api/words').then(r => r.json()).then(data => { setWords(data); setLoading(false) })
  }
  useEffect(() => { load() }, [])

  async function handleDelete(id: number, russian: string) {
    if (!confirm(`Удалить слово «${russian}»? Это нельзя отменить.`)) return
    setDeleting(id)
    await fetch(`/api/words/${id}`, { method: 'DELETE' })
    setWords(prev => prev.filter(w => w.id !== id))
    setDeleting(null)
  }

  if (loading) return <div className="flex items-center justify-center min-h-[60vh]"><p className="text-[#8A8F98]">Загружаем...</p></div>

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-[#222831]">Мои слова</h1>
          <p className="text-[#8A8F98] text-sm mt-0.5">{words.length} слов в базе</p>
        </div>
        <Link href="/words/add" className="bg-[#2DA8A0] text-white px-4 py-2.5 rounded-xl hover:bg-[#1F8F88] transition-colors text-sm font-medium">
          + Добавить
        </Link>
      </div>

      {words.length === 0 ? (
        <div className="text-center py-20">
          <div className="text-5xl mb-4">📚</div>
          <h2 className="text-lg font-semibold text-[#222831] mb-2">Слов пока нет</h2>
          <Link href="/words/add" className="text-[#2DA8A0] hover:underline">Добавить первые слова →</Link>
        </div>
      ) : (
        <div className="space-y-2">
          {words.map(word => (
            <div key={word.id} className="bg-white rounded-xl border border-[#ECECEC] px-3 py-3 flex items-center gap-3">
              {/* Озвучка */}
              <SpeakButton text={word.hebrew} size="sm" />

              {/* Картинка-миниатюра */}
              {word.imageData && (
                <img src={word.imageData} alt="" className="w-10 h-10 rounded-lg object-cover flex-shrink-0" />
              )}

              {/* Иврит */}
              <span className="hebrew text-lg font-medium text-right flex-shrink-0 min-w-[100px]" dir="rtl">{word.hebrew}</span>
              <span className="text-[#ECECEC]">—</span>

              {/* Перевод + дата */}
              <div className="flex-1 min-w-0">
                <div className="text-[#222831] truncate">{word.russian}</div>
                <div className="text-[#8A8F98] text-xs">
                  {word.transcription && <span>[{word.transcription}] · </span>}
                  добавлено {new Date(word.createdAt).toLocaleDateString('ru-RU')}
                </div>
              </div>

              {/* Теги */}
              <div className="hidden sm:flex items-center gap-1.5 flex-shrink-0">
                {word.type === 'verb' && <span className="text-xs px-2 py-0.5 rounded-full bg-purple-100 text-purple-700">глагол</span>}
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_COLORS[word.status] ?? 'bg-gray-100'}`}>
                  {STATUS_LABELS[word.status] ?? word.status}
                </span>
              </div>

              {/* Действия */}
              <div className="flex items-center gap-1 flex-shrink-0">
                <Link href={`/words/${word.id}/edit`} title="Редактировать"
                  className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-[#F5F5F0] text-[#8A8F98] hover:text-[#2DA8A0] transition-colors">
                  ✏️
                </Link>
                <button onClick={() => handleDelete(word.id, word.russian)} disabled={deleting === word.id} title="Удалить"
                  className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-red-50 text-[#8A8F98] hover:text-red-500 transition-colors disabled:opacity-40">
                  🗑️
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
