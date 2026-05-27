'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { resizeImage } from '@/lib/image'

export default function AddWordPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [hebrew, setHebrew] = useState('')
  const [russian, setRussian] = useState('')
  const [transcription, setTranscription] = useState('')
  const [type, setType] = useState<'word' | 'verb'>('word')
  const [example, setExample] = useState('')
  const [imageData, setImageData] = useState<string | null>(null)

  async function handleImage(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const resized = await resizeImage(file)  // сжимаем
      setImageData(resized)
    } catch {
      setError('Не удалось загрузить картинку')
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/words', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          hebrew, russian, type,
          transcription: transcription || null,
          example: example || null,
          imageData,
        }),
      })
      if (!res.ok) throw new Error()
      router.push('/words')
      router.refresh()
    } catch {
      setError('Не удалось сохранить. Попробуй ещё раз.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-lg mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-[#222831] mb-1">Добавить слово</h1>
      <p className="text-[#8A8F98] text-sm mb-6">Новое слово или глагол для изучения</p>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Тип */}
        <div>
          <label className="block text-sm font-medium text-[#222831] mb-2">Тип слова</label>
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

        {/* Иврит */}
        <div>
          <label className="block text-sm font-medium text-[#222831] mb-1">Слово на иврите <span className="text-red-500">*</span></label>
          <input type="text" dir="rtl" required value={hebrew} onChange={e => setHebrew(e.target.value)}
            placeholder="הכנס מילה..." className="w-full border-2 border-[#ECECEC] rounded-xl px-4 py-3 text-xl hebrew focus:outline-none focus:border-[#2DA8A0]" />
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

        {/* Картинка */}
        <div>
          <label className="block text-sm font-medium text-[#222831] mb-1">Картинка <span className="text-[#8A8F98] font-normal">(необязательно)</span></label>
          {imageData ? (
            <div className="flex items-center gap-3">
              <img src={imageData} alt="" className="w-20 h-20 rounded-xl object-cover border border-[#ECECEC]" />
              <button type="button" onClick={() => setImageData(null)} className="text-sm text-red-500 hover:underline">
                Удалить картинку
              </button>
            </div>
          ) : (
            <label className="block border-2 border-dashed border-[#ECECEC] rounded-xl px-4 py-6 text-center cursor-pointer hover:border-[#2DA8A0] transition-colors">
              <span className="text-[#8A8F98] text-sm">📷 Нажми, чтобы загрузить картинку</span>
              <input type="file" accept="image/*" onChange={handleImage} className="hidden" />
            </label>
          )}
        </div>

        {error && <div className="bg-red-50 border border-red-200 text-red-600 rounded-xl px-4 py-3 text-sm">{error}</div>}

        <div className="flex gap-3">
          <button type="button" onClick={() => router.back()}
            className="flex-1 border-2 border-[#ECECEC] text-[#8A8F98] py-3 rounded-xl hover:bg-[#F5F5F0] transition-colors font-medium">
            Отмена
          </button>
          <button type="submit" disabled={loading || !hebrew || !russian}
            className="flex-1 bg-[#2DA8A0] text-white py-3 rounded-xl font-medium hover:bg-[#1F8F88] transition-colors disabled:opacity-40">
            {loading ? 'Сохраняем...' : 'Сохранить ✓'}
          </button>
        </div>
      </form>
    </div>
  )
}
