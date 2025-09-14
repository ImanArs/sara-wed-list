import React, { useEffect, useState } from 'react'
import { doc, updateDoc } from 'firebase/firestore'
import { db } from '../firebase'
import Modal from './Modal'
import type { Guest } from './GuestCard'
import './guests.css'

type Props = {
  open: boolean
  guest: Guest | null
  onClose: () => void
  onResult?: (ok: boolean, message: string) => void
}

export const EditGuestModal: React.FC<Props> = ({ open, guest, onClose, onResult }) => {
  const [name, setName] = useState('')
  const [attendance, setAttendance] = useState<string>('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (guest) {
      setName(guest.name || '')
      setAttendance(String(guest.attendance || ''))
    }
  }, [guest])

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!guest) return
    setSaving(true)
    try {
      const ref = doc(db, 'guests', guest.id)
      await updateDoc(ref, {
        name: name.trim(),
        attendance: attendance.trim() || null,
      })
      onResult?.(true, 'Изменения сохранены')
      onClose()
    } catch (err) {
      console.error(err)
      onResult?.(false, 'Ошибка сохранения')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Редактировать гостя">
      <form onSubmit={onSubmit} className="form">
        <label className="form__label">
          Имя
          <input className="form__input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Имя" required />
        </label>

        <label className="form__label">
          Статус
          <select className="form__input" value={attendance} onChange={(e) => setAttendance(e.target.value)}>
            <option value="">Неизвестно</option>
            <option value="yes">Придут</option>
            <option value="no">Не придут</option>
          </select>
        </label>

        <div className="modal__actions">
          <button type="button" className="btn" onClick={onClose} disabled={saving}>Отмена</button>
          <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Сохранение…' : 'Сохранить'}</button>
        </div>
      </form>
    </Modal>
  )
}

export default EditGuestModal
