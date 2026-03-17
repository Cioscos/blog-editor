import { useState, useRef, useEffect } from 'react'

interface TagInputProps {
  tags: string[]
  allTags: string[]
  onChange: (tags: string[]) => void
}

export default function TagInput({ tags, allTags, onChange }: TagInputProps) {
  const [input, setInput] = useState('')
  const [showSuggestions, setShowSuggestions] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const suggestions = allTags.filter((t) => !tags.includes(t) && t.includes(input.toLowerCase()))

  useEffect(() => {
    const handleClick = () => setShowSuggestions(false)
    document.addEventListener('click', handleClick)
    return () => document.removeEventListener('click', handleClick)
  }, [])

  const addTag = (tag: string) => {
    const normalized = tag.toLowerCase().trim()
    if (normalized && !tags.includes(normalized)) {
      onChange([...tags, normalized])
    }
    setInput('')
    setShowSuggestions(false)
  }

  const removeTag = (tag: string) => {
    onChange(tags.filter((t) => t !== tag))
  }

  return (
    <div className="relative" onClick={(e) => e.stopPropagation()}>
      <div className="flex flex-wrap gap-1.5 rounded-lg border border-white/10 bg-bg-primary px-2 py-1.5">
        {tags.map((tag) => (
          <span
            key={tag}
            className="flex items-center gap-1 rounded bg-neon-cyan/15 px-2 py-0.5 text-xs text-neon-cyan"
          >
            {tag}
            <button
              onClick={() => removeTag(tag)}
              className="text-neon-cyan/60 transition hover:text-neon-cyan"
            >
              x
            </button>
          </span>
        ))}
        <input
          ref={inputRef}
          value={input}
          onChange={(e) => {
            setInput(e.target.value)
            setShowSuggestions(true)
          }}
          onFocus={() => setShowSuggestions(true)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault()
              addTag(input)
            } else if (e.key === 'Backspace' && !input && tags.length > 0) {
              removeTag(tags[tags.length - 1])
            }
          }}
          placeholder={tags.length === 0 ? 'Add tags...' : ''}
          className="min-w-[60px] flex-1 bg-transparent text-xs text-text-primary outline-none placeholder:text-text-secondary/50"
        />
      </div>
      {showSuggestions && suggestions.length > 0 && (
        <div className="absolute z-10 mt-1 max-h-32 w-full overflow-y-auto rounded-lg border border-white/10 bg-bg-secondary shadow-lg">
          {suggestions.map((tag) => (
            <button
              key={tag}
              onClick={() => addTag(tag)}
              className="block w-full px-3 py-1.5 text-left text-xs text-text-secondary transition hover:bg-white/5 hover:text-text-primary"
            >
              {tag}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
