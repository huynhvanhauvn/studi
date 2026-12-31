import { Headphones } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { Listening } from '../ota/types'

export function ListeningPractice({ listening }: { listening: Listening }) {
  const player = useRef<HTMLAudioElement>(null)
  const [speed, setSpeed] = useState('1')
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const audio = player.current
    return () => audio?.pause()
  }, [])

  return (
    <section className="panel reader-section listening-practice" aria-labelledby="listening-heading">
      <h2 id="listening-heading"><Headphones size={22} /> Bài nghe</h2>
      <p className="muted">Nghe trước khi mở lời thoại. Lượt sau, nghe lại và nhắc theo từng câu.</p>
      <audio ref={player} controls preload="metadata" aria-label="Phát bài nghe tiếng Anh"
        src={`data:audio/mpeg;base64,${listening.audioBase64}`}
        onLoadedMetadata={(event) => {
          event.currentTarget.playbackRate = Number(speed)
          setFailed(false)
        }}
        onError={() => setFailed(true)} />
      {failed && <p role="alert">Trình duyệt gặp lỗi khi phát bài nghe. Bạn có thể mở lời thoại bên dưới.</p>}
      <div className="listening-tools">
        <label htmlFor="listening-speed">Tốc độ</label>
        <select id="listening-speed" value={speed} onChange={(event) => {
          const value = event.currentTarget.value
          setSpeed(value)
          if (player.current) player.current.playbackRate = Number(value)
        }}>
          <option value="0.8">0,8×</option>
          <option value="1">1×</option>
        </select>
      </div>
      <details>
        <summary>Lời thoại tiếng Anh</summary>
        <ul lang="en-US">{listening.lines.map(({ speaker, text }, index) =>
          <li key={index}><strong>{speaker}</strong> <span>{text}</span></li>,
        )}</ul>
      </details>
    </section>
  )
}
