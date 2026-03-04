import { useState, useCallback, useEffect } from "react";

const ANTHROPIC_API = "http://localhost:3001/api/claude";
const KALSHI_API = "http://localhost:3001/api/kalshi/markets";
const POLY_API = "http://localhost:3001/api/polymarket/markets";

const STYLE = `
  @import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=DM+Sans:wght@300;400;500&display=swap');

  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { background: #0a0a0a; }

  .scanner {
    min-height: 100vh;
    background: #0a0a0a;
    color: #e8e8e0;
    font-family: 'DM Sans', sans-serif;
    padding: 32px;
  }

  .header {
    display: flex;
    align-items: baseline;
    gap: 16px;
    margin-bottom: 8px;
  }

  .title {
    font-family: 'Space Mono', monospace;
    font-size: 22px;
    font-weight: 700;
    color: #e8e8e0;
    letter-spacing: -0.5px;
  }

  .subtitle {
    font-size: 13px;
    color: #555;
    font-weight: 300;
    letter-spacing: 1px;
    text-transform: uppercase;
  }

  .live-badge {
    font-family: 'Space Mono', monospace;
    font-size: 9px;
    padding: 3px 7px;
    background: #0f2a1a;
    color: #4ade80;
    border: 1px solid #3a8a5a;
    letter-spacing: 1px;
    text-transform: uppercase;
    animation: pulse 2s infinite;
  }

  .divider {
    width: 100%;
    height: 1px;
    background: #1e1e1e;
    margin: 20px 0;
  }

  .controls {
    display: flex;
    gap: 12px;
    align-items: center;
    margin-bottom: 28px;
    flex-wrap: wrap;
  }

  .btn {
    font-family: 'Space Mono', monospace;
    font-size: 12px;
    padding: 10px 20px;
    border: 1px solid #2a2a2a;
    background: #111;
    color: #e8e8e0;
    cursor: pointer;
    letter-spacing: 0.5px;
    transition: all 0.15s;
    text-transform: uppercase;
  }

  .btn:hover { background: #1a1a1a; border-color: #3a8a5a; color: #4ade80; }
  .btn:disabled { opacity: 0.3; cursor: not-allowed; }

  .threshold-label {
    font-size: 11px;
    color: #444;
    letter-spacing: 1px;
    text-transform: uppercase;
    margin-left: 8px;
  }

  .threshold-input {
    font-family: 'Space Mono', monospace;
    font-size: 12px;
    padding: 10px 12px;
    background: #111;
    border: 1px solid #2a2a2a;
    color: #e8e8e0;
    width: 80px;
    text-align: center;
  }

  .threshold-input:focus { outline: none; border-color: #3a8a5a; }

  .stats-row {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 1px;
    background: #1a1a1a;
    margin-bottom: 28px;
  }

  .stat {
    background: #0a0a0a;
    padding: 16px 20px;
  }

  .stat-value {
    font-family: 'Space Mono', monospace;
    font-size: 24px;
    font-weight: 700;
    color: #e8e8e0;
    line-height: 1;
    margin-bottom: 4px;
  }

  .stat-value.green { color: #4ade80; }
  .stat-value.yellow { color: #fbbf24; }

  .stat-label {
    font-size: 11px;
    color: #444;
    text-transform: uppercase;
    letter-spacing: 1px;
  }

  .table-header {
    display: grid;
    grid-template-columns: 2.5fr 1fr 1fr 1fr 1.2fr 0.8fr;
    padding: 8px 16px;
    font-family: 'Space Mono', monospace;
    font-size: 10px;
    color: #444;
    letter-spacing: 1px;
    text-transform: uppercase;
    border-bottom: 1px solid #1a1a1a;
    margin-bottom: 4px;
  }

  .arb-row {
    display: grid;
    grid-template-columns: 2.5fr 1fr 1fr 1fr 1.2fr 0.8fr;
    padding: 14px 16px;
    border: 1px solid transparent;
    margin-bottom: 2px;
    background: #0d0d0d;
    transition: all 0.15s;
    align-items: center;
    cursor: pointer;
  }

  .arb-row:hover { background: #111; border-color: #2a2a2a; }
  .arb-row.hot { border-left: 2px solid #4ade80; }
  .arb-row.warm { border-left: 2px solid #fbbf24; }
  .arb-row.cold { border-left: 2px solid #1e1e1e; }

  .market-name {
    font-size: 13px;
    color: #c8c8c0;
    line-height: 1.3;
    padding-right: 16px;
  }

  .market-category {
    font-family: 'Space Mono', monospace;
    font-size: 9px;
    color: #444;
    text-transform: uppercase;
    letter-spacing: 1px;
    margin-top: 3px;
  }

  .price-cell {
    font-family: 'Space Mono', monospace;
    font-size: 13px;
  }

  .price-poly { color: #60a5fa; }
  .price-kalshi { color: #a78bfa; }

  .spread-cell {
    font-family: 'Space Mono', monospace;
    font-size: 15px;
    font-weight: 700;
  }

  .spread-hot { color: #4ade80; }
  .spread-warm { color: #fbbf24; }
  .spread-cold { color: #555; }

  .net-cell {
    font-family: 'Space Mono', monospace;
    font-size: 12px;
    color: #3a8a5a;
  }

  .detail-panel {
    background: #0d0d0d;
    border: 1px solid #1e1e1e;
    padding: 20px;
    margin-top: 4px;
    margin-bottom: 8px;
  }

  .detail-grid {
    display: grid;
    grid-template-columns: 1fr 1fr 1fr;
    gap: 20px;
    margin-bottom: 16px;
  }

  .detail-label { font-size: 10px; color: #444; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 4px; }
  .detail-value { font-family: 'Space Mono', monospace; font-size: 13px; color: #c8c8c0; }

  .action-steps {
    border-top: 1px solid #1a1a1a;
    padding-top: 16px;
    font-size: 12px;
    color: #555;
    line-height: 2;
  }

  .action-step { display: flex; gap: 12px; }
  .step-num { font-family: 'Space Mono', monospace; color: #3a8a5a; min-width: 20px; }

  .confidence-bar {
    height: 3px;
    background: #1a1a1a;
    margin-top: 4px;
    width: 60px;
  }

  .confidence-fill { height: 100%; background: #3a8a5a; }

  .empty-state {
    text-align: center;
    padding: 80px 20px;
  }

  .empty-title {
    font-family: 'Space Mono', monospace;
    font-size: 14px;
    margin-bottom: 8px;
    color: #444;
  }

  .empty-sub { font-size: 12px; color: #2a2a2a; }

  .loading-state {
    text-align: center;
    padding: 60px 20px;
  }

  .loading-step {
    font-family: 'Space Mono', monospace;
    font-size: 12px;
    color: #2a4a3a;
    margin-bottom: 8px;
  }

  .loading-step.active { color: #4ade80; animation: pulse 1s infinite; }
  .loading-step.done { color: #2a4a3a; }

  .log-box {
    background: #0d0d0d;
    border: 1px solid #1a1a1a;
    padding: 16px;
    margin-top: 28px;
    font-family: 'Space Mono', monospace;
    font-size: 11px;
    color: #3a6a4a;
    max-height: 120px;
    overflow-y: auto;
    line-height: 1.8;
  }

  .tag {
    display: inline-block;
    font-family: 'Space Mono', monospace;
    font-size: 9px;
    padding: 2px 6px;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }

  .tag-poly { background: #0d1a2a; color: #60a5fa; }
  .tag-kalshi { background: #160d2a; color: #a78bfa; }

  @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.4; } }
`;

