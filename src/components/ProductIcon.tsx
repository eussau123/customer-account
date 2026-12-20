/** Схематичные картинки по типу товара: фотографий в учебных данных нет. */
const shapes: Record<string, string> = {
  Труба: 'M10 34 34 10l8 8-24 24zM31 13l8 8',
  Отвод: 'M12 42V26c0-8 6-14 14-14h16v12H28c-3 0-4 1-4 4v14z',
  Тройник: 'M6 16h36v12H30v14H18V28H6z',
  Муфта: 'M10 14h8v4h12v-4h8v24h-8v-4H18v4h-8z',
  Заглушка: 'M10 14h28v8h-4v16H14V22h-4z',
  Клапан: 'M6 18h10l8 8 8-8h10v20H32l-8-8-8 8H6zM24 26V12M16 12h16',
}

export function ProductIcon({ name }: { name: string }) {
  const kind = Object.keys(shapes).find((key) => name.startsWith(key)) ?? 'Труба'
  return (
    <svg className="thumb" viewBox="0 0 48 48" aria-hidden="true">
      <path d={shapes[kind]} />
    </svg>
  )
}
