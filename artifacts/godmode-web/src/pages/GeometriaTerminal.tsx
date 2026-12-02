import React, { useCallback, useEffect, useState } from "react";
import { useLocation } from "wouter";

type Quote = { exchange: string; pair: string; last: number; change24h: number; bid?: number; ask?: number; updatedAt: string; status: "online" | "offline" };
type MarketResponse = { quotes: Quote[]; checkedAt: string; note?: string };

const C = { bg: "#07090d", panel: "#0c1118", border: "#1c2935", text: "#e8f2f8", muted: "#7e909f", cyan: "#00d9e8", green: "#00d68f", red: "#ff5d69", gold: "#e7b94e" };
const money = (n: number) => n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: n < 1 ? 6 : 2 });
const pct = (n: number) => `${n >= 0 ? "+" : ""}${n.toFixed(2)}%`;

function Metric({ label, value, detail, accent = C.text }: { label: string; value: string; detail?: string; accent?: string }) {
  return <div style={{ background: C.panel, border: `1px solid ${C.border}`, borderRadius: 10, padding: "15px 17px", minWidth: 0 }}>
    <div style={{ color: C.muted, fontSize: 9, letterSpacing: 2, textTransform: "uppercase", marginBottom: 9 }}>{label}</div>
    <div style={{ color: accent, fontSize: 22, fontWeight: 800, fontVariantNumeric: "tabular-nums", overflowWrap: "anywhere" }}>{value}</div>
    {detail && <div style={{ color: C.muted, fontSize: 10, marginTop: 5 }}>{detail}</div>}
  </div>;
}