const MATCH_PROMPT = `You are a prediction market arbitrage analyst. You will receive two lists of markets from Polymarket and Kalshi.

Find markets that represent the SAME real-world event on both platforms and return matched pairs with their current YES prices.

IMPORTANT price notes:
- Polymarket: use best_bid or last_trade_price as the YES price (already 0-1 scale)
- Kalshi: yes_price field is in cents (0-100), divide by 100 to get 0-1 scale

Return ONLY a JSON array (no markdown, no backticks) with objects containing:
- id: unique string
- name: clean human-readable market question  
- category: "Crypto", "Macro", "Politics", "Sports", or "Other"
- polymarket_yes: YES price as decimal 0-1
- kalshi_yes: YES price as decimal 0-1
- poly_market_id: Polymarket market id
- kalshi_ticker: Kalshi market ticker
- match_confidence: 0-100
- risk_note: one sentence on main resolution risk
- resolution_date: ISO date string

Only include pairs with confidence >= 75 and both prices > 0. Return 8-15 pairs.`;

const STEPS = [
  "fetching kalshi markets...",
  "fetching polymarket markets...",
  "matching with claude...",
  "calculating spreads...",
];

function formatSpread(poly, kalshi) {
  return ((kalshi - poly) * 100).toFixed(1);
}

