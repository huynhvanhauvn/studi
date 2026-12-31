import { CloudDownload, RefreshCw, X } from 'lucide-react'

interface Props {
  available: boolean
  busy: boolean
  notice: string
  error: string
  onCheck: () => void
  onApply: () => void
  onDismiss: () => void
}

export function OtaBanner({ available, busy, notice, error, onCheck, onApply, onDismiss }: Props) {
  return (
    <>
      <button className="button secondary sync-button" onClick={onCheck} disabled={busy}>
        <RefreshCw size={16} className={busy ? 'spinning' : undefined} />
        <span>{busy ? 'Đang đồng bộ…' : 'Kiểm tra cập nhật'}</span>
      </button>
      {(available || error || notice) && (
        <aside className={`announcement ${error ? 'error' : ''}`} aria-live="polite">
          <CloudDownload size={21} />
          <div>
            <strong>{error || notice || 'Có học liệu mới'}</strong>
            {available && <p>Áp dụng bản cập nhật để sử dụng học liệu mới.</p>}
          </div>
          {available && <button className="button primary" disabled={busy} onClick={onApply}>Cập nhật</button>}
          <button className="icon-button" type="button" onClick={onDismiss} aria-label="Ẩn thông báo"><X size={17} /></button>
        </aside>
      )}
    </>
  )
}
