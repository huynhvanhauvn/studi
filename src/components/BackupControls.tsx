import { Download, Upload } from 'lucide-react'
import { useRef, useState } from 'react'
import { createBackup, parseBackup, restoreBackup } from '../db/userStore'
import type { UserData } from '../db/indexeddb'

export function BackupControls({ onRestore }: { onRestore: (data: UserData) => void }) {
  const input = useRef<HTMLInputElement>(null)
  const [feedback, setFeedback] = useState('')
  const [busy, setBusy] = useState(false)

  async function download() {
    setBusy(true)
    setFeedback('')
    try {
      const backup = await createBackup()
      const url = URL.createObjectURL(new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' }))
      const link = document.createElement('a')
      link.href = url
      link.download = `studi-${backup.exportedAt.slice(0, 10)}.json`
      link.click()
      setTimeout(() => URL.revokeObjectURL(url), 30_000)
      setFeedback('Đã tạo bản sao lưu.')
    } catch {
      setFeedback('Không tạo được bản sao lưu.')
    } finally {
      setBusy(false)
    }
  }

  async function upload(file: File) {
    setBusy(true)
    setFeedback('')
    try {
      const backup = parseBackup(await file.text())
      if (!window.confirm('Khôi phục bản sao lưu sẽ thay thế tiến độ, điểm, ghi chú và lịch ôn hiện tại trên trình duyệt này. Bạn có muốn tiếp tục?')) return
      onRestore(await restoreBackup(backup))
      setFeedback('Đã khôi phục dữ liệu học tập.')
    } catch {
      setFeedback('Không khôi phục được. Hãy chọn tệp JSON hợp lệ do Studi xuất.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="panel settings-panel">
      <h2>Sao lưu và khôi phục</h2>
      <p className="muted">Lưu tiến độ, điểm, ghi chú và lịch ôn vào một tệp JSON để có thể khôi phục sau.</p>
      <div className="actions">
        <button className="button primary" onClick={download} disabled={busy}><Download size={17} /> Xuất bản sao lưu</button>
        <button className="button secondary" onClick={() => input.current?.click()} disabled={busy}><Upload size={17} /> Nhập bản sao lưu</button>
        <input ref={input} type="file" accept=".json,application/json" hidden onChange={(event) => {
          const file = event.currentTarget.files?.[0]
          event.currentTarget.value = ''
          if (file) void upload(file)
        }} />
      </div>
      {feedback && <p role="status">{feedback}</p>}
    </section>
  )
}
