// lib/image.ts — Сжатие картинки перед сохранением в базу
//
// Зачем: фото с телефона весит 3–5 МБ. Если хранить как есть, база
// быстро раздуется. Эта функция уменьшает картинку до 500px по большей
// стороне и сжимает в JPEG — получается ~50–100 КБ. Качества хватает
// для карточки.
//
// Работает только в браузере (использует canvas).

export function resizeImage(file: File, maxSize = 500): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = e => {
      const img = new Image()
      img.onload = () => {
        let { width, height } = img

        // Пропорционально уменьшаем большую сторону до maxSize
        if (width > height && width > maxSize) {
          height = Math.round((height * maxSize) / width)
          width = maxSize
        } else if (height > maxSize) {
          width = Math.round((width * maxSize) / height)
          height = maxSize
        }

        const canvas = document.createElement('canvas')
        canvas.width = width
        canvas.height = height
        const ctx = canvas.getContext('2d')
        ctx?.drawImage(img, 0, 0, width, height)

        // base64-строка картинки (data URL)
        resolve(canvas.toDataURL('image/jpeg', 0.8))
      }
      img.onerror = reject
      img.src = e.target?.result as string
    }
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}
