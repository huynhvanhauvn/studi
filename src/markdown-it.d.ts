declare module 'markdown-it' {
  export interface Token {
    type: string
    content: string
    info: string
    children: Token[] | null
    attrGet(name: string): string | null
    attrSet(name: string, value: string): void
  }

  interface Renderer {
    rules: Record<string, RenderRule | undefined>
    renderToken(tokens: Token[], index: number, options: unknown): string
  }

  type RenderRule = (tokens: Token[], index: number, options: unknown, env: unknown, renderer: Renderer) => string

  export default class MarkdownIt {
    constructor(options?: { html?: boolean; highlight?: (code: string, language: string) => string })
    renderer: Renderer
    parse(source: string, env: Record<string, unknown>): Token[]
    render(source: string): string
    disable(rules: string | string[]): this
  }
}
