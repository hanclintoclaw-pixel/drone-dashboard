import { useEffect, useMemo, useState } from 'react'
import type { ChangeEvent } from 'react'
import './App.css'

type UnitStatus = 'active' | 'standby' | 'offline' | 'repair' | 'destroyed'
type DamageLevel = 'none' | 'light' | 'moderate' | 'serious' | 'deadly' | 'destroyed'
type UnitType = 'vehicle' | 'ground-drone' | 'rotodrone' | 'vtol-drone' | 'walker' | 'crawler' | 'aquatic' | 'utility'

interface WeaponSystem {
  id: string
  name: string
  mount: string
  damageCode: string
  ammoType: string
  ammoLoaded: number
  ammoMax: number
  notes: string
}

interface DroneUnit {
  id: string
  name: string
  model: string
  type: UnitType
  role: string
  status: UnitStatus
  damage: DamageLevel
  handling: string
  speed: string
  accel: string
  body: string
  armor: string
  signature: string
  autonav: string
  pilot: string
  sensor: string
  cargo: string
  load: string
  weapons: WeaponSystem[]
  equipment: string[]
  notes: string
}

interface GearItem {
  id: string
  name: string
  qty: number
  category: string
  status: 'available' | 'loaded' | 'spent' | 'repair'
  notes: string
}

interface DashboardState {
  version: 1
  owner: string
  player: string
  campaign: string
  units: DroneUnit[]
  gear: GearItem[]
}

interface JsonPatchOperation {
  op: 'add' | 'remove' | 'replace'
  path: string
  value?: unknown
}

interface PersistIssuePayload {
  schemaVersion: 'shadowrun-minigame-persist/v1'
  appId: 'drone-dashboard'
  appName: string
  campaign: string
  createdAt: string
  sourceRepository: string
  localStorageKey: string
  authorization: {
    requiredAuthorAssociation: Array<'MEMBER' | 'OWNER' | 'COLLABORATOR'>
    fallback: string
  }
  summary: string
  canonicalTargets: string[]
  requestedChanges: Array<{
    type: 'patch_drone_dashboard_state'
    baseSnapshot: 'src/App.tsx seedState'
    format: 'json-patch/rfc6902'
    payload: JsonPatchOperation[]
  }>
}

const STORAGE_KEY = 'cindylou.sr3DroneDashboard.v1'
const PERSISTED_SNAPSHOT_KEY = 'cindylou.sr3DroneDashboard.lastSubmitted.v1'
const ISSUE_URL = 'https://github.com/hanclintoclaw-pixel/drone-dashboard/issues/new'
const SOURCE_REPOSITORY = 'hanclintoclaw-pixel/drone-dashboard'
const PREFILLED_ISSUE_URL_MAX_LENGTH = 7000

interface PersistIssueDraft {
  url: string
  attachment?: {
    filename: string
    content: string
  }
}

const statusLabels: Record<UnitStatus, string> = {
  active: 'ACTIVE',
  standby: 'STANDBY',
  offline: 'OFFLINE',
  repair: 'REPAIR',
  destroyed: 'DESTROYED',
}

const damageLabels: Record<DamageLevel, string> = {
  none: 'NO DAMAGE',
  light: 'LIGHT',
  moderate: 'MODERATE',
  serious: 'SERIOUS',
  deadly: 'DEADLY',
  destroyed: 'DESTROYED',
}

const damageOrder: DamageLevel[] = ['none', 'light', 'moderate', 'serious', 'deadly', 'destroyed']

const typeLabels: Record<UnitType, string> = {
  vehicle: 'Vehicle',
  'ground-drone': 'Ground drone',
  rotodrone: 'Rotodrone',
  'vtol-drone': 'VTOL drone',
  walker: 'Walker / anthroform',
  crawler: 'Crawler',
  aquatic: 'Aquatic',
  utility: 'Utility',
}

