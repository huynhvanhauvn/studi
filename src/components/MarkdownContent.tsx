import { memo, type MouseEvent } from 'react'
import { markdown } from '../markdown'

export const MarkdownContent = memo(function MarkdownContent({ source }: { source: string }) {
  async function copyCode(event: MouseEvent<HTMLDivElement>) {
    if (!(event.target instanceof Element)) return
    const button = event.target.closest<HTMLButtonElement>('[data-copy-code]')
    const block = button?.closest('.code-block')
    const code = block?.querySelector('pre code')
    const feedback = block?.querySelector('.code-copy-feedback')
    if (!button || !code?.textContent || !feedback) return

    feedback.textContent = ''
    try {
      await navigator.clipboard.writeText(code.textContent)
      if (!code.isConnected) return
      button.textContent = 'Đã sao chép'
      feedback.textContent = 'Đã sao chép mã vào bộ nhớ tạm.'
    } catch {
      if (!code.isConnected) return
      const selection = window.getSelection()
      if (selection) {
        const range = document.createRange()
        range.selectNodeContents(code)
        selection.removeAllRanges()
        selection.addRange(range)
      }
      button.textContent = 'Sao chép lại'
      feedback.textContent = selection?.rangeCount
        ? 'Đã chọn mã. Dùng lệnh sao chép của thiết bị.'
        : 'Không sao chép tự động được. Hãy chọn mã để sao chép.'
    }
  }

  return (
    <div onClick={(event) => void copyCode(event)} dangerouslySetInnerHTML={{ __html: markdown.render(source) }} />
  )
})
