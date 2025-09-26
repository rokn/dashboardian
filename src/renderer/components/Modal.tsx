import React, { useEffect, useRef } from 'react'
import './Modal.css'
import { useTheme } from './ThemeProvider'

interface ModalProps {
  isOpen: boolean
  onClose: () => void
  title: string
  children: React.ReactNode
  width?: string
  height?: string
}

export function Modal({ isOpen, onClose, title, children, width = '600px', height = 'auto' }: ModalProps) {
  const { theme } = useTheme()
  const modalRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose()
      }
    }

    const handleClickOutside = (e: MouseEvent) => {
      if (modalRef.current && !modalRef.current.contains(e.target as Node)) {
        onClose()
      }
    }

    if (isOpen) {
      document.addEventListener('keydown', handleEscape)
      document.addEventListener('mousedown', handleClickOutside)
      document.body.style.overflow = 'hidden'
    }

    return () => {
      document.removeEventListener('keydown', handleEscape)
      document.removeEventListener('mousedown', handleClickOutside)
      document.body.style.overflow = 'unset'
    }
  }, [isOpen, onClose])

  if (!isOpen) return null

  return (
    <div className="modal-overlay">
      <div
        ref={modalRef}
        className="modal-container"
        style={{
          width,
          maxHeight: height === 'auto' ? '90vh' : height,
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.border
        }}
      >
        <div className="modal-header" style={{ borderColor: theme.colors.border }}>
          <h2 className="modal-title" style={{ color: theme.colors.text }}>{title}</h2>
          <button
            className="modal-close"
            onClick={onClose}
            style={{ color: theme.colors.textSecondary }}
            aria-label="Close modal"
          >
            ✕
          </button>
        </div>
        <div className="modal-content">
          {children}
        </div>
      </div>
    </div>
  )
}