const seedState: DashboardState = {
  version: 1,
  owner: 'Curtis',
  player: 'Lee',
  campaign: 'Nashville Shadowrun',
  units: [
    {
      id: 'grandpa',
      name: 'Grandpa',
      model: 'Ford-Canada Bison RV (BusMod)',
      type: 'vehicle',
      role: 'Mobile base / rigger transport / decker platform',
      status: 'standby',
      damage: 'none',
      handling: '4/3',
      speed: '115',
      accel: '6',
      body: '4',
      armor: '4',
      signature: '3',
      autonav: '—',
      pilot: 'manual',
      sensor: 'vehicle suite',
      cargo: '67',
      load: '1918',
      weapons: [],
      equipment: [
        'Luxury mobile Matrix connection',
        'Hardened deck bay/workstation',
        'Dual data access points',
        'Telecom uplink + ECCM package',
        'Segmented rigger/decker internal network',
        'Morphing license plate',
      ],
      notes: 'Controls and captain chair modified for a 2-foot dwarf operator. Supports Mevin doing mobile Matrix work while Curtis drives/rigs.',
    },
    {
      id: 'belmont',
      name: 'Belmont',
      model: 'GM-Nissan Doberman',
      type: 'crawler',
      role: 'Armored ground combat support',
      status: 'standby',
      damage: 'none',
      handling: '3',
      speed: '70',
      accel: '8',
      body: '2',
      armor: '6',
      signature: '2',
      autonav: '0',
      pilot: '2',
      sensor: '1',
      cargo: '2',
      load: '550',
      weapons: [
        weapon('belmont-rifle', 'Rifle weapon kit', 'Weapon kit', 'by weapon', 'Regular', 30, 30, 'Smartlink II'),
        weapon('belmont-grenade', 'Grenade launcher kit', 'Weapon kit', 'by grenade', 'Mixed', 6, 6, 'Smartlink II'),
      ],
      equipment: ['Smartlink II', 'Rifle kit', 'Grenade launcher kit'],
      notes: 'Durable crawler for direct combat and area-denial support.',
    },
    {
      id: 'finisher',
      name: 'The Finisher',
      model: 'MCT-Nissan Roto-Drone',
      type: 'rotodrone',
      role: 'Aerial fire support',
      status: 'standby',
      damage: 'none',
      handling: '4',
      speed: '70',
      accel: '6',
      body: '2',
      armor: '0',
      signature: '4',
      autonav: '0',
      pilot: '1',
      sensor: '1',
      cargo: '4',
      load: '150',
      weapons: [weapon('finisher-smg', 'SMG kit', 'External hardpoint', 'by weapon', 'Regular', 32, 32, 'Smartlink II')],
      equipment: ['SMG kit', 'Smartlink II', 'External hardpoint'],
      notes: 'Rotating-wing drone for quick aerial threat response.',
    },
    {
      id: 'buzz',
      name: 'Buzz',
      model: 'Generic Surr Drone',
      type: 'vtol-drone',
      role: 'Recon / overwatch',
      status: 'active',
      damage: 'none',
      handling: '3',
      speed: '70',
      accel: '9',
      body: '1',
      armor: '0',
      signature: '5',
      autonav: '—',
      pilot: '1',
      sensor: '0',
      cargo: '0',
      load: '10',
      weapons: [],
      equipment: ['Low-light camera', 'Thermographic camera'],
      notes: 'Best backup if Curtis needs a cheap eye in the sky.',
    },
    {
      id: 'mr-clean',
      name: 'Mr. Clean',
      model: 'GMM Fix-It',
      type: 'crawler',
      role: 'Mechanical support / utility repair',
      status: 'standby',
      damage: 'none',
      handling: '4/4',
      speed: '10',
      accel: '2',
      body: '1',
      armor: '0',
      signature: '5',
      autonav: '0',
      pilot: '3',
      sensor: '1',
      cargo: '3',
      load: '170',
      weapons: [],
      equipment: ['Tool arms', 'Repair utility chassis'],
      notes: 'Non-combat mechanical support drone.',
    },
    {
      id: 'waddles',
      name: 'Waddles',
      model: 'Ares Felix SynthCat',
      type: 'walker',
      role: 'Tiny assistant / fetch-and-carry support',
      status: 'active',
      damage: 'none',
      handling: '—',
      speed: '15',
      accel: '—',
      body: '1',
      armor: '0',
      signature: '8',
      autonav: '—',
      pilot: '1',
      sensor: '1',
      cargo: '0',
      load: '5',
      weapons: [],
      equipment: ['Bipedal helper frame', 'Carry/hold/fetch support'],
      notes: 'Cindy Lou favorite. Non-combat helper that follows Curtis.',
    },
  ],
  gear: [
    gear('incendiary-grenades', 'Incendiary grenades', 6, 'Ammunition', 'available', 'Current on-hand count from dossier.'),
    gear('aquatic-knowsoft', 'Rating 3 aquatic filtration / marine life-support knowsoft', 1, 'Knowsoft', 'available', 'Useful for dolphin/hurricane-seal habitat work.'),
    gear('morphing-plate', 'Morphing license plate', 1, 'Vehicle mod', 'loaded', 'Installed on Grandpa.'),
  ],
}

