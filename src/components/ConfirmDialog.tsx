import React from 'react'
import { doc, deleteDoc } from 'firebase/firestore'
import { db } from '../firebase'
import Modal from './Modal'
import type { Guest } from './GuestCard'

type Props = {
  open: boolean
  guest: Guest | null
  onClose: () => void
  onResult?: (ok: boolean, message: string) => void
}

export const ConfirmDialog: React.FC<Props> = ({ open, guest, onClose, onResult }) => {
  const onConfirm = async () => {
    if (!guest) return
    try {
      await deleteDoc(doc(db, 'guests', guest.id))
      onResult?.(true, 'Гость удалён')
      onClose()
    } catch (err) {
      console.error(err)
      onResult?.(false, 'Ошибка удаления')
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Удалить гостя?">
      <div style={{ display: 'grid', gap: 12 }}>
        <div>
          Вы уверены, что хотите удалить гостя «{guest?.name}»?
        </div>
        <div className="modal__actions">
          <button className="btn" onClick={onClose}>Отмена</button>
          <button className="btn btn-danger" onClick={onConfirm}>Удалить</button>
        </div>
      </div>
    </Modal>
  )
}

export default ConfirmDialog
