'use client'
// components/SpeakButton.tsx — Кнопка озвучки текста на иврите
//
// Использует встроенную в браузер функцию Web Speech API.
// Бесплатно, без ключей. На Mac иврит произносится из коробки.
//
// Как использовать в любом месте:
//   import SpeakButton from '@/components/SpeakButton'
//   <SpeakButton text={word.hebrew} />

import { useState } from 'react'

export default function SpeakButton({ text, size = 'md' }: {
  text: string
  size?: 'sm' | 'md' | 'lg'
}) {
  const [speaking, setSpeaking] = useState(false)

  function speak(e: React.MouseEvent) {
    e.stopPropagation()  // чтобы клик не «провалился» на родительский элемент

    // Проверяем поддержку браузером
    if (typeof window === 'undefined' || !window.speechSynthesis) {
      alert('Твой браузер не поддерживает озвучку. Попробуй Chrome.')
      return
    }

    // Останавливаем предыдущую озвучку
    window.speechSynthesis.cancel()

    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = 'he-IL'   // иврит (Израиль)
    utterance.rate = 0.85      // чуть медленнее для учёбы

    // Пробуем найти ивритский голос
    const voices = window.speechSynthesis.getVoices()
    const hebrewVoice = voices.find(v => v.lang.startsWith('he'))
    if (hebrewVoice) utterance.voice = hebrewVoice

    utterance.onstart = () => setSpeaking(true)
    utterance.onend   = () => setSpeaking(false)
    utterance.onerror = () => setSpeaking(false)

    window.speechSynthesis.speak(utterance)
  }

  const sizeClasses = {
    sm: 'w-7 h-7 text-sm',
    md: 'w-9 h-9 text-base',
    lg: 'w-11 h-11 text-lg',
  }[size]

  return (
    <button
      onClick={speak}
      title="Озвучить"
      className={`${sizeClasses} flex items-center justify-center rounded-full border transition-all flex-shrink-0 ${
        speaking
          ? 'bg-[#2DA8A0] border-[#2DA8A0] text-white animate-pulse'
          : 'bg-white border-[#ECECEC] text-[#2DA8A0] hover:border-[#2DA8A0] hover:bg-[#F0FAFA]'
      }`}
    >
      🔊
    </button>
  )
}