function weapon(id: string, name: string, mount: string, damageCode: string, ammoType: string, ammoLoaded: number, ammoMax: number, notes = ''): WeaponSystem {
  return { id, name, mount, damageCode, ammoType, ammoLoaded, ammoMax, notes }
}

function gear(id: string, name: string, qty: number, category: string, status: GearItem['status'], notes: string): GearItem {
  return { id, name, qty, category, status, notes }
}

function loadState(): DashboardState {
  const stored = localStorage.getItem(STORAGE_KEY)
  if (!stored) return seedState
  try {
    const parsed = JSON.parse(stored) as DashboardState
    if (parsed.version !== 1 || !Array.isArray(parsed.units)) return seedState
    return parsed
  } catch {
    return seedState
  }
}

function downloadJson(data: DashboardState) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `curtis-drone-dashboard-${new Date().toISOString().slice(0, 10)}.json`
  link.click()
  URL.revokeObjectURL(url)
}

function snapshotOf(data: DashboardState) {
  return JSON.stringify(data)
}

function escapeJsonPointerSegment(segment: string) {
  return segment.replaceAll('~', '~0').replaceAll('/', '~1')
}

function joinJsonPointer(basePath: string, segment: string) {
  return `${basePath}/${escapeJsonPointerSegment(segment)}`
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value)
}

function valuesMatch(before: unknown, after: unknown) {
  return JSON.stringify(before) === JSON.stringify(after)
}

function buildJsonPatch(before: unknown, after: unknown, basePath = ''): JsonPatchOperation[] {
  if (valuesMatch(before, after)) return []

  if (Array.isArray(before) && Array.isArray(after)) {
    const operations: JsonPatchOperation[] = []
    const sharedLength = Math.min(before.length, after.length)

    for (let index = 0; index < sharedLength; index += 1) {
      operations.push(...buildJsonPatch(before[index], after[index], joinJsonPointer(basePath, String(index))))
    }
    for (let index = before.length - 1; index >= after.length; index -= 1) {
      operations.push({ op: 'remove', path: joinJsonPointer(basePath, String(index)) })
    }
    for (let index = sharedLength; index < after.length; index += 1) {
      operations.push({ op: 'add', path: joinJsonPointer(basePath, String(index)), value: after[index] })
    }
    return operations
  }

  if (isPlainObject(before) && isPlainObject(after)) {
    const operations: JsonPatchOperation[] = []
    const beforeKeys = new Set(Object.keys(before))
    const afterKeys = new Set(Object.keys(after))

    for (const key of beforeKeys) {
      if (!afterKeys.has(key)) {
        operations.push({ op: 'remove', path: joinJsonPointer(basePath, key) })
      }
    }
    for (const key of afterKeys) {
      const path = joinJsonPointer(basePath, key)
      if (!beforeKeys.has(key)) {
        operations.push({ op: 'add', path, value: after[key] })
      } else {
        operations.push(...buildJsonPatch(before[key], after[key], path))
      }
    }
    return operations
  }

  return [{ op: 'replace', path: basePath || '', value: after }]
}

