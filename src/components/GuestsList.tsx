import React, { useEffect, useMemo, useState } from 'react'
import { collection, onSnapshot, orderBy, query, Timestamp } from 'firebase/firestore'
import { db } from '../firebase'
import { GuestCard } from './GuestCard'
import type { Guest } from './GuestCard'
import EditGuestModal from './EditGuestModal'
import ConfirmDialog from './ConfirmDialog'
import './guests.css'

type AttendanceFilter = 'all' | 'yes' | 'no'

function toDate(val: any): Date | null {
  if (!val) return null
  if (val instanceof Date) return val
  if ((val as Timestamp)?.toDate) return (val as Timestamp).toDate()
  // Try parse from string
  const d = new Date(val)
  return isNaN(d.getTime()) ? null : d
}

// Day filtering removed per request

export const GuestsList: React.FC = () => {
  const [rawGuests, setRawGuests] = useState<Guest[]>([])
  const [loading, setLoading] = useState(true)
  const [attFilter, setAttFilter] = useState<AttendanceFilter>('all')
  const [qStr, setQStr] = useState('')
  const [editing, setEditing] = useState<Guest | null>(null)
  const [confirmDel, setConfirmDel] = useState<Guest | null>(null)
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null)

  const notify = (type: 'success' | 'error', message: string) => {
    setToast({ type, message })
    window.clearTimeout((notify as any)._t)
    ;(notify as any)._t = window.setTimeout(() => setToast(null), 2600)
  }

  useEffect(() => {
    const q = query(collection(db, 'guests'), orderBy('createdAt', 'desc'))
    const unsub = onSnapshot(q, (snap) => {
      const list: Guest[] = snap.docs.map((d) => {
        const data = d.data() as any
        return {
          id: d.id,
          name: data.name ?? '—',
          attendance: data.attendance ?? null,
          createdAt: toDate(data.createdAt),
        }
      })
      setRawGuests(list)
      setLoading(false)
    })
    return () => unsub()
  }, [])

  const guests = useMemo(() => {
    return rawGuests
      .filter((g) => {
        if (attFilter === 'all') return true
        const val = (g.attendance || '').toLowerCase()
        if (attFilter === 'yes') return val === 'yes' || val === 'y' || val === 'да' || val === 'приду'
        if (attFilter === 'no') return val === 'no' || val === 'n' || val === 'нет' || val === 'не приду'
        return true
      })
      .filter((g) => (qStr.trim() ? g.name.toLowerCase().includes(qStr.trim().toLowerCase()) : true))
  }, [rawGuests, attFilter, qStr])

  const counts = useMemo(() => {
    const total = rawGuests.length
    let yes = 0
    let no = 0
    for (const g of rawGuests) {
      const val = (g.attendance || '').toLowerCase()
      if (val === 'yes' || val === 'y' || val === 'да' || val === 'приду') yes++
      else if (val === 'no' || val === 'n' || val === 'нет' || val === 'не приду') no++
    }
    return { total, yes, no }
  }, [rawGuests])

  return (
    <div className="guests-wrap">
      <h1 className="page-title">Список гостей</h1>
      <div className="subtle">Управляйте списком: фильтр по статусу и поиск.</div>

      <div className="toolbar">
        <div className="filters" role="toolbar" aria-label="Фильтры гостей">
          <div className="search-row">
            <input
              aria-label="Поиск по имени"
              className="search-input"
              placeholder="Поиск по имени..."
              value={qStr}
              onChange={(e) => setQStr(e.target.value)}
            />
          </div>

          <div className="segmented" role="group" aria-label="Фильтр по статусу">
            <button
              className={attFilter === 'all' ? 'seg-btn active' : 'seg-btn'}
              onClick={() => setAttFilter('all')}
            >
              Все <span className="count">{counts.total}</span>
            </button>
            <button
              className={attFilter === 'yes' ? 'seg-btn success active' : 'seg-btn success'}
              onClick={() => setAttFilter('yes')}
            >
              Придут <span className="count">{counts.yes}</span>
            </button>
            <button
              className={attFilter === 'no' ? 'seg-btn danger active' : 'seg-btn danger'}
              onClick={() => setAttFilter('no')}
            >
              Не придут <span className="count">{counts.no}</span>
            </button>
          </div>

          {/* Day filter removed */}
        </div>
        <div className="result-meta" aria-live="polite">
          Найдено: {guests.length}
        </div>
      </div>

      {loading ? (
        <div className="grid" aria-busy>
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="skeleton" />
          ))}
        </div>
      ) : guests.length === 0 ? (
        <div className="empty">Нет гостей по текущим фильтрам</div>
      ) : (
        <div className="grid" role="list">
          {guests.map((g) => (
            <GuestCard
              key={g.id}
              guest={g}
              onEdit={(guest) => setEditing(guest)}
              onDelete={(guest) => setConfirmDel(guest)}
            />
          ))}
        </div>
      )}

      {/* Modals */}
      <EditGuestModal
        open={!!editing}
        guest={editing}
        onClose={() => setEditing(null)}
        onResult={(ok, msg) => notify(ok ? 'success' : 'error', msg)}
      />
      <ConfirmDialog
        open={!!confirmDel}
        guest={confirmDel}
        onClose={() => setConfirmDel(null)}
        onResult={(ok, msg) => notify(ok ? 'success' : 'error', msg)}
      />

      {toast && (
        <div className={`toast ${toast.type === 'success' ? 'toast-success' : 'toast-error'}`} role="status" aria-live="polite">
          {toast.message}
        </div>
      )}
    </div>
  )
}

export default GuestsList
