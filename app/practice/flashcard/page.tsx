'use client'
// app/practice/flashcard/page.tsx — Карточки (теперь с картинкой и озвучкой)

import { useState, useEffect } from 'react'
import Link from 'next/link'
import SpeakButton from '@/components/SpeakButton'

interface Word {
  id: number; hebrew: string; russian: string; transcription: string | null
  example: string | null; imageData: string | null; status: string
}

type Phase = 'front' | 'back'

export default function FlashcardPage() {
  const [words, setWords] = useState<Word[]>([])
  const [index, setIndex] = useState(0)
  const [phase, setPhase] = useState<Phase>('front')
  const [loading, setLoading] = useState(true)
  const [done, setDone] = useState(false)
  const [correct, setCorrect] = useState(0)
  const [wrong, setWrong] = useState(0)

  useEffect(() => {
    fetch('/api/words?due=today').then(r => r.json()).then(data => { setWords(data); setLoading(false) })
  }, [])

  async function answer(result: 'correct' | 'wrong') {
    const word = words[index]
    await fetch(`/api/words/${word.id}/review`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ result, mode: 'flashcard' }),
    })
    if (result === 'correct') setCorrect(c => c + 1); else setWrong(w => w + 1)
    if (index + 1 >= words.length) setDone(true)
    else { setIndex(i => i + 1); setPhase('front') }
  }

  if (loading) return <C><p className="text-[#8A8F98]">Загружаем карточки...</p></C>

  if (words.length === 0) return (
    <C>
      <div className="text-5xl mb-4">🎉</div>
      <h2 className="text-xl font-bold text-[#222831] mb-2">Нечего повторять!</h2>
      <p className="text-[#8A8F98] mb-6">На сегодня все слова повторены.</p>
      <Link href="/" className="bg-[#2DA8A0] text-white px-6 py-3 rounded-xl hover:bg-[#1F8F88]">На главную</Link>
    </C>
  )

  if (done) {
    const total = correct + wrong
    const pct = total > 0 ? Math.round((correct / total) * 100) : 0
    return (
      <C>
        <div className="text-5xl mb-4">✅</div>
        <h2 className="text-2xl font-bold text-[#222831] mb-1">Сессия завершена!</h2>
        <p className="text-[#8A8F98] mb-8">Повторено {total} слов</p>
        <div className="flex gap-8 mb-8">
          <div className="text-center"><div className="text-3xl font-bold text-[#34C759]">{correct}</div><div className="text-sm text-[#8A8F98]">Знаю</div></div>
          <div className="text-center"><div className="text-3xl font-bold text-[#E8615C]">{wrong}</div><div className="text-sm text-[#8A8F98]">Не знаю</div></div>
          <div className="text-center"><div className="text-3xl font-bold text-[#2DA8A0]">{pct}%</div><div className="text-sm text-[#8A8F98]">Точность</div></div>
        </div>
        <div className="flex gap-3">
          <Link href="/" className="flex-1 border-2 border-[#ECECEC] text-[#222831] py-3 rounded-xl text-center hover:bg-[#F5F5F0]">На главную</Link>
          <button onClick={() => { setIndex(0); setPhase('front'); setCorrect(0); setWrong(0); setDone(false) }}
            className="flex-1 bg-[#2DA8A0] text-white py-3 rounded-xl hover:bg-[#1F8F88]">Ещё раз</button>
        </div>
      </C>
    )
  }

  const word = words[index]
  const progress = Math.round((index / words.length) * 100)

  return (
    <div className="max-w-lg mx-auto px-4 py-8">
      <div className="flex items-center gap-3 mb-8">
        <div className="flex-1 h-2 bg-[#ECECEC] rounded-full overflow-hidden">
          <div className="h-full bg-[#2DA8A0] rounded-full transition-all duration-300" style={{ width: `${progress}%` }} />
        </div>
        <span className="text-sm text-[#8A8F98] flex-shrink-0">{index + 1} / {words.length}</span>
      </div>

      <div className="bg-white rounded-2xl border border-[#ECECEC] shadow-sm p-8 mb-6 min-h-[240px] flex flex-col items-center justify-center text-center">
        {/* Картинка, если есть */}
        {word.imageData && (
          <img src={word.imageData} alt="" className="w-28 h-28 rounded-xl object-cover mb-4 border border-[#ECECEC]" />
        )}

        {phase === 'front' ? (
          <>
            <p className="text-xs text-[#8A8F98] uppercase tracking-wide mb-4">Переведи на русский</p>
            <div className="flex items-center gap-3">
              <p className="hebrew text-5xl font-medium" dir="rtl">{word.hebrew}</p>
              <SpeakButton text={word.hebrew} size="md" />
            </div>
            {word.transcription && <p className="text-[#8A8F98] mt-4">[{word.transcription}]</p>}
          </>
        ) : (
          <>
            <div className="flex items-center gap-2 mb-3">
              <p className="hebrew text-4xl font-medium" dir="rtl">{word.hebrew}</p>
              <SpeakButton text={word.hebrew} size="sm" />
            </div>
            <div className="w-10 h-px bg-[#ECECEC] mb-3" />
            <p className="text-2xl text-[#2DA8A0] font-semibold">{word.russian}</p>
            {word.transcription && <p className="text-[#8A8F98] mt-2 text-sm">[{word.transcription}]</p>}
            {word.example && <p className="text-[#8A8F98] mt-4 text-sm italic border-t border-[#ECECEC] pt-4 w-full">{word.example}</p>}
          </>
        )}
      </div>

      {phase === 'front' ? (
        <button onClick={() => setPhase('back')} className="w-full bg-[#2DA8A0] text-white py-4 rounded-xl font-medium hover:bg-[#1F8F88] text-lg">
          Показать перевод
        </button>
      ) : (
        <div className="flex gap-3">
          <button onClick={() => answer('wrong')} className="flex-1 bg-[#FFF0EF] border-2 border-[#E8615C]/30 text-[#E8615C] py-4 rounded-xl font-medium hover:bg-[#FFE4E3]">😕 Не знаю</button>
          <button onClick={() => answer('correct')} className="flex-1 bg-[#F0FFF4] border-2 border-[#34C759]/30 text-[#34C759] py-4 rounded-xl font-medium hover:bg-[#E0FFE8]">😊 Знаю!</button>
        </div>
      )}
    </div>
  )
}

function C({ children }: { children: React.ReactNode }) {
  return <div className="max-w-lg mx-auto px-4 py-16 text-center">{children}</div>
}