function netAfterFees(spread) {
  return (parseFloat(spread) - 4).toFixed(1);
}

function getRowClass(spread) {
  const s = parseFloat(spread);
  if (s >= 8) return "hot";
  if (s >= 4) return "warm";
  return "cold";
}

function getSpreadClass(spread) {
  const s = parseFloat(spread);
  if (s >= 8) return "spread-hot";
  if (s >= 4) return "spread-warm";
  return "spread-cold";
}

function formatDate(iso) {
  try { return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric" }); }
  catch { return "—"; }
}

export default function ArbScanner() {
  const [markets, setMarkets] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(-1);
  const [threshold, setThreshold] = useState(3);
  const [logs, setLogs] = useState([]);
  const [expandedId, setExpandedId] = useState(null);
  const [lastScanned, setLastScanned] = useState(null);

  const addLog = (msg) => {
    const ts = new Date().toLocaleTimeString("en-US", { hour12: false });
    setLogs(prev => [`[${ts}] ${msg}`, ...prev].slice(0, 30));
  };

  const scan = useCallback(async () => {
    setLoading(true);
    setMarkets([]);
    setExpandedId(null);
    addLog("scan initiated — live data mode");

    try {
      setLoadingStep(0);
      addLog("fetching kalshi markets...");
      const kalshiRes = await fetch(KALSHI_API);
      const kalshiData = await kalshiRes.json();
      const kalshiMarkets = kalshiData.markets || [];
      addLog(`kalshi: ${kalshiMarkets.length} markets fetched`);

      setLoadingStep(1);
      addLog("fetching polymarket markets...");
      const polyRes = await fetch(POLY_API);
      const polyData = await polyRes.json();
      const polyMarkets = polyData.data || (Array.isArray(polyData) ? polyData : []);
      addLog(`polymarket: ${polyMarkets.length} markets fetched`);

      setLoadingStep(2);
      addLog("sending to claude for matching...");
      const kalshiSlim = kalshiMarkets.slice(0, 150).map(m => ({
        ticker: m.ticker || m.market_ticker,
        title: m.title || m.subtitle,
        yes_price: m.yes_ask ?? m.yes_bid ?? m.last_price ?? 0,
        close: m.close_time,
      }));

      const polySlim = polyMarkets.slice(0, 150).map(m => {
        let yes_price = 0;
        try {
          if (m.outcomePrices) yes_price = parseFloat(JSON.parse(m.outcomePrices)[0]);
          else if (m.last_trade_price) yes_price = parseFloat(m.last_trade_price);
        } catch {}
        return {
          id: m.conditionId || m.id,
          question: m.question,
          yes_price,
          end_date: m.endDateIso,
        };
      });
      console.log("Sending to Claude - Kalshi sample:", kalshiSlim.slice(0,3));
      console.log("Sending to Claude - Poly sample:", polySlim.slice(0,3));
      const claudeRes = await fetch(ANTHROPIC_API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 4000,
          system: MATCH_PROMPT,
          messages: [{
            role: "user",
            content: `KALSHI MARKETS:\n${JSON.stringify(kalshiSlim)}\n\nPOLYMARKET MARKETS:\n${JSON.stringify(polySlim)}`
          }]
        })
      });

      const claudeData = await claudeRes.json();
      const text = claudeData.content.map(c => c.text || "").join("");
      console.log("Claude response:", text);

      const match = text.match(/\[[\s\S]*\]/);
      if (!match) throw new Error("No JSON array in Claude response");

      setLoadingStep(3);
      const parsed = JSON.parse(match[0]);
      const withPrices = parsed.filter(m => m.polymarket_yes > 0 && m.kalshi_yes > 0);

      setMarkets(withPrices);
      setLastScanned(new Date());
      addLog(`matched ${withPrices.length} pairs with live prices`);

      const opps = withPrices.filter(m => parseFloat(formatSpread(m.polymarket_yes, m.kalshi_yes)) >= threshold);
      addLog(`${opps.length} opportunities above ${threshold}pt threshold`);

    } catch (err) {
      addLog(`scan error: ${err.message}`);
      console.error(err);
    } finally {
      setLoading(false);
      setLoadingStep(-1);
    }
  }, [threshold]);

  // Auto-refresh every 3 minutes
  useEffect(() => {
    const interval = setInterval(() => {
      if (!loading) scan();
    }, 3 * 60 * 1000);
    return () => clearInterval(interval);
  }, [scan, loading]);

  const filtered = markets
    .filter(m => parseFloat(formatSpread(m.polymarket_yes, m.kalshi_yes)) >= threshold)
    .sort((a, b) => parseFloat(formatSpread(b.polymarket_yes, b.kalshi_yes)) - parseFloat(formatSpread(a.polymarket_yes, a.kalshi_yes)));

  const hotCount = markets.filter(m => parseFloat(formatSpread(m.polymarket_yes, m.kalshi_yes)) >= 8).length;
  const avgSpread = filtered.length > 0
    ? (filtered.reduce((s, m) => s + parseFloat(formatSpread(m.polymarket_yes, m.kalshi_yes)), 0) / filtered.length).toFixed(1)
    : "—";

  return (
    <>
      <style>{STYLE}</style>
      <div className="scanner">
        <div className="header">
          <span className="title">ARB//SCAN</span>
          <span className="subtitle">Polymarket × Kalshi</span>
          <span className="live-badge">● live</span>
          {lastScanned && (
            <span style={{ fontSize: 11, color: "#333", marginLeft: "auto", fontFamily: "Space Mono" }}>
              last scan {lastScanned.toLocaleTimeString("en-US", { hour12: false })}
            </span>
          )}
        </div>
        <div className="divider" />

        <div className="controls">
          <button className="btn" onClick={scan} disabled={loading}>
            {loading ? "scanning..." : "↻ scan markets"}
          </button>
          <span className="threshold-label" style={{ marginLeft: 16 }}>min spread (pts)</span>
          <input
            className="threshold-input"
            type="number"
            value={threshold}
            min={0}
            max={20}
            onChange={e => setThreshold(parseFloat(e.target.value) || 0)}
          />
        </div>

        <div className="stats-row">
          <div className="stat">
            <div className={`stat-value ${filtered.length > 0 ? "green" : ""}`}>{filtered.length}</div>
            <div className="stat-label">opportunities</div>
          </div>
          <div className="stat">
            <div className={`stat-value ${hotCount > 0 ? "yellow" : ""}`}>{hotCount}</div>
            <div className="stat-label">hot (&gt;8pts)</div>
          </div>
          <div className="stat">
            <div className="stat-value">{avgSpread}</div>
            <div className="stat-label">avg spread (pts)</div>
          </div>
          <div className="stat">
            <div className="stat-value">{markets.length}</div>
            <div className="stat-label">matched pairs</div>
          </div>
        </div>

        {loading && (
          <div className="loading-state">
            {STEPS.map((s, i) => (
              <div key={i} className={`loading-step ${i < loadingStep ? "done" : i === loadingStep ? "active" : ""}`}>
                {i < loadingStep ? "✓" : i === loadingStep ? "→" : "·"} {s}
              </div>
            ))}
          </div>
        )}

        {!loading && markets.length > 0 && (
          <>
            <div className="table-header">
              <span>market</span>
              <span>poly YES</span>
              <span>kalshi YES</span>
              <span>spread</span>
              <span>net est.</span>
              <span>resolves</span>
            </div>

            {filtered.length === 0 && (
              <div className="empty-state">
                <div className="empty-title">no opportunities above {threshold}pt threshold</div>
                <div className="empty-sub">lower threshold or rescan</div>
              </div>
            )}

            {filtered.map(m => {
              const spread = formatSpread(m.polymarket_yes, m.kalshi_yes);
              const net = netAfterFees(spread);
              const isExpanded = expandedId === m.id;

              return (
                <div key={m.id}>
                  <div
                    className={`arb-row ${getRowClass(spread)}`}
                    onClick={() => setExpandedId(isExpanded ? null : m.id)}
                  >
                    <div>
                      <div className="market-name">{m.name}</div>
                      <div className="market-category">{m.category}</div>
                    </div>
                    <div className="price-cell price-poly">{(m.polymarket_yes * 100).toFixed(0)}¢</div>
                    <div className="price-cell price-kalshi">{(m.kalshi_yes * 100).toFixed(0)}¢</div>
                    <div className={`spread-cell ${getSpreadClass(spread)}`}>
                      {parseFloat(spread) > 0 ? "+" : ""}{spread}pt
                    </div>
                    <div className="net-cell">
                      {parseFloat(net) > 0
                        ? `~+${net}pt`
                        : <span style={{ color: "#555" }}>fees eat it</span>}
                    </div>
                    <div style={{ fontFamily: "Space Mono", fontSize: 11, color: "#444" }}>
                      {formatDate(m.resolution_date)}
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="detail-panel">
                      <div className="detail-grid">
                        <div>
                          <div className="detail-label">match confidence</div>
                          <div className="detail-value">{m.match_confidence}%</div>
                          <div className="confidence-bar">
                            <div className="confidence-fill" style={{ width: `${m.match_confidence}%` }} />
                          </div>
                        </div>
                        <div>
                          <div className="detail-label">sources</div>
                          <div className="detail-value" style={{ fontSize: 11 }}>
                            <span className="tag tag-poly">POLY</span> {String(m.poly_market_id || "").slice(0, 10)}...<br />
                            <span className="tag tag-kalshi">KALSHI</span> {m.kalshi_ticker}
                          </div>
                        </div>
                        <div>
                          <div className="detail-label">risk</div>
                          <div className="detail-value" style={{ fontSize: 11, color: "#888" }}>{m.risk_note}</div>
                        </div>
                      </div>
                      <div className="action-steps">
                        <div style={{ fontSize: 10, color: "#444", textTransform: "uppercase", letterSpacing: 1, marginBottom: 8 }}>
                          execution steps
                        </div>
                        <div className="action-step">
                          <span className="step-num">01</span>
                          <span>Buy YES on Polymarket @ {(m.polymarket_yes * 100).toFixed(0)}¢</span>
                        </div>
                        <div className="action-step">
                          <span className="step-num">02</span>
                          <span>Buy NO on Kalshi @ {((1 - m.kalshi_yes) * 100).toFixed(0)}¢</span>
                        </div>
                        <div className="action-step">
                          <span className="step-num">03</span>
                          <span>
                            Gross: {spread}pt → Net after ~4pt fees:{" "}
                            <strong style={{ color: parseFloat(net) > 0 ? "#4ade80" : "#f87171" }}>{net}pt</strong>
                          </span>
                        </div>
                        <div className="action-step" style={{ marginTop: 4 }}>
                          <span className="step-num" style={{ color: "#6a3a2a" }}>⚠</span>
                          <span style={{ color: "#6a3a2a" }}>{m.risk_note}</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </>
        )}

        {!loading && markets.length === 0 && (
          <div className="empty-state">
            <div className="empty-title">no data</div>
            <div className="empty-sub">hit scan markets to begin</div>
          </div>
        )}

        <div className="log-box">
          {logs.length === 0 && <span>// system ready — live data mode</span>}
          {logs.map((l, i) => <div key={i}>{l}</div>)}
        </div>
      </div>
    </>
  );
}
