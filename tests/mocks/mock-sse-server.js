const express = require('express')
const cors = require('cors')

const app = express()
app.use(cors())

app.get('/sse', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream')
  res.setHeader('Cache-Control', 'no-cache')
  res.setHeader('Connection', 'keep-alive')
  res.flushHeaders()

  const send = (data) => res.write(`data: ${JSON.stringify(data)}\n\n`)

  // Accept text via query param for flexibility, otherwise use default
  const text = req.query.text || 'Processing selection... Analyzing context... Generating summary... Finalizing output.'

  // Split into tokens but keep whitespace tokens to preserve formatting
  const tokens = String(text).split(/(\s+)/).filter(Boolean)

  let i = 0
  const iv = setInterval(() => {
    if (i >= tokens.length) {
      send({ done: true })
      clearInterval(iv)
      res.end()
      return
    }
    // send each token as a small chunk
    send({ text: tokens[i] })
    i++
  }, 120)
})

if (require.main === module) {
  const port = process.env.PORT || 8081
  app.listen(port, () => console.log('Mock SSE server listening on', port))
}

module.exports = app
