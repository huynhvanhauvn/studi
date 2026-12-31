import MarkdownIt from 'markdown-it'

import hljs from 'highlight.js/lib/core'
import 'highlight.js/styles/github-dark.css'
import bash from 'highlight.js/lib/languages/bash'
import css from 'highlight.js/lib/languages/css'
import dart from 'highlight.js/lib/languages/dart'
import java from 'highlight.js/lib/languages/java'
import javascript from 'highlight.js/lib/languages/javascript'
import json from 'highlight.js/lib/languages/json'
import kotlin from 'highlight.js/lib/languages/kotlin'
import markdownGrammar from 'highlight.js/lib/languages/markdown'
import python from 'highlight.js/lib/languages/python'
import sql from 'highlight.js/lib/languages/sql'
import swift from 'highlight.js/lib/languages/swift'
import typescript from 'highlight.js/lib/languages/typescript'
import xml from 'highlight.js/lib/languages/xml'
import yaml from 'highlight.js/lib/languages/yaml'

const languages = { bash, css, dart, java, javascript, json, kotlin, markdown: markdownGrammar, python, sql, swift, typescript, xml, yaml }
for (const [name, grammar] of Object.entries(languages)) {
  hljs.registerLanguage(name, grammar)
}
hljs.registerAliases(['sh', 'zsh'], { languageName: 'bash' })
hljs.registerAliases('tsx', { languageName: 'typescript' })

export const markdown = new MarkdownIt({
  html: false,
  highlight(code, language) {
    if (!language || !hljs.getLanguage(language)) return ''
    return hljs.highlight(code, { language, ignoreIllegals: true }).value
  },
}).disable('image')

markdown.renderer.rules.link_open = (tokens, index, options, _env, renderer) => {
  const link = tokens[index]
  if (/^\.\/labs\/[a-z0-9.-]+\.tgz$/.test(link.attrGet('href') ?? '')) {
    link.attrSet('download', '')
  }
  return renderer.renderToken(tokens, index, options)
}

for (const ruleName of ['fence', 'code_block']) {
  const renderBlock = markdown.renderer.rules[ruleName]
  if (!renderBlock) continue

  markdown.renderer.rules[ruleName] = (tokens, index, options, env, renderer) => {
    const language = tokens[index].info.trim().match(/^[\w+#.-]+(?=\s|$)/)?.[0] ?? ''
    const block = renderBlock(tokens, index, options, env, renderer)
    return `<div class="code-block"><div class="code-toolbar"><span>${language}</span><button type="button" data-copy-code>Sao chép mã</button></div>${block}<p class="code-copy-feedback" role="status"></p></div>`
  }
}
