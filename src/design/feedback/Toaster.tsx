import { Toast as Radix } from 'radix-ui'
import { type ReactNode, useCallback, useRef, useState } from 'react'
import { type Notice, NotifyContext } from './notify.ts'
import styles from './Toast.module.css'
import { Toast } from './Toast.tsx'

interface Props {
  // Names the area where toasts appear.
  label: string
  closeLabel: string
  children: ReactNode
}

const MOST = 3
// Leaves time for the way out.
const LEAVING = 300

export const Toaster = ({ label, closeLabel, children }: Props) => {
  const [notices, setNotices] = useState<(Notice & { id: number })[]>([])
  const last = useRef(0)
  const notify = useCallback((notice: Notice) => {
    const id = ++last.current
    setNotices((current) => [...current, { ...notice, id }].slice(-MOST))
  }, [])
  const forget = (id: number) => setTimeout(() => setNotices((current) => current.filter((each) => each.id !== id)), LEAVING)

  return (
    <NotifyContext value={notify}>
      <Radix.Provider label={label} swipeDirection="up">
        {children}
        {notices.map(({ id, ...notice }) => (
          <Toast key={id} {...notice} closeLabel={closeLabel} onClose={() => forget(id)} />
        ))}
        <Radix.Viewport className={styles.viewport} />
      </Radix.Provider>
    </NotifyContext>
  )
}