function buildPersistSummary(data: DashboardState) {
  const activeCount = data.units.filter((unit) => unit.status === 'active').length
  const damagedCount = data.units.filter((unit) => unit.damage !== 'none' || unit.status === 'repair' || unit.status === 'destroyed').length
  const gearChanges = data.gear.filter((item) => item.status === 'spent' || item.status === 'repair').length
  return `${data.owner} drone dashboard update: ${activeCount} active unit(s), ${damagedCount} damaged/repair unit(s), ${gearChanges} spent/repair gear item(s).`
}

function buildPersistIssueBody(payload: PersistIssuePayload) {
  return `## Human summary\n\n${payload.summary}\n\n## Permission gate\n\nMaintainers/Cindy: do not apply this request unless the issue author's GitHub association is MEMBER, OWNER, or COLLABORATOR, or a repo member explicitly approves it in-thread.\n\n## Machine-readable request\n\n\`\`\`json\n${JSON.stringify(payload, null, 2)}\n\`\`\`\n`
}

function buildPersistAttachmentIssueBody(payload: PersistIssuePayload, filename: string) {
  return `## Human summary\n\n${payload.summary}\n\n## Permission gate\n\nMaintainers/Cindy: do not apply this request unless the issue author's GitHub association is MEMBER, OWNER, or COLLABORATOR, or a repo member explicitly approves it in-thread.\n\n## Machine-readable request\n\nThe full JSON request was too large for a prefilled GitHub Issue URL. Please attach the downloaded file to this issue before submitting it.\n\nExpected attachment: \`${filename}\`\n`
}

function buildPersistIssuePayload(data: DashboardState): PersistIssuePayload {
  return {
    schemaVersion: 'shadowrun-minigame-persist/v1',
    appId: 'drone-dashboard',
    appName: 'Curtis Drone Dashboard',
    campaign: data.campaign,
    createdAt: new Date().toISOString(),
    sourceRepository: SOURCE_REPOSITORY,
    localStorageKey: STORAGE_KEY,
    authorization: {
      requiredAuthorAssociation: ['MEMBER', 'OWNER', 'COLLABORATOR'],
      fallback: 'explicit approval from a repository member in this issue',
    },
    summary: buildPersistSummary(data),
    canonicalTargets: ['src/App.tsx seedState', 'campaign-wiki/Vehicles/README.md', 'campaign-wiki/Vehicles/*.md', 'campaign-wiki/Locations/Grandpa.md'],
    requestedChanges: [
      {
        type: 'patch_drone_dashboard_state',
        baseSnapshot: 'src/App.tsx seedState',
        format: 'json-patch/rfc6902',
        payload: buildJsonPatch(seedState, data),
      },
    ],
  }
}

function buildIssueUrl(title: string, body: string) {
  const params = new URLSearchParams({
    title,
    labels: 'minigame-persist,needs-review',
    body,
  })
  return `${ISSUE_URL}?${params.toString()}`
}

function buildPersistIssueDraft(data: DashboardState): PersistIssueDraft {
  const today = new Date().toISOString().slice(0, 10)
  const title = `Persist Curtis Drone Dashboard: ${today}`
  const payload = buildPersistIssuePayload(data)
  const prefilledUrl = buildIssueUrl(title, buildPersistIssueBody(payload))

  if (prefilledUrl.length <= PREFILLED_ISSUE_URL_MAX_LENGTH) {
    return { url: prefilledUrl }
  }

  const filename = `curtis-drone-dashboard-persist-request-${today}.json`
  return {
    url: buildIssueUrl(title, buildPersistAttachmentIssueBody(payload, filename)),
    attachment: {
      filename,
      content: `${JSON.stringify(payload, null, 2)}\n`,
    },
  }
}

