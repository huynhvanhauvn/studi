import type { ContentPack } from '../src/ota/types'
export function parse(source: string): {kind:string, value:string, lines:string[]}[]
export function applyDraft(pack: ContentPack, source: string, options: {append:boolean, update:boolean}): string[]
