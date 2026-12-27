import { useEffect, useState } from 'react'
import { Button, Heading, SettingRow, Stack, Text } from '../design/index.ts'
import { DEFAULT_KEYS, isBindable, KEY_ACTIONS, type KeyAction, type Keys, loadKeys, saveKeys, withKey } from '../game/keys.ts'
import { T } from '../i18n/texts.ts'
import { KeySlot } from './KeySlot.tsx'
import { labelOf } from './keyLabels.ts'
import { useLayout } from './useLayout.ts'

interface Awaited {
  action: KeyAction
  slot: number
}

// Hidden by the style sheet on touch screens.
export const KeySettings = () => {
  const [keys, setKeys] = useState(loadKeys)
  const [awaited, setAwaited] = useState<Awaited | null>(null)
  const layout = useLayout()

  const change = (next: Keys) => {
    saveKeys(next)
    setKeys(next)
    setAwaited(null)
  }

  useEffect(() => {
    if (!awaited) return
    const { action, slot } = awaited
    const listening = new AbortController()
    const { signal } = listening
    const press = (event: KeyboardEvent) => {
      const { code, key, repeat } = event
      event.preventDefault()
      event.stopPropagation()
      if (repeat) return
      if (code === 'Escape') return setAwaited(null)
      if (code !== 'Backspace' && !isBindable(code)) return
      // Letting go of space would otherwise press the slot again.
      window.addEventListener('keyup', (released) => released.preventDefault(), { capture: true, once: true })
      change(code === 'Backspace' ? withKey(keys, action, slot, null) : withKey(keys, action, slot, code, key))
    }
    const cancel = () => setAwaited(null)
    window.addEventListener('keydown', press, { capture: true, signal })
    window.addEventListener('pointerdown', cancel, { signal })
    window.addEventListener('blur', cancel, { signal })
    return () => listening.abort()
  }, [awaited, keys])

  return (
    <Stack className="settings keys" gap={3}>
      <Heading>{T.keysTitle}</Heading>
      <Text tone="soft" size="small">
        {T.keysNote}
      </Text>
      {KEY_ACTIONS.map((action) => (
        <SettingRow key={action} label={T.keyActions[action]} frame="chamfer" stacked>
          <div className="key-slots">
            {keys.codes[action].map((code, slot) => (
              <KeySlot
                key={slot}
                action={T.keyActions[action]}
                slot={slot + 1}
                label={code && labelOf(code, keys, layout)}
                isAwaited={awaited?.action === action && awaited.slot === slot}
                onChoose={() => setAwaited({ action, slot })}
              />
            ))}
          </div>
        </SettingRow>
      ))}
      <Button look="tertiary" onClick={() => change(DEFAULT_KEYS)}>
        {T.resetKeys}
      </Button>
    </Stack>
  )
}
