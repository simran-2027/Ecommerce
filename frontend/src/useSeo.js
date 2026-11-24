import { useEffect } from 'react'

const DEFAULT_TITLE = 'Kreya | Natural Wellness Store'
const DEFAULT_DESC = 'Kreya — pure honey, dry fruits, cold-pressed oils, herbal teas and spices. Natural wellness products delivered to your door.'

export default function useSeo(title, description) {
  useEffect(() => {
    document.title = title ? `${title} | Kreya` : DEFAULT_TITLE
    let meta = document.querySelector('meta[name="description"]')
    if (!meta) {
      meta = document.createElement('meta')
      meta.name = 'description'
      document.head.appendChild(meta)
    }
    meta.content = description || DEFAULT_DESC
  }, [title, description])
}

export { DEFAULT_TITLE, DEFAULT_DESC }
