'use client'
// app/words/[id]/edit/page.tsx — Редактирование слова

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { resizeImage } from '@/lib/image'

export default function EditWordPage() {
  const router = useRouter()
  const params = useParams()
  const id = params.id as string

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const [hebrew, setHebrew] = useState('')
  const [russian, setRussian] = useState('')
  const [transcription, setTranscription] = useState('')
  const [type, setType] = useState<'word' | 'verb'>('word')
  const [example, setExample] = useState('')
  const [imageData, setImageData] = useState<string | null>(null)

  // Загружаем слово
  useEffect(() => {
    fetch(`/api/words/${id}`).then(r => r.json()).then(w => {
      setHebrew(w.hebrew); setRussian(w.russian)
      setTranscription(w.transcription || ''); setType(w.type)
      setExample(w.example || ''); setImageData(w.imageData || null)
      setLoading(false)
    })
  }, [id])

  async function handleImage(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    const resized = await resizeImage(file)
    setImageData(resized)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    await fetch(`/api/words/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ hebrew, russian, type, transcription: transcription || null, example: example || null, imageData }),
    })
    router.push('/words')
    router.refresh()
  }

  if (loading) return <div className="flex items-center justify-center min-h-[60vh]"><p className="text-[#8A8F98]">Загружаем...</p></div>

  return (
    <div className="max-w-lg mx-auto px-4 py-8">
      <button onClick={() => router.push('/words')} className="text-[#2DA8A0] text-sm mb-4 hover:underline">← К списку слов</button>
      <h1 className="text-2xl font-bold text-[#222831] mb-6">Редактировать слово</h1>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-sm font-medium text-[#222831] mb-2">Тип</label>
          <div className="flex gap-2">
            <button type="button" onClick={() => setType('word')}
              className={`flex-1 py-2.5 rounded-xl border-2 text-sm font-medium transition-all ${type === 'word' ? 'bg-[#2DA8A0] border-[#2DA8A0] text-white' : 'bg-white border-[#ECECEC] text-[#8A8F98]'}`}>
              📖 Обычное слово
            </button>
            <button type="button" onClick={() => setType('verb')}
              className={`flex-1 py-2.5 rounded-xl border-2 text-sm font-medium transition-all ${type === 'verb' ? 'bg-[#2DA8A0] border-[#2DA8A0] text-white' : 'bg-white border-[#ECECEC] text-[#8A8F98]'}`}>
              🔤 Глагол
            </button>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-[#222831] mb-1">Слово на иврите <span className="text-red-500">*</span></label>
          <input type="text" dir="rtl" required value={hebrew} onChange={e => setHebrew(e.target.value)}
            className="w-full border-2 border-[#ECECEC] rounded-xl px-4 py-3 text-xl hebrew focus:outline-none focus:border-[#2DA8A0]" />
        </div>

        <div>
          <label className="block text-sm font-medium text-[#222831] mb-1">Перевод <span className="text-red-500">*</span></label>
          <input type="text" required value={russian} onChange={e => setRussian(e.target.value)}
            className="w-full border-2 border-[#ECECEC] rounded-xl px-4 py-3 focus:outline-none focus:border-[#2DA8A0]" />
        </div>

        <div>
          <label className="block text-sm font-medium text-[#222831] mb-1">Транскрипция</label>
          <input type="text" value={transcription} onChange={e => setTranscription(e.target.value)}
            className="w-full border-2 border-[#ECECEC] rounded-xl px-4 py-3 focus:outline-none focus:border-[#2DA8A0]" />
        </div>

        <div>
          <label className="block text-sm font-medium text-[#222831] mb-1">Картинка</label>
          {imageData ? (
            <div className="flex items-center gap-3">
              <img src={imageData} alt="" className="w-20 h-20 rounded-xl object-cover border border-[#ECECEC]" />
              <button type="button" onClick={() => setImageData(null)} className="text-sm text-red-500 hover:underline">Удалить картинку</button>
            </div>
          ) : (
            <label className="block border-2 border-dashed border-[#ECECEC] rounded-xl px-4 py-6 text-center cursor-pointer hover:border-[#2DA8A0] transition-colors">
              <span className="text-[#8A8F98] text-sm">📷 Загрузить картинку</span>
              <input type="file" accept="image/*" onChange={handleImage} className="hidden" />
            </label>
          )}
        </div>

        <div className="flex gap-3">
          <button type="button" onClick={() => router.push('/words')}
            className="flex-1 border-2 border-[#ECECEC] text-[#8A8F98] py-3 rounded-xl hover:bg-[#F5F5F0] transition-colors font-medium">
            Отмена
          </button>
          <button type="submit" disabled={saving || !hebrew || !russian}
            className="flex-1 bg-[#2DA8A0] text-white py-3 rounded-xl font-medium hover:bg-[#1F8F88] transition-colors disabled:opacity-40">
            {saving ? 'Сохраняем...' : 'Сохранить ✓'}
          </button>
        </div>
      </form>
    </div>
  )
}
