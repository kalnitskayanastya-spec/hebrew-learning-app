# 🚀 Загрузка на GitHub

Проект уже готов и инициализирован как Git-репозиторий. Осталось загрузить на GitHub.

## Три простых команды

Открой терминал в папке проекта и выполни:

### 1️⃣ Добавь GitHub как remote

```bash
git remote add origin https://github.com/kalnitskayanastya-spec/hebrew-learning-app.git
```

### 2️⃣ Переименуй ветку на main (GitHub по умолчанию использует main)

```bash
git branch -M main
```

### 3️⃣ Загрузи всё на GitHub

```bash
git push -u origin main
```

---

## ✅ Готово!

После этого твой код будет на GitHub. Теперь любой:

**Может клонировать:**
```bash
git clone https://github.com/kalnitskayanastya-spec/hebrew-learning-app.git
cd hebrew-learning-app
npm install
npx prisma migrate dev --name init
npx tsx prisma/seed.ts
npx tsx prisma/seed-library.ts
npm run dev
```

**Ты можешь обновлять на своём компьютере:**
```bash
git pull  # все новые файлы загружены
npm install  # если добавились новые зависимости
npm run dev
```

---

## 🔄 Дальше (когда будешь менять код)

Каждый раз когда сделаешь что-то новое:

```bash
git add .
git commit -m "твоё описание что сделала"
git push
```

И всё автоматически на GitHub!

---

**Вот и всё.** Больше никакого копирования файлов. Только `git pull` 💙
