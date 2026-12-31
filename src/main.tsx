import { createRoot } from 'react-dom/client'
import '@fontsource-variable/nunito'
import App from './App'
import './styles.css'

createRoot(document.getElementById('root')!).render(<App />)

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  const worker = new URL('sw.js', new URL(import.meta.env.BASE_URL, location.origin))
  void navigator.serviceWorker.register(worker).catch((error: unknown) => {
    console.warn('Không đăng ký được chế độ ngoại tuyến.', error)
  })
}