export default function GeometriaTerminal() {
  const [, navigate] = useLocation();
  const [market, setMarket] = useState<MarketResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [pair, setPair] = useState("BTC/USDT");
  const [monitoring, setMonitoring] = useState(false);
  const [lastRefresh, setLastRefresh] = useState("");

  const refresh = useCallback(async () => {
    try {
      const response = await fetch(`/api/geometria/market?pair=${encodeURIComponent(pair)}`);
      if (!response.ok) throw new Error("Market data temporarily unavailable");
      const data = await response.json() as MarketResponse;
      setMarket(data);
      setError("");
      setLastRefresh(new Date().toLocaleTimeString());
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to load public market data");
    } finally {
      setLoading(false);
    }
  }, [pair]);

  useEffect(() => {
    void refresh();
    const id = window.setInterval(() => void refresh(), 15000);
    return () => window.clearInterval(id);
  }, [refresh]);

  const online = market?.quotes.filter(q => q.status === "online") ?? [];
  const best = online.length ? [...online].sort((a, b) => a.last - b.last) : [];
  const spread = best.length > 1 ? ((best[best.length - 1].last - best[0].last) / best[0].last) * 100 : 0;

  return <main style={{ minHeight: "100vh", background: C.bg, color: C.text, fontFamily: "Inter, system-ui, sans-serif", padding: "18px clamp(12px, 3vw, 34px) 42px" }}>
    <style>{`*{box-sizing:border-box}button,input{font:inherit}button{cursor:pointer}@media(min-width:900px){.geo-grid{grid-template-columns:repeat(4,minmax(0,1fr))!important}.geo-two{grid-template-columns:1.3fr .7fr!important}}@media(max-width:520px){.geo-head{align-items:flex-start!important;flex-direction:column}.geo-actions{width:100%;justify-content:space-between}.geo-table{font-size:10px!important}.geo-table th,.geo-table td{padding:10px 7px!important}}`}</style>
    <header className="geo-head" style={{ display: "flex", alignItems: "center", gap: 16, borderBottom: `1px solid ${C.border}`, paddingBottom: 18, marginBottom: 20 }}>
      <button onClick={() => navigate("/")} aria-label="Back to GODMODE" style={{ border: `1px solid ${C.border}`, borderRadius: 9, background: C.panel, color: C.muted, width: 38, height: 38 }}>←</button>
      <div><div style={{ color: C.cyan, letterSpacing: 3, fontSize: 10, fontWeight: 800 }}>GODMODE · QUANTITATIVE SYSTEMS</div><div style={{ fontSize: 25, fontWeight: 900, letterSpacing: 1 }}>GEOMETRIA <span style={{ color: C.muted, fontSize: 12, fontWeight: 500 }}>FUND TERMINAL</span></div></div>
      <div className="geo-actions" style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 9 }}>
        <span style={{ border: `1px solid ${C.gold}66`, color: C.gold, borderRadius: 6, padding: "7px 10px", fontSize: 9, letterSpacing: 1, fontWeight: 800 }}>PUBLIC DATA · READ ONLY</span>
        <button onClick={() => void refresh()} style={{ background: "#09232a", border: `1px solid ${C.cyan}66`, color: C.cyan, padding: "8px 12px", borderRadius: 7, fontSize: 11 }}>↻ Refresh</button>
      </div>
    </header>

    <section style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 10, marginBottom: 18 }}>
      <label htmlFor="geo-pair" style={{ color: C.muted, fontSize: 10, letterSpacing: 1 }}>MARKET PAIR</label>
      <select id="geo-pair" value={pair} onChange={e => setPair(e.target.value)} style={{ background: C.panel, color: C.text, border: `1px solid ${C.border}`, borderRadius: 7, padding: "8px 12px" }}>
        <option>BTC/USDT</option><option>ETH/USDT</option><option>ADA/USDT</option><option>SOL/USDT</option>
      </select>
      <span style={{ color: C.muted, fontSize: 10 }}>Auto-refresh: 15 seconds · Last update: {lastRefresh || "—"}</span>
      {loading && <span style={{ color: C.gold, fontSize: 10 }}>CONNECTING…</span>}
    </section>

    <section className="geo-grid" style={{ display: "grid", gridTemplateColumns: "repeat(2,minmax(0,1fr))", gap: 10, marginBottom: 18 }}>
      <Metric label="Best observed price" value={best.length ? money(best[0].last) : "—"} detail={best.length ? best[0].exchange : "Waiting for exchange data"} accent={C.cyan}/>
      <Metric label="Highest observed price" value={best.length ? money(best[best.length - 1].last) : "—"} detail={best.length ? best[best.length - 1].exchange : "Waiting for exchange data"}/>
      <Metric label="Observed venue spread" value={best.length > 1 ? `${spread.toFixed(3)}%` : "—"} detail="Before fees, slippage and transfer costs" accent={C.gold}/>
      <Metric label="Public market nodes" value={`${online.length} / ${market?.quotes.length ?? 4}`} detail="Read-only ticker connectivity" accent={online.length ? C.green : C.red}/>
    </section>

    <section className="geo-two" style={{ display: "grid", gridTemplateColumns: "1fr", gap: 14, marginBottom: 18 }}>
      <div style={{ background: C.panel, border: `1px solid ${C.border}`, borderRadius: 10, padding: 16, minWidth: 0 }}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: 8, alignItems: "center", marginBottom: 14 }}><div style={{ color: C.cyan, fontSize: 10, letterSpacing: 2, fontWeight: 800 }}>◉ EXCHANGE MARKET NODES</div><span style={{ color: C.muted, fontSize: 9 }}>LIVE PUBLIC TICKERS</span></div>
        <div style={{ overflowX: "auto" }}><table className="geo-table" style={{ width: "100%", borderCollapse: "collapse", fontSize: 12, textAlign: "left" }}>
          <thead><tr style={{ color: C.muted, fontSize: 9, letterSpacing: 1 }}><th style={{ padding: 10 }}>VENUE</th><th style={{ padding: 10 }}>LAST PRICE</th><th style={{ padding: 10 }}>24H CHANGE</th><th style={{ padding: 10 }}>STATUS</th></tr></thead>
          <tbody>{(market?.quotes ?? ["MEXC","BITGET","HTX","KUCOIN"].map(exchange => ({exchange,pair,last:0,change24h:0,status:"offline" as const,updatedAt:""}))).map(q => <tr key={q.exchange} style={{ borderTop: `1px solid ${C.border}` }}>
            <td style={{ padding: 12, fontWeight: 800 }}>{q.exchange}</td><td style={{ padding: 12, fontVariantNumeric: "tabular-nums" }}>{q.status === "online" ? money(q.last) : "—"}</td><td style={{ padding: 12, color: q.change24h >= 0 ? C.green : C.red }}>{q.status === "online" ? pct(q.change24h) : "—"}</td><td style={{ padding: 12, color: q.status === "online" ? C.green : C.red }}>● {q.status.toUpperCase()}</td>
          </tr>)}</tbody>
        </table></div>
        {error && <div style={{ color: C.red, fontSize: 11, marginTop: 12 }}>{error}</div>}
      </div>
      <div style={{ background: C.panel, border: `1px solid ${C.border}`, borderRadius: 10, padding: 16 }}>
        <div style={{ color: C.cyan, fontSize: 10, letterSpacing: 2, fontWeight: 800, marginBottom: 13 }}>⇄ CROSS-VENUE OPPORTUNITY MONITOR</div>
        <div style={{ fontSize: 28, fontWeight: 900, color: C.gold }}>{best.length > 1 ? `${spread.toFixed(3)}%` : "—"}</div>
        <p style={{ color: C.muted, fontSize: 11, lineHeight: 1.6 }}>Observed price difference only. This is not an executable arbitrage signal: fees, order-book depth, latency, slippage, funding and withdrawal constraints are not yet included.</p>
        <div style={{ borderTop: `1px solid ${C.border}`, paddingTop: 12, marginTop: 12, display: "flex", justifyContent: "space-between", gap: 8, alignItems: "center" }}>
          <div><div style={{ color: C.muted, fontSize: 9, letterSpacing: 1 }}>PAPER MONITOR</div><div style={{ fontSize: 12, marginTop: 4 }}>{monitoring ? "Monitoring enabled" : "Standby"}</div></div>
          <button onClick={() => setMonitoring(v => !v)} style={{ background: monitoring ? "#28151a" : "#09232a", color: monitoring ? C.red : C.cyan, border: `1px solid ${monitoring ? C.red : C.cyan}66`, borderRadius: 7, padding: "9px 12px", fontSize: 10, fontWeight: 800 }}>{monitoring ? "STOP MONITOR" : "ENABLE MONITOR"}</button>
        </div>
      </div>
    </section>

    <section style={{ background: C.panel, border: `1px solid ${C.border}`, borderRadius: 10, padding: 16 }}>
      <div style={{ color: C.cyan, fontSize: 10, letterSpacing: 2, fontWeight: 800, marginBottom: 10 }}>▸ EXECUTION & ACCOUNT STATUS</div>
      <div className="geo-grid" style={{ display: "grid", gridTemplateColumns: "repeat(2,minmax(0,1fr))", gap: 10 }}>
        <Metric label="Trading mode" value="PAPER ONLY" detail="Live order execution is disabled" accent={C.gold}/>
        <Metric label="Paper balance" value="Not initialised" detail="No simulated capital has been booked"/>
        <Metric label="Realised P&L" value="—" detail="No paper fills recorded"/>
        <Metric label="Open positions" value="0" detail="No orders or positions"/>
      </div>
      <p style={{ color: C.muted, fontSize: 10, lineHeight: 1.6, margin: "14px 0 0" }}>This first GEOMETRIA milestone is a read-only public-market terminal. It does not connect private exchange keys, place orders, or claim trading returns. Paper execution, persistent ledgers, risk controls and authenticated exchange adapters are the next engineering layer.</p>
    </section>
    <footer style={{ color: C.muted, fontSize: 9, textAlign: "center", marginTop: 22, letterSpacing: 1 }}>GEOMETRIA · A GODMODE MODULE · MARKET DATA CAN BE DELAYED OR UNAVAILABLE</footer>
  </main>;
}
