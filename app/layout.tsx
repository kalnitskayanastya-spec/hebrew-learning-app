import type { Metadata } from 'next'
import './globals.css'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Иврит — учим слова',
  description: 'Платформа для изучения иврита с интервальным повторением',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <body>
        <nav className="bg-white border-b border-[#ECECEC] sticky top-0 z-50 shadow-sm">
          <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
            <Link href="/" className="font-bold text-[#2DA8A0] text-lg hover:opacity-80 transition-opacity">
              🇮🇱 ивритский
            </Link>
            <div className="flex items-center gap-0.5 overflow-x-auto">
              <NavLink href="/"                     emoji="🏠" label="Главная" />
              <NavLink href="/words"                emoji="📚" label="Слова" />
              <NavLink href="/verbs"                emoji="🔤" label="Глаголы" />
              <NavLink href="/library"              emoji="📖" label="Библиотека" />
              <NavLink href="/today"                emoji="📅" label="Сегодня" />
              <NavLink href="/practice/flashcard"   emoji="🃏" label="Карточки" />
              <NavLink href="/practice/writing"     emoji="✍️" label="Написание" />
              <NavLink href="/practice/conjugation" emoji="📝" label="Спряжение" />
              <NavLink href="/sentences"            emoji="💬" label="Предложения" />
              <NavLink href="/stats"                emoji="📊" label="Статистика" />
            </div>
          </div>
        </nav>
        <main className="min-h-screen">{children}</main>
      </body>
    </html>
  )
}

function NavLink({ href, emoji, label }: { href: string; emoji: string; label: string }) {
  return (
    <Link href={href} className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-sm text-[#555] hover:bg-[#F5F5F0] hover:text-[#2DA8A0] transition-colors whitespace-nowrap">
      <span>{emoji}</span>
      <span className="hidden xl:block">{label}</span>
    </Link>
  )
}
