import {randomUUID} from 'node:crypto'
import {save} from './save-content.mjs'
import {manage} from './mcp-store.mjs'

function configure(server) {
  const inbox = new Map()
  server.middlewares.use('/__studi', async (request, response) => {
    const send = (status, result) => {
      response.writeHead(status, {'Content-Type':'application/json','Cache-Control':'no-store'})
      response.end(JSON.stringify(result))
    }
    const host = request.headers.host
    if (!/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host) ||
        !['127.0.0.1','::1','::ffff:127.0.0.1'].includes(request.socket.remoteAddress)) return send(403,{})
    const origin = request.headers.origin
    if (origin && origin !== 'http://' + host && origin !== 'https://' + host) return send(403,{})
    const path = request.url
    if (path === '/status' && request.method === 'GET') return send(200,{author:true})
    if (request.method !== 'POST') return send(405,{})
    try {
      const chunks = []
      let size = 0
      for await (const chunk of request) {
        size += chunk.length
        if (size > 12_000_000) return send(413,{error:'Dữ liệu quá lớn, hãy chia nhỏ.'})
        chunks.push(chunk)
      }
      const body = Buffer.concat(chunks).toString()
      for (const [token, item] of inbox) if (item.expires < Date.now()) inbox.delete(token)
      if (path === '/draft') {
        const item = inbox.get(request.headers.authorization?.replace(/^Bearer /,''))
        if (!item || item.text || !body.trim() || size > 2_000_000) return send(400,{error:'Mã hết hạn, đã dùng hoặc nội dung không hợp lệ.'})
        item.text = body
        return send(200,{received:true})
      }
      if (!origin || request.headers['x-studi'] !== 'author') return send(403,{})
      if (path === '/open') {
        const token = randomUUID()
        inbox.set(token,{expires:Date.now()+900000})
        return send(200,{token})
      }
      const data = JSON.parse(body)
      if (path === '/mcp') return send(200, manage(server.config.root, data))
      if (path === '/save') return send(200, save(server.config.root, data))
      const item = inbox.get(data.token)
      if (!item) return send(410,{error:'Phiên nhận đã hết hạn.'})
      if (path === '/close') inbox.delete(data.token)
      return send(200,{text:item.text})
    } catch (error) {
      send(400,{error:error.message.slice(0,300)})
    }
  })
}

export default { name:'studi-author', configureServer: configure, configurePreviewServer: configure }
