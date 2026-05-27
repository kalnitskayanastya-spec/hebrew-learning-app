'use client'
// app/library/add/page.tsx — Добавить термин в библиотеку

import { useState, useEffect, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'

interface Subtopic { id: number; name: string; emoji: string }
interface Domain   { id: number; name: string; emoji: string; subtopics: Subtopic[] }

function AddForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const presetSubtopicId = searchParams.get('subtopicId')

  const [domains, setDomains] = useState<Domain[]>([])
  const [subtopicId, setSubtopicId] = useState(presetSubtopicId || '')
  const [hebrew, setHebrew] = useState('')
  const [russian, setRussian] = useState('')
  const [transcription, setTranscription] = useState('')
  const [type, setType] = useState<'term' | 'phrase'>('term')
  const [loading, setLoading] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    fetch('/api/library').then(r => r.json()).then(setDomains)
  }, [])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await fetch('/api/library', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subtopicId, hebrew, russian, transcription: transcription || null, type }),
      })
      if (res.ok) {
        // Очищаем поля чтобы добавить ещё, показываем галочку
        setSaved(true)
        setHebrew(''); setRussian(''); setTranscription('')
        setTimeout(() => setSaved(false), 1500)
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-lg mx-auto px-4 py-8">
      <button onClick={() => router.push('/library')} className="text-[#2DA8A0] text-sm mb-4 hover:underline">
        ← К библиотеке
      </button>
      <h1 className="text-2xl font-bold text-[#222831] mb-1">Добавить термин</h1>
      <p className="text-[#8A8F98] text-sm mb-6">Можно добавлять подряд — форма очищается после сохранения</p>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Подтема */}
        <div>
          <label className="block text-sm font-medium text-[#222831] mb-1">Подтема <span className="text-red-500">*</span></label>
          <select required value={subtopicId} onChange={e => setSubtopicId(e.target.value)}
            className="w-full border-2 border-[#ECECEC] rounded-xl px-4 py-3 focus:outline-none focus:border-[#2DA8A0] bg-white">
            <option value="">— выбери подтему —</option>
            {domains.map(d => (
              <optgroup key={d.id} label={`${d.emoji} ${d.name}`}>
                {d.subtopics.map(s => <option key={s.id} value={s.id}>{s.emoji} {s.name}</option>)}
              </optgroup>
            ))}
          </select>
        </div>

        {/* Тип */}
        <div>
          <label className="block text-sm font-medium text-[#222831] mb-2">Тип</label>
          <div className="flex gap-2">
            <button type="button" onClick={() => setType('term')}
              className={`flex-1 py-2.5 rounded-xl border-2 text-sm font-medium transition-all ${type === 'term' ? 'bg-[#2DA8A0] border-[#2DA8A0] text-white' : 'bg-white border-[#ECECEC] text-[#8A8F98]'}`}>
              📖 Термин
            </button>
            <button type="button" onClick={() => setType('phrase')}
              className={`flex-1 py-2.5 rounded-xl border-2 text-sm font-medium transition-all ${type === 'phrase' ? 'bg-[#2DA8A0] border-[#2DA8A0] text-white' : 'bg-white border-[#ECECEC] text-[#8A8F98]'}`}>
              💬 Выражение
            </button>
          </div>
        </div>

        {/* Иврит */}
        <div>
          <label className="block text-sm font-medium text-[#222831] mb-1">На иврите <span className="text-red-500">*</span></label>
          <input type="text" dir="rtl" required value={hebrew} onChange={e => setHebrew(e.target.value)}
            placeholder="..." className="w-full border-2 border-[#ECECEC] rounded-xl px-4 py-3 text-lg hebrew focus:outline-none focus:border-[#2DA8A0]" />
        </div>

        {/* Русский */}
        <div>
          <label className="block text-sm font-medium text-[#222831] mb-1">Перевод <span className="text-red-500">*</span></label>
          <input type="text" required value={russian} onChange={e => setRussian(e.target.value)}
            placeholder="перевод..." className="w-full border-2 border-[#ECECEC] rounded-xl px-4 py-3 focus:outline-none focus:border-[#2DA8A0]" />
        </div>

        {/* Транскрипция */}
        <div>
          <label className="block text-sm font-medium text-[#222831] mb-1">Транскрипция <span className="text-[#8A8F98] font-normal">(необязательно)</span></label>
          <input type="text" value={transcription} onChange={e => setTranscription(e.target.value)}
            placeholder="как читается..." className="w-full border-2 border-[#ECECEC] rounded-xl px-4 py-3 focus:outline-none focus:border-[#2DA8A0]" />
        </div>

        <button type="submit" disabled={loading || !subtopicId || !hebrew || !russian}
          className="w-full bg-[#2DA8A0] text-white py-3 rounded-xl font-medium hover:bg-[#1F8F88] transition-colors disabled:opacity-40">
          {loading ? 'Сохраняем...' : saved ? 'Добавлено ✓' : 'Добавить термин'}
        </button>
      </form>
    </div>
  )
}

export default function AddLibraryItemPage() {
  return (
    <Suspense fallback={<div className="text-center py-16 text-[#8A8F98]">Загрузка...</div>}>
      <AddForm />
    </Suspense>
  )
}