function downloadTextFile(filename: string, content: string, type: string) {
  const blob = new Blob([content], { type })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}

function App() {
  const [data, setData] = useState<DashboardState>(() => loadState())
  const [selectedId, setSelectedId] = useState(data.units[0]?.id ?? '')
  const [tab, setTab] = useState<'roster' | 'ops' | 'gear' | 'data'>('roster')
  const [importError, setImportError] = useState('')
  const [persistNotice, setPersistNotice] = useState('')
  const [submittedSnapshot, setSubmittedSnapshot] = useState(() => localStorage.getItem(PERSISTED_SNAPSHOT_KEY) ?? snapshotOf(seedState))

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  }, [data])

  const currentSnapshot = useMemo(() => snapshotOf(data), [data])
  const hasUnsubmittedChanges = currentSnapshot !== submittedSnapshot
  const selected = data.units.find((unit) => unit.id === selectedId) ?? data.units[0]
  const activeUnits = data.units.filter((unit) => unit.status === 'active')
  const damagedUnits = data.units.filter((unit) => unit.damage !== 'none' || unit.status === 'repair' || unit.status === 'destroyed')

  useEffect(() => {
    if (!hasUnsubmittedChanges) return

    const warnBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault()
      event.returnValue = ''
    }
    window.addEventListener('beforeunload', warnBeforeUnload)
    return () => window.removeEventListener('beforeunload', warnBeforeUnload)
  }, [hasUnsubmittedChanges])

  function openPersistIssue() {
    const issueDraft = buildPersistIssueDraft(data)
    if (issueDraft.attachment) {
      downloadTextFile(issueDraft.attachment.filename, issueDraft.attachment.content, 'application/json')
      setPersistNotice(`Downloaded ${issueDraft.attachment.filename}. Attach it to the GitHub Issue before submitting.`)
    } else {
      setPersistNotice('Opened a GitHub Issue with the full JSON request prefilled.')
    }
    localStorage.setItem(PERSISTED_SNAPSHOT_KEY, currentSnapshot)
    setSubmittedSnapshot(currentSnapshot)
    window.open(issueDraft.url, '_blank', 'noopener,noreferrer')
  }

  function updateUnit(id: string, updates: Partial<DroneUnit>) {
    setData((current) => ({
      ...current,
      units: current.units.map((unit) => (unit.id === id ? { ...unit, ...updates } : unit)),
    }))
  }

  function updateWeapon(unitId: string, weaponId: string, updates: Partial<WeaponSystem>) {
    setData((current) => ({
      ...current,
      units: current.units.map((unit) =>
        unit.id === unitId
          ? { ...unit, weapons: unit.weapons.map((item) => (item.id === weaponId ? { ...item, ...updates } : item)) }
          : unit,
      ),
    }))
  }

  function updateGear(id: string, updates: Partial<GearItem>) {
    setData((current) => ({
      ...current,
      gear: current.gear.map((item) => (item.id === id ? { ...item, ...updates } : item)),
    }))
  }

  function addWeapon(unitId: string) {
    const id = `weapon-${Date.now()}`
    setData((current) => ({
      ...current,
      units: current.units.map((unit) =>
        unit.id === unitId
          ? { ...unit, weapons: [...unit.weapons, weapon(id, 'New weapon', 'Unassigned', 'by weapon', 'Regular', 0, 0)] }
          : unit,
      ),
    }))
  }

  function addGear() {
    const id = `gear-${Date.now()}`
    setData((current) => ({
      ...current,
      gear: [...current.gear, gear(id, 'New item', 1, 'General', 'available', '')],
    }))
  }

  function handleImport(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as DashboardState
        if (parsed.version !== 1 || !Array.isArray(parsed.units) || !Array.isArray(parsed.gear)) {
          throw new Error('Expected a Curtis SR3 dashboard export with version, units[], and gear[].')
        }
        setData(parsed)
        setSelectedId(parsed.units[0]?.id ?? '')
        setImportError('')
      } catch (error) {
        setImportError(error instanceof Error ? error.message : 'Import failed.')
      }
    }
    reader.readAsText(file)
  }

  return (
    <main className="shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">SR3 / Rigger 3 Revised</p>
          <h1>Curtis Drone Dashboard</h1>
          <p className="subtitle">Persistent session console for {data.owner} ({data.player}) · {data.campaign}</p>
        </div>
        <div className="system-card">
          <strong>{activeUnits.length}</strong>
          <span>active units</span>
          <small>local save online</small>
        </div>
      </header>

      <nav className="tabs" aria-label="Dashboard views">
        <button className={tab === 'roster' ? 'selected' : ''} onClick={() => setTab('roster')}>Roster</button>
        <button className={tab === 'ops' ? 'selected' : ''} onClick={() => setTab('ops')}>Active Ops</button>
        <button className={tab === 'gear' ? 'selected' : ''} onClick={() => setTab('gear')}>Gear</button>
        <button className={tab === 'data' ? 'selected' : ''} onClick={() => setTab('data')}>Import / Export</button>
      </nav>

      {tab === 'roster' && selected && (
        <section className="grid-layout">
          <aside className="panel roster-panel">
            <div className="panel-heading">
              <span>Unit manifest</span>
              <span>{data.units.length} units</span>
            </div>
            <div className="unit-list">
              {data.units.map((unit) => (
                <button
                  key={unit.id}
                  className={`unit-button ${selected.id === unit.id ? 'selected' : ''}`}
                  onClick={() => setSelectedId(unit.id)}
                >
                  <span>
                    <strong>{unit.name}</strong>
                    <small>{unit.model}</small>
                  </span>
                  <StatusPill status={unit.status} />
                </button>
              ))}
            </div>
          </aside>

          <UnitEditor unit={selected} onUpdate={(updates) => updateUnit(selected.id, updates)} onWeaponUpdate={updateWeapon} onAddWeapon={addWeapon} />
        </section>
      )}

      {tab === 'ops' && <OpsPanel units={data.units} damagedUnits={damagedUnits} />}
      {tab === 'gear' && <GearPanel gearItems={data.gear} onUpdate={updateGear} onAdd={addGear} />}
      {tab === 'data' && (
        <section className="panel data-panel">
          <h2>Persistent data</h2>
          <p>
            Changes auto-save in this browser. Use Persist Changes after a run to open a prefilled GitHub Issue for canonical repo/wiki updates.
          </p>
          <div className="persist-card">
            <div>
              <strong>{hasUnsubmittedChanges ? 'Unsubmitted global changes' : 'No unsubmitted global changes'}</strong>
              <p>Issues are requests, not automatic writes. Cindy will only act after verifying the issue author is a repo member/collaborator or has repo-member approval. Requests use a JSON Patch delta against the bundled seed state; oversized deltas download as an attachment file instead of being placed in the URL.</p>
            </div>
            <button onClick={openPersistIssue}>Persist Changes via GitHub Issue</button>
          </div>
          {persistNotice && <p className="notice">{persistNotice}</p>}
          <div className="button-row">
            <button onClick={() => downloadJson(data)}>Export JSON</button>
            <label className="file-button">
              Import JSON
              <input type="file" accept="application/json,.json" onChange={handleImport} />
            </label>
            <button className="danger" onClick={() => { setData(seedState); setSelectedId(seedState.units[0].id) }}>Reset to seed roster</button>
          </div>
          {importError && <p className="error">{importError}</p>}
          <pre className="schema-note">{`Core SR3 fields: H, Spd, Acc, B, Arm, Sig, Auto, Pilot, Sensor, Cargo, Load, damage level, weapon ammo.`}</pre>
        </section>
      )}
    </main>
  )
}

