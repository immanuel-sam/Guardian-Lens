'use client'

import { useEffect, useState } from 'react'

export function SearchBar({ placeholder = 'Search...', onChange, delay = 350 }) {
  const [value, setValue] = useState('')
  useEffect(() => {
    const t = setTimeout(() => onChange?.(value), delay)
    return () => clearTimeout(t)
  }, [value, delay, onChange])

  return (
    <input
      aria-label="Search"
      className="input-field"
      placeholder={placeholder}
      value={value}
      onChange={(e) => setValue(e.target.value)}
    />
  )
}


