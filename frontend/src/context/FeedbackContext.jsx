import { createContext, useCallback, useContext, useMemo, useState } from 'react'

const FeedbackContext = createContext(null)

export function FeedbackProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const [confirmation, setConfirmation] = useState(null)

  const notify = useCallback((message, tone = 'success') => {
    const id = crypto.randomUUID ? crypto.randomUUID() : String(Date.now())
    setToasts((current) => [...current, { id, message, tone }])
    window.setTimeout(() => {
      setToasts((current) => current.filter((toast) => toast.id !== id))
    }, 4000)
  }, [])

  const confirm = useCallback((message, title = 'Please confirm') => {
    return new Promise((resolve) => setConfirmation({ message, title, resolve }))
  }, [])

  const finishConfirmation = (accepted) => {
    confirmation?.resolve(accepted)
    setConfirmation(null)
  }

  const value = useMemo(() => ({ notify, confirm }), [notify, confirm])

  return (
    <FeedbackContext.Provider value={value}>
      {children}
      <div className="fixed right-4 top-4 z-[70] space-y-2" aria-live="polite">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            role="status"
            className={`max-w-sm rounded-lg px-4 py-3 text-sm shadow-lg ${
              toast.tone === 'error' ? 'bg-red-700 text-white' : 'bg-neutral-900 text-white'
            }`}
          >
            {toast.message}
          </div>
        ))}
      </div>
      {confirmation ? (
        <div className="fixed inset-0 z-[80] grid place-items-center bg-black/50 p-4" role="presentation">
          <div role="alertdialog" aria-modal="true" aria-labelledby="confirmation-title" className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <h2 id="confirmation-title" className="font-display text-xl text-maroon">{confirmation.title}</h2>
            <p className="mt-3 text-sm text-neutral-700">{confirmation.message}</p>
            <div className="mt-6 flex justify-end gap-3">
              <button type="button" onClick={() => finishConfirmation(false)} className="rounded-lg border px-4 py-2 text-sm">Cancel</button>
              <button type="button" onClick={() => finishConfirmation(true)} className="rounded-lg bg-maroon px-4 py-2 text-sm font-semibold text-ivory">Confirm</button>
            </div>
          </div>
        </div>
      ) : null}
    </FeedbackContext.Provider>
  )
}

export function useFeedback() {
  const context = useContext(FeedbackContext)
  if (!context) throw new Error('useFeedback must be used inside FeedbackProvider')
  return context
}