function UnitEditor({
  unit,
  onUpdate,
  onWeaponUpdate,
  onAddWeapon,
}: {
  unit: DroneUnit
  onUpdate: (updates: Partial<DroneUnit>) => void
  onWeaponUpdate: (unitId: string, weaponId: string, updates: Partial<WeaponSystem>) => void
  onAddWeapon: (unitId: string) => void
}) {
  const statRows = [
    ['Handling', 'handling'],
    ['Speed', 'speed'],
    ['Accel', 'accel'],
    ['Body', 'body'],
    ['Armor', 'armor'],
    ['Signature', 'signature'],
    ['Autonav', 'autonav'],
    ['Pilot', 'pilot'],
    ['Sensor', 'sensor'],
    ['Cargo', 'cargo'],
    ['Load', 'load'],
  ] as const

  return (
    <section className="panel detail-panel">
      <div className="detail-header">
        <div>
          <EditableText value={unit.name} onChange={(name) => onUpdate({ name })} className="unit-title" />
          <EditableText value={unit.model} onChange={(model) => onUpdate({ model })} className="unit-model" />
        </div>
        <div className="header-controls">
          <select value={unit.type} onChange={(event) => onUpdate({ type: event.target.value as UnitType })}>
            {Object.entries(typeLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
          <select value={unit.status} onChange={(event) => onUpdate({ status: event.target.value as UnitStatus })}>
            {Object.entries(statusLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </div>
      </div>

      <label className="field wide">
        <span>Role</span>
        <input value={unit.role} onChange={(event) => onUpdate({ role: event.target.value })} />
      </label>

      <div className="stat-grid">
        {statRows.map(([label, key]) => (
          <label key={key} className="stat-card">
            <span>{label}</span>
            <input value={unit[key]} onChange={(event) => onUpdate({ [key]: event.target.value })} />
          </label>
        ))}
      </div>

      <section className="subpanel">
        <div className="panel-heading">
          <span>SR3 vehicle damage</span>
          <span>{damageLabels[unit.damage]}</span>
        </div>
        <div className="damage-track">
          {damageOrder.map((level) => (
            <button key={level} className={unit.damage === level ? 'selected' : ''} onClick={() => onUpdate({ damage: level })}>
              {damageLabels[level]}
            </button>
          ))}
        </div>
      </section>

      <section className="subpanel">
        <div className="panel-heading">
          <span>Weapon systems</span>
          <button onClick={() => onAddWeapon(unit.id)}>Add weapon</button>
        </div>
        <div className="weapon-list">
          {unit.weapons.length === 0 && <p className="empty">No weapon systems mounted.</p>}
          {unit.weapons.map((item) => (
            <article className="weapon-card" key={item.id}>
              <EditableText value={item.name} onChange={(name) => onWeaponUpdate(unit.id, item.id, { name })} className="weapon-name" />
              <div className="weapon-fields">
                <label><span>Mount</span><input value={item.mount} onChange={(e) => onWeaponUpdate(unit.id, item.id, { mount: e.target.value })} /></label>
                <label><span>Damage code</span><input value={item.damageCode} onChange={(e) => onWeaponUpdate(unit.id, item.id, { damageCode: e.target.value })} /></label>
                <label><span>Ammo type</span><input value={item.ammoType} onChange={(e) => onWeaponUpdate(unit.id, item.id, { ammoType: e.target.value })} /></label>
                <label><span>Loaded</span><input type="number" min="0" value={item.ammoLoaded} onChange={(e) => onWeaponUpdate(unit.id, item.id, { ammoLoaded: Number(e.target.value) })} /></label>
                <label><span>Max</span><input type="number" min="0" value={item.ammoMax} onChange={(e) => onWeaponUpdate(unit.id, item.id, { ammoMax: Number(e.target.value) })} /></label>
              </div>
              <AmmoBar loaded={item.ammoLoaded} max={item.ammoMax} />
              <textarea value={item.notes} placeholder="Weapon notes" onChange={(e) => onWeaponUpdate(unit.id, item.id, { notes: e.target.value })} />
            </article>
          ))}
        </div>
      </section>

      <section className="subpanel two-column">
        <label>
          <span>Equipment / mods</span>
          <textarea value={unit.equipment.join('\n')} onChange={(event) => onUpdate({ equipment: event.target.value.split('\n').filter(Boolean) })} />
        </label>
        <label>
          <span>Notes</span>
          <textarea value={unit.notes} onChange={(event) => onUpdate({ notes: event.target.value })} />
        </label>
      </section>
    </section>
  )
}

function EditableText({ value, onChange, className }: { value: string; onChange: (value: string) => void; className?: string }) {
  return <input className={`editable-text ${className ?? ''}`} value={value} onChange={(event) => onChange(event.target.value)} />
}

function StatusPill({ status }: { status: UnitStatus }) {
  return <span className={`status-pill ${status}`}>{statusLabels[status]}</span>
}

function AmmoBar({ loaded, max }: { loaded: number; max: number }) {
  const pct = max > 0 ? Math.max(0, Math.min(100, (loaded / max) * 100)) : 0
  return (
    <div className="ammo-row">
      <span>{loaded}/{max}</span>
      <div className="ammo-bar"><div style={{ width: `${pct}%` }} /></div>
    </div>
  )
}

function OpsPanel({ units, damagedUnits }: { units: DroneUnit[]; damagedUnits: DroneUnit[] }) {
  const counts = useMemo(() => ({
    active: units.filter((unit) => unit.status === 'active').length,
    standby: units.filter((unit) => unit.status === 'standby').length,
    offline: units.filter((unit) => unit.status === 'offline').length,
    repair: units.filter((unit) => unit.status === 'repair').length,
  }), [units])

  return (
    <section className="ops-grid">
      <div className="panel metrics">
        {Object.entries(counts).map(([label, count]) => (
          <div className="metric" key={label}>
            <strong>{count}</strong>
            <span>{label}</span>
          </div>
        ))}
      </div>
      <div className="panel">
        <h2>Active units</h2>
        <div className="ops-list">
          {units.filter((unit) => unit.status === 'active').map((unit) => <OpsUnit key={unit.id} unit={unit} />)}
        </div>
      </div>
      <div className="panel">
        <h2>Damage / repair watch</h2>
        <div className="ops-list">
          {damagedUnits.length === 0 && <p className="empty">No damaged units logged.</p>}
          {damagedUnits.map((unit) => <OpsUnit key={unit.id} unit={unit} />)}
        </div>
      </div>
    </section>
  )
}

function OpsUnit({ unit }: { unit: DroneUnit }) {
  return (
    <article className="ops-unit">
      <div>
        <strong>{unit.name}</strong>
        <span>{unit.role}</span>
      </div>
      <div>
        <StatusPill status={unit.status} />
        <small>{damageLabels[unit.damage]}</small>
      </div>
    </article>
  )
}

function GearPanel({ gearItems, onUpdate, onAdd }: { gearItems: GearItem[]; onUpdate: (id: string, updates: Partial<GearItem>) => void; onAdd: () => void }) {
  return (
    <section className="panel">
      <div className="panel-heading">
        <span>Session gear and consumables</span>
        <button onClick={onAdd}>Add item</button>
      </div>
      <div className="gear-table">
        {gearItems.map((item) => (
          <article className="gear-row" key={item.id}>
            <input value={item.name} onChange={(event) => onUpdate(item.id, { name: event.target.value })} />
            <input value={item.category} onChange={(event) => onUpdate(item.id, { category: event.target.value })} />
            <input type="number" min="0" value={item.qty} onChange={(event) => onUpdate(item.id, { qty: Number(event.target.value) })} />
            <select value={item.status} onChange={(event) => onUpdate(item.id, { status: event.target.value as GearItem['status'] })}>
              <option value="available">Available</option>
              <option value="loaded">Loaded</option>
              <option value="spent">Spent</option>
              <option value="repair">Repair</option>
            </select>
            <input value={item.notes} onChange={(event) => onUpdate(item.id, { notes: event.target.value })} />
          </article>
        ))}
      </div>
    </section>
  )
}

export default App
