import express from 'express'
import cors from 'cors'
import fetch from 'node-fetch'

const app = express()
app.use(cors())
app.use(express.json())

// Claude API
app.post('/api/claude', async (req, res) => {
  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': process.env.ANTHROPIC_API_KEY,
      'anthropic-version': '2023-06-01'
    },
    body: JSON.stringify(req.body)
  })
  const data = await response.json()
  res.json(data)
})

// Kalshi API - fetch across all relevant categories + Fed series directly
app.get('/api/kalshi/markets', async (req, res) => {
  const [politics, economics, crypto, fed] = await Promise.all([
    fetch('https://api.elections.kalshi.com/trade-api/v2/events?status=open&with_nested_markets=true&limit=50&category=Politics', {
      headers: { 'Authorization': `Token ${process.env.KALSHI_API_KEY}` }
    }).then(r => r.json()),
    fetch('https://api.elections.kalshi.com/trade-api/v2/events?status=open&with_nested_markets=true&limit=50&category=Economics', {
      headers: { 'Authorization': `Token ${process.env.KALSHI_API_KEY}` }
    }).then(r => r.json()),
    fetch('https://api.elections.kalshi.com/trade-api/v2/events?status=open&with_nested_markets=true&limit=50&category=Crypto', {
      headers: { 'Authorization': `Token ${process.env.KALSHI_API_KEY}` }
    }).then(r => r.json()),
    fetch('https://api.elections.kalshi.com/trade-api/v2/events?series_ticker=KXFED&status=open&with_nested_markets=true', {
      headers: { 'Authorization': `Token ${process.env.KALSHI_API_KEY}` }
    }).then(r => r.json()),
  ])

  const allEvents = [
    ...(politics.events || []),
    ...(economics.events || []),
    ...(crypto.events || []),
    ...(fed.events || []),
  ]
  const markets = allEvents.flatMap(e => e.markets || [])
  console.log("Kalshi - Politics:", politics.events?.length, "Economics:", economics.events?.length, "Crypto:", crypto.events?.length, "Fed:", fed.events?.length, "Total markets:", markets.length)
  res.json({ markets })
})

// Polymarket API - fetch across crypto, politics, economics tags
app.get('/api/polymarket/markets', async (req, res) => {
  const [crypto, politics, economics] = await Promise.all([
    fetch('https://gamma-api.polymarket.com/markets?closed=false&limit=100&active=true&tag=crypto').then(r => r.json()),
    fetch('https://gamma-api.polymarket.com/markets?closed=false&limit=100&active=true&tag=politics').then(r => r.json()),
    fetch('https://gamma-api.polymarket.com/markets?closed=false&limit=100&active=true&tag=economics').then(r => r.json()),
  ])

  const all = [...(crypto || []), ...(politics || []), ...(economics || [])]
  console.log("Polymarket - Crypto:", crypto?.length, "Politics:", politics?.length, "Economics:", economics?.length, "Total:", all.length)
  res.json(all)
})

// Debug: inspect Kalshi Fed series markets
app.get('/api/kalshi/fed', async (req, res) => {
  const response = await fetch('https://api.elections.kalshi.com/trade-api/v2/events?series_ticker=KXFED&status=open&with_nested_markets=true', {
    headers: { 'Authorization': `Token ${process.env.KALSHI_API_KEY}` }
  })
  const data = await response.json()
  res.json(data)
})

// Debug: inspect Kalshi categories
app.get('/api/kalshi/debug', async (req, res) => {
  const response = await fetch('https://api.elections.kalshi.com/trade-api/v2/markets?limit=200&status=open', {
    headers: { 'Authorization': `Token ${process.env.KALSHI_API_KEY}` }
  })
  const data = await response.json()
  const categories = [...new Set(data.markets?.map(m => m.category))]
  const sample = data.markets?.slice(0, 5).map(m => ({ ticker: m.market_ticker, title: m.title, category: m.category }))
  res.json({ categories, sample })
})

app.listen(3001, () => console.log('Proxy running on port 3001'))