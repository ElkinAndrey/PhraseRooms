import { useEffect } from 'react'

export function useTheme(id: 'home' | string, title: string) {
  useEffect(() => {
    const root = document.documentElement
    const icon = document.querySelector<HTMLLinkElement>('link[rel="icon"]')
    const color = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')
    const previous = {
      theme: root.dataset.theme,
      title: document.title,
      icon: icon?.href,
      color: color?.content,
    }

    root.dataset.theme = id
    document.title = title
    if (icon) icon.href = `${import.meta.env.BASE_URL}favicons/${id}.svg`
    if (color) {
      color.content = getComputedStyle(root).getPropertyValue('--theme-color').trim()
    }
    return () => {
      if (previous.theme) root.dataset.theme = previous.theme
      document.title = previous.title
      if (icon && previous.icon) icon.href = previous.icon
      if (color && previous.color) color.content = previous.color
    }
  }, [id, title])
}
