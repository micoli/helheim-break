import { useEffect, useMemo, useState } from 'react'
import type { PropName } from '../shared/room/catalog.ts'
import { roomProblems } from '../shared/room/check.ts'
import { generateRoom, type RoomSize } from '../shared/room/generate.ts'
import { type RoomJson, roomSchema } from '../shared/room/schema.ts'
import { BOSS_FLOOR } from '../shared/world/fight.ts'
import { listRooms, loadRoom, saveRoom, shareDraft } from './api.ts'
import { BotTrial } from './BotTrial.tsx'
import { drawn, move, type Outcome, placed, remove, toggleCorner, turned } from './edits.ts'
import type { Selection } from './elements.ts'
import { GenerateFields } from './GenerateFields.tsx'
import { Inspector } from './Inspector.tsx'
import { MapCanvas } from './MapCanvas.tsx'
import { Problems } from './Problems.tsx'
import { PropPicker } from './PropPicker.tsx'
import { RoomFields } from './RoomFields.tsx'
import { Toolbar } from './Toolbar.tsx'
import { ToolPalette } from './ToolPalette.tsx'
import { TOOLS, type Tool } from './tools.ts'
import { useDraft } from './useDraft.ts'
import { useKeys } from './useKeys.ts'

const problemsIn = (json: RoomJson | null): string[] => {
  const parsed = roomSchema.safeParse(json)
  return parsed.success ? roomProblems(parsed.data) : parsed.error.issues.map(({ path, message }) => `${path.join('.')}: ${message}`)
}

export const Editor = () => {
  const draft = useDraft()
  const { json, load, change } = draft
  const [rooms, setRooms] = useState<string[]>([])
  const [opened, setOpened] = useState(0)
  const [tool, setTool] = useState<Tool>('select')
  const [model, setModel] = useState<PropName>('crate')
  const [selection, setSelection] = useState<Selection | null>(null)
  const [step, setStep] = useState(0.5)
  const [floor, setFloor] = useState(1)
  const [message, setMessage] = useState('')
  const problems = useMemo(() => problemsIn(json), [json])
  const sound = problems.length === 0

  const report = (work: Promise<unknown>, done = '') =>
    work.then(
      () => setMessage(done),
      (error) => setMessage(String(error)),
    )
  const fit = () => setOpened((count) => count + 1)
  const open = (id: string) =>
    report(
      loadRoom(id).then((room) => {
        load(room)
        if (room.kind === 'boss') setFloor(BOSS_FLOOR)
        setSelection(null)
        fit()
      }),
    )
  useEffect(() => {
    void report(
      listRooms().then((ids) => {
        setRooms(ids)
        return ids[0] ? open(ids.find((id) => id !== 'boss') ?? ids[0]) : undefined
      }),
    )
  }, [])

  const choose = (next: Tool) => {
    setTool(next)
    if (next !== 'select') setSelection(null)
  }
  // Undoing may take away what is selected.
  const travel = (go: () => void) => () => {
    go()
    setSelection(null)
  }
  const keep = (outcome: Outcome | null) => {
    if (!outcome) return
    change(outcome.json)
    setSelection(outcome.selection)
  }
  const save = () => {
    if (!json || !sound) return
    // Whoever saves a room here wants it as it is, generated or not.
    const kept = { ...json, edited: true }
    void report(
      saveRoom(kept).then(async () => {
        load(kept)
        setRooms(await listRooms())
      }),
      'Saved',
    )
  }
  const erase = () => {
    if (!json || !selection) return
    change(remove(json, selection))
    setSelection(null)
  }
  const generate = (size: RoomSize, seed: number) => {
    if (!json) return
    change(generateRoom(json.kind === 'boss' ? 'room-new' : json.id, size, seed))
    setSelection(null)
    fit()
  }
  const tryOut = () => {
    if (!json) return
    // Opened at once, for the browser not to block it.
    const tab = window.open('', 'helheim-break-try')
    void report(
      shareDraft({ room: json, floor }).then(() => {
        if (tab) tab.location.href = '/?try'
      }),
    )
  }
  useKeys({
    ...Object.fromEntries(Object.entries(TOOLS).map(([name, { key }]) => [key, () => choose(name as Tool)])),
    escape: () => (selection ? setSelection(null) : setTool('select')),
    delete: erase,
    backspace: erase,
    ' ': () => json && selection && change(turned(json, selection, Math.PI / 8)),
    'mod+z': travel(draft.undo),
    'mod+shift+z': travel(draft.redo),
    'mod+s': save,
  })

  if (!json) return <p>{message || 'Loading…'}</p>
  return (
    <div className="editor">
      <Toolbar
        json={json}
        rooms={rooms}
        dirty={draft.dirty}
        sound={sound}
        canUndo={draft.canUndo}
        canRedo={draft.canRedo}
        step={step}
        floor={floor}
        onOpen={(id) => (!draft.dirty || confirm('Drop the unsaved changes?')) && open(id)}
        onSave={save}
        onUndo={travel(draft.undo)}
        onRedo={travel(draft.redo)}
        onStep={setStep}
        onFloor={setFloor}
        onTry={tryOut}
      />
      <ToolPalette tool={tool} onTool={choose} />
      <main>
        <MapCanvas
          json={json}
          opened={opened}
          selection={selection}
          tool={tool}
          step={step}
          onSelect={setSelection}
          onMove={(dx, dy, part, continuing) => selection && change(move(json, selection, dx, dy, part), continuing)}
          onDraw={(a, b) => keep(drawn(json, tool, a, b))}
          onPlace={(at) => keep(placed(json, tool, at, model))}
          onCorner={(at) => selection && change(toggleCorner(json, selection, at))}
        />
      </main>
      <aside>
        {message && <p className="hint">{message}</p>}
        <Problems problems={problems} />
        {tool === 'prop' && !selection && <PropPicker model={model} onModel={setModel} />}
        {selection ? (
          <Inspector json={json} selection={selection} onChange={change} onRemove={erase} />
        ) : (
          <>
            <RoomFields json={json} onChange={change} />
            <GenerateFields onGenerate={generate} />
            <BotTrial json={json} floor={floor} sound={sound} />
          </>
        )}
      </aside>
    </div>
  )
}
