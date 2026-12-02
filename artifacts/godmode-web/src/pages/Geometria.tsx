import React, { useCallback, useEffect, useState } from "react";
import { useLocation } from "wouter";
import Colors from "@/lib/colors";

type Eip1193Provider = {
  request(args: { method: string; params?: unknown[] }): Promise<unknown>;
  on?: (event: string, listener: (...args: unknown[]) => void) => void;
  removeListener?: (event: string, listener: (...args: unknown[]) => void) => void;
};
type SolanaProvider = {
  isPhantom?: boolean;
  publicKey?: { toString(): string } | null;
  connect(): Promise<{ publicKey: { toString(): string } }>;
  disconnect?: () => Promise<void>;
  on?: (event: string, listener: (...args: unknown[]) => void) => void;
  removeListener?: (event: string, listener: (...args: unknown[]) => void) => void;
};
declare global { interface Window { ethereum?: Eip1193Provider; solana?: SolanaProvider } }

const panel: React.CSSProperties = { background: "rgba(13,18,27,.92)", border: "1px solid #1c3440", borderRadius: 14, padding: 18 };
const muted: React.CSSProperties = { color: "#8296a3", fontSize: 12 };
const cyan = "#16d9e8";
const networks = [
  { id: "ethereum", name: "Ethereum", family: "evm", chainId: "0x1", symbol: "ETH", decimals: 18, rpc: "https://ethereum-rpc.publicnode.com", status: "Public RPC read access; DEX integration pending" },
  { id: "base", name: "Base", family: "evm", chainId: "0x2105", symbol: "ETH", decimals: 18, rpc: "https://base-rpc.publicnode.com", status: "Public RPC read access; DEX integration pending" },
  { id: "polygon", name: "Polygon", family: "evm", chainId: "0x89", symbol: "POL", decimals: 18, rpc: "https://polygon-bor-rpc.publicnode.com", status: "Public RPC read access; DEX integration pending" },
  { id: "arbitrum", name: "Arbitrum One", family: "evm", chainId: "0xa4b1", symbol: "ETH", decimals: 18, rpc: "https://arbitrum-one-rpc.publicnode.com", status: "Public RPC read access; DEX integration pending" },
  { id: "optimism", name: "Optimism", family: "evm", chainId: "0xa", symbol: "ETH", decimals: 18, rpc: "https://optimism-rpc.publicnode.com", status: "Public RPC read access; DEX integration pending" },
  { id: "bnb", name: "BNB Smart Chain", family: "evm", chainId: "0x38", symbol: "BNB", decimals: 18, rpc: "https://bsc-rpc.publicnode.com", status: "Public RPC read access; DEX integration pending" },
  { id: "avalanche", name: "Avalanche C-Chain", family: "evm", chainId: "0xa86a", symbol: "AVAX", decimals: 18, rpc: "https://avalanche-c-chain-rpc.publicnode.com", status: "Public RPC read access; DEX integration pending" },
  { id: "solana", name: "Solana", family: "solana", chainId: "mainnet-beta", symbol: "SOL", decimals: 9, rpc: "https://api.mainnet-beta.solana.com", status: "Public RPC read access; DEX integration pending" }
];

export default function Geometria() {
  const [, navigate] = useLocation();
  const [account, setAccount] = useState("");
  const [chainId, setChainId] = useState("");
  const [walletError, setWalletError] = useState("");
  const [network, setNetwork] = useState("base");
  const [tab, setTab] = useState("markets");
  const [marketRows, setMarketRows] = useState<Array<{id:string;symbol:string;name:string;current_price:number;price_change_percentage_24h:number;total_volume:number;market_cap:number}>>([]);
  const [marketLoading, setMarketLoading] = useState(false);
  const [marketError, setMarketError] = useState("");
  const [copied, setCopied] = useState(false);
  const [from, setFrom] = useState("ETH");
  const [to, setTo] = useState("GEO");
  const [amount, setAmount] = useState("");
  const [notice, setNotice] = useState("Connect a wallet to view your on-chain account. No funds or keys are held by GODMODE.");
  const [providerAvailable, setProviderAvailable] = useState(false);
  const [walletFamily, setWalletFamily] = useState<"evm" | "solana" | "">("");
  const [nativeBalance, setNativeBalance] = useState<string>("");
  const [balanceLoading, setBalanceLoading] = useState(false);
  const [balanceError, setBalanceError] = useState("");
  const [balanceUpdatedAt, setBalanceUpdatedAt] = useState("");

  const selectedNetwork = networks.find((item) => item.id === network) ?? networks[1];

  useEffect(() => {
    let cancelled = false;
    const loadMarkets = async () => {
      setMarketLoading(true);
      try {
        const response = await fetch("https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=12&page=1&sparkline=false");
        if (!response.ok) throw new Error(response.status === 429 ? "Market feed rate limited. Retrying shortly." : "Market feed temporarily unavailable.");
        const data = await response.json();
        if (!cancelled) { setMarketRows(Array.isArray(data) ? data : []); setMarketError(""); }
      } catch (error) { if (!cancelled) setMarketError(error instanceof Error ? error.message : "Unable to load market feed."); }
      finally { if (!cancelled) setMarketLoading(false); }
    };
    void loadMarkets();
    const timer = window.setInterval(loadMarkets, 60000);
    return () => { cancelled = true; window.clearInterval(timer); };
  }, []);

  const copyAddress = async () => {
    if (!account) return;
    try { await navigator.clipboard.writeText(account); setCopied(true); window.setTimeout(() => setCopied(false), 1800); }
    catch { setWalletError("Clipboard unavailable. Select and copy the address manually."); }
  };
  const isSolana = selectedNetwork.family === "solana";

  useEffect(() => {
    setProviderAvailable(isSolana ? Boolean(window.solana) : Boolean(window.ethereum));
  }, [isSolana]);

  const refreshWallet = useCallback(async () => {
    try {
      if (selectedNetwork.family === "solana") {
        const key = window.solana?.publicKey?.toString() ?? "";
        setAccount(key);
        setChainId(key ? "mainnet-beta (wallet-reported)" : "");
        setWalletFamily(key ? "solana" : "");
        return;
      }
      if (!window.ethereum) { setAccount(""); setChainId(""); setWalletFamily(""); return; }
      const accounts = await window.ethereum.request({ method: "eth_accounts" }) as string[];
      const chain = await window.ethereum.request({ method: "eth_chainId" }) as string;
      setAccount(accounts?.[0] ?? "");
      setChainId(chain ?? "");
      setWalletFamily(accounts?.[0] ? "evm" : "");
    } catch { setWalletError("Unable to read wallet connection."); }
  }, [selectedNetwork.family]);

  useEffect(() => {
    void refreshWallet();
    const onAccounts = () => { void refreshWallet(); };
    const onChain = () => { void refreshWallet(); };
    window.ethereum?.on?.("accountsChanged", onAccounts);
    window.ethereum?.on?.("chainChanged", onChain);
    return () => {
      window.ethereum?.removeListener?.("accountsChanged", onAccounts);
      window.ethereum?.removeListener?.("chainChanged", onChain);
    };
  }, [refreshWallet, network]);

  const connectWallet = async () => {
    setWalletError("");
    try {
      if (selectedNetwork.family === "solana") {
        if (!window.solana?.connect) {
          setWalletError("No compatible Solana wallet detected. Open this app in a wallet browser such as Phantom.");
          return;
        }
        const result = await window.solana.connect();
        const key = result.publicKey.toString();
        setAccount(key);
        setChainId("mainnet-beta (wallet-reported)");
        setWalletFamily("solana");
      } else {
        if (!window.ethereum) {
          setWalletError("No EVM wallet detected. Open this app in MetaMask, Rabby or another EIP-1193 wallet browser.");
          return;
        }
        const accounts = await window.ethereum.request({ method: "eth_requestAccounts" }) as string[];
        const chain = await window.ethereum.request({ method: "eth_chainId" }) as string;
        setAccount(accounts?.[0] ?? "");
        setChainId(chain ?? "");
        setWalletFamily("evm");
      }
      setNotice("Wallet connected. This milestone is read-only: swaps, approvals and signatures are not enabled.");
    } catch (error) {
      setWalletError(error instanceof Error ? error.message : "Wallet connection was rejected.");
    }
  };

  const disconnectWallet = () => {
    if (walletFamily === "solana") void window.solana?.disconnect?.().catch(() => {});
    setAccount("");
    setChainId("");
    setWalletFamily("");
    setNotice("Wallet disconnected in this interface. For full revocation, use your wallet's connected-sites settings.");
  };

  const switchTab = (next: string) => {
    setTab(next);
    setNotice(next === "swap"
      ? "Swap interface preview. A verified router and chain configuration are required before transactions can be enabled."
      : next === "liquidity"
      ? "Liquidity positions will be read from verified on-chain pool contracts after the target chain is selected."
      : next === "portfolio"
      ? "Portfolio balances will be read directly from the connected public address. No custody or server-side wallet storage."
      : "Market data will be sourced from configured DEX pools and clearly labelled by block/time.");
  };

  const shortAddress = account ? account.slice(0, 6) + "..." + account.slice(-4) : "";
  const activeNetwork = selectedNetwork;
  const chainMatches = isSolana
    ? walletFamily === "solana"
    : walletFamily === "evm" && chainId.toLowerCase() === activeNetwork.chainId;

  useEffect(() => {
    let cancelled = false;
    const readBalance = async () => {
      if (!account || !chainMatches) {
        setNativeBalance("");
        setBalanceError(account ? "Switch your wallet to the selected network to read its balance." : "");
        setBalanceLoading(false);
        return;
      }
      setBalanceLoading(true);
      setBalanceError("");
      try {
        const controller = new AbortController();
        const timeout = window.setTimeout(() => controller.abort(), 12000);
        try {
          const body = isSolana
            ? { jsonrpc: "2.0", id: 1, method: "getBalance", params: [account, { commitment: "confirmed" }] }
            : { jsonrpc: "2.0", id: 1, method: "eth_getBalance", params: [account, "latest"] };
          const response = await fetch(activeNetwork.rpc, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
            signal: controller.signal
          });
          if (!response.ok) throw new Error("Public RPC request failed (" + response.status + ").");
          const payload = await response.json();
          if (payload.error) throw new Error(payload.error.message || "RPC provider returned an error.");
          const raw = isSolana ? payload.result?.value : payload.result;
          if (raw === undefined || raw === null) throw new Error("The RPC provider returned no balance.");
          const baseUnits = isSolana ? BigInt(raw) : BigInt(raw);
          const divisor = 10n ** BigInt(activeNetwork.decimals);
          const whole = baseUnits / divisor;
          const fraction = (baseUnits % divisor).toString().padStart(activeNetwork.decimals, "0").slice(0, 6).replace(/0+$/, "");
          const formatted = fraction ? whole.toString() + "." + fraction : whole.toString();
          if (!cancelled) {
            setNativeBalance(formatted);
            setBalanceUpdatedAt(new Date().toLocaleTimeString());
            setBalanceError("");
          }
        } finally {
          window.clearTimeout(timeout);
        }
      } catch (error) {
        if (!cancelled) setBalanceError(error instanceof Error ? error.message : "Unable to read native balance.");
      } finally {
        if (!cancelled) setBalanceLoading(false);
      }
    };
    void readBalance();
    const timer = window.setInterval(readBalance, 30000);
    return () => { cancelled = true; window.clearInterval(timer); };
  }, [account, chainMatches, activeNetwork.id, activeNetwork.rpc, activeNetwork.decimals, activeNetwork.symbol, isSolana]);

  return <main style={{ minHeight: "100vh", background: "#070b10", color: "#e8f2f5", fontFamily: "Inter,system-ui,sans-serif", padding: "0 16px 48px" }}>
    <style>{`@media(min-width:760px){.geo-grid{grid-template-columns:1.5fr 1fr!important}.geo-tabs{grid-template-columns:repeat(5,1fr)!important}} .geo-btn{transition:.18s ease}.geo-btn:hover{filter:brightness(1.15);transform:translateY(-1px)} input,select{color-scheme:dark}`}</style>
    <div style={{ maxWidth: 1180, margin: "0 auto" }}>
      <header style={{ display: "flex", alignItems: "center", gap: 14, padding: "24px 0", borderBottom: "1px solid #182630", flexWrap: "wrap" }}>
        <button className="geo-btn" onClick={() => navigate("/")} style={{ ...muted, background: "transparent", border: "1px solid #263c47", borderRadius: 9, padding: "9px 12px", cursor: "pointer" }}>← GODMODE</button>
        <div style={{ flex: 1, minWidth: 160 }}>
          <div style={{ color: cyan, letterSpacing: 3, fontSize: 10, fontWeight: 800 }}>GODMODE / DECENTRALISED FINANCE</div>
          <div style={{ fontSize: 25, fontWeight: 850, letterSpacing: 1 }}>GEOMETRIA <span style={{ color: cyan, fontSize: 11 }}>DEX</span></div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ ...muted, color: account ? "#36df9b" : "#d7a84b" }}>{account ? "WALLET CONNECTED" : "SELF-CUSTODY"}</span>
          <button className="geo-btn" onClick={account ? disconnectWallet : connectWallet} style={{ background: account ? "#132b2a" : "#07363d", border: "1px solid #167b83", color: "#bafaff", padding: "10px 14px", borderRadius: 9, fontWeight: 700, cursor: "pointer" }}>{account ? shortAddress : "Connect wallet"}</button>
        </div>
      </header>

      <section style={{ padding: "26px 0 18px" }}>
        <div style={{ color: cyan, fontSize: 10, letterSpacing: 2, fontWeight: 800 }}>NON-CUSTODIAL • WALLET-FIRST • TRANSPARENT</div>
        <h1 style={{ fontSize: "clamp(25px,5vw,42px)", margin: "8px 0", letterSpacing: -1 }}>Your keys. Your assets. Your decisions.</h1>
        <p style={{ ...muted, maxWidth: 720, lineHeight: 1.7 }}>A self-custody DEX workspace inside GODMODE. Wallet connection is enabled; trading remains safely disabled until contracts, routing, chain and security reviews are verified.</p>
      </section>

      <div className="geo-grid" style={{ display: "grid", gridTemplateColumns: "1fr", gap: 14 }}>
        <section style={panel}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <div><div style={{ ...muted, letterSpacing: 1.5 }}>DEX WORKSPACE</div><div style={{ fontSize: 19, fontWeight: 750, marginTop: 5 }}>Trade & manage</div></div>
            <select value={network} onChange={(e) => { setNetwork(e.target.value); setAccount(""); setChainId(""); setWalletFamily(""); setWalletError(""); }} style={{ background: "#0a141b", border: "1px solid #28505a", borderRadius: 8, padding: "9px 12px" }}>{networks.map((n) => <option key={n.id} value={n.id}>{n.name}</option>)}</select>
          </div>
          <div className="geo-tabs" style={{ display: "grid", gridTemplateColumns: "repeat(2,1fr)", gap: 7, margin: "18px 0" }}>
            {["swap", "deposit", "liquidity", "portfolio", "markets"].map((item) => <button key={item} className="geo-btn" onClick={() => switchTab(item)} style={{ background: tab === item ? "#10343b" : "#0b151d", border: "1px solid " + (tab === item ? "#167f89" : "#21333d"), color: tab === item ? "#aafaff" : "#91a4ae", padding: "11px 8px", borderRadius: 8, textTransform: "uppercase", fontSize: 10, fontWeight: 800, letterSpacing: 1, cursor: "pointer" }}>{item}</button>)}
          </div>
          {tab === "deposit" && <div style={{ display: "grid", gap: 12 }}>
            <div style={{fontWeight:800,fontSize:18}}>Receive assets to your wallet</div>
            <p style={{...muted,lineHeight:1.7}}>This is a self-custody receive flow. Your deposit address is the public address of the wallet you connected. GEOMETRIA does not receive, pool, or hold your funds.</p>
            <div style={{background:"#091219",border:"1px solid #28505a",borderRadius:10,padding:14}}>
              <div style={muted}>NETWORK SELECTED</div><div style={{fontWeight:800,marginTop:5}}>{selectedNetwork.name}</div>
              <div style={{...muted,marginTop:14}}>YOUR RECEIVING ADDRESS</div>
              <div style={{wordBreak:"break-all",fontSize:13,marginTop:7,color:account?"#bafaff":"#e6c276"}}>{account || "Connect your wallet to display its public receiving address."}</div>
              <button disabled={!account} onClick={copyAddress} style={{marginTop:12,background:"#10343b",border:"1px solid #167f89",color:"#bafaff",borderRadius:8,padding:"10px 14px",fontWeight:800,opacity:account?1:.5}}>{copied?"Address copied":"Copy receiving address"}</button>
            </div>
            <div style={{background:"#2a2010",border:"1px solid #71552a",borderRadius:9,padding:12,color:"#f2d59a",fontSize:12,lineHeight:1.7}}>Network safety: only send assets supported by the selected network. Sending an asset on the wrong chain or to an incompatible address can result in permanent loss. Confirm the network and address in your wallet before sending. Test with a small amount first.</div>
            <div style={muted}>No app-controlled deposit address or smart-contract vault is configured. Contract deposits and cross-chain bridges remain disabled pending independent security review.</div>
          </div>}
          {tab === "markets" && <div style={{display:"grid",gap:8}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:8}}><strong>Global market snapshot</strong><span style={{...muted}}>{marketLoading?"Refreshing…":"Auto-refresh: 60s"}</span></div>
            {marketError && <div role="status" style={{color:"#e6c276",fontSize:12}}>{marketError}</div>}
            {marketRows.length===0 && <div style={muted}>Waiting for market data provider…</div>}
            {marketRows.map((coin)=> <div key={coin.id} style={{display:"grid",gridTemplateColumns:"minmax(90px,1fr) auto auto",gap:10,alignItems:"center",borderBottom:"1px solid #1b2c35",padding:"10px 0"}}>
              <div><div style={{fontWeight:750,fontSize:13}}>{coin.name}</div><div style={muted}>{coin.symbol.toUpperCase()}</div></div>
              <div style={{textAlign:"right",fontVariantNumeric:"tabular-nums",fontSize:13}}>${Number(coin.current_price).toLocaleString(undefined,{maximumFractionDigits:6})}</div>
              <div style={{textAlign:"right",fontSize:12,color:coin.price_change_percentage_24h>=0?"#36df9b":"#ff8d8d"}}>{Number(coin.price_change_percentage_24h).toFixed(2)}%</div>
            </div>)}
            <div style={muted}>Source: CoinGecko public market API. Indicative global prices, not executable DEX quotes. Availability and refresh limits depend on the provider.</div>
          </div>}
          {tab === "swap" && <div style={{ display: "grid", gap: 10 }}>
            <label style={muted}>YOU PAY</label>
            <div style={{ display: "flex", gap: 8, background: "#091219", border: "1px solid #223b46", borderRadius: 10, padding: 13 }}>
              <input value={amount} onChange={(e) => setAmount(e.target.value)} inputMode="decimal" placeholder="0.00" style={{ minWidth: 0, flex: 1, background: "transparent", border: 0, outline: 0, fontSize: 23 }} />
              <select value={from} onChange={(e) => setFrom(e.target.value)} style={{ background: "#14232b", border: 0, borderRadius: 7, padding: "0 9px" }}>{["ETH","USDC","USDT","WETH","GEO"].map((t) => <option key={t}>{t}</option>)}</select>
            </div>
            <div style={{ textAlign: "center", color: cyan, fontSize: 22 }}>⇅</div>
            <label style={muted}>YOU RECEIVE</label>
            <div style={{ display: "flex", gap: 8, background: "#091219", border: "1px solid #223b46", borderRadius: 10, padding: 13 }}>
              <div style={{ flex: 1, fontSize: 23, color: "#728792" }}>—</div>
              <select value={to} onChange={(e) => setTo(e.target.value)} style={{ background: "#14232b", border: 0, borderRadius: 7, padding: "0 9px" }}>{["GEO","ETH","USDC","USDT","WETH"].map((t) => <option key={t}>{t}</option>)}</select>
            </div>
            <div style={{ ...muted, background: "#101c23", padding: 12, borderRadius: 8, lineHeight: 1.6 }}>Quote unavailable until a verified {activeNetwork.name} router, token list and liquidity source are configured. No estimated rate is fabricated.</div>
            <button disabled style={{ background: "#16444a", color: "#78aeb2", border: 0, borderRadius: 9, padding: 14, fontWeight: 800, cursor: "not-allowed" }}>Swap unavailable — integration pending</button>
          </div>}
          {tab === "portfolio" && <div style={{ display: "grid", gap: 12 }}>
            <strong>On-chain wallet balance</strong>
            <div style={{ background: "#091219", border: "1px solid #28505a", borderRadius: 10, padding: 16 }}>
              <div style={muted}>{selectedNetwork.name} native asset</div>
              <div style={{ fontSize: 27, fontWeight: 850, marginTop: 8, color: "#bafaff", fontVariantNumeric: "tabular-nums" }}>{account && chainMatches ? (balanceLoading && !nativeBalance ? "Reading…" : nativeBalance || "—") : "—"} <span style={{ fontSize: 13, color: "#8296a3" }}>{selectedNetwork.symbol}</span></div>
              <div style={{ ...muted, marginTop: 8 }}>{balanceUpdatedAt ? "Last updated " + balanceUpdatedAt + " · refreshes every 30 seconds" : "Read-only balance from a public RPC endpoint."}</div>
              {balanceError && <div role="status" style={{ color: "#e6c276", fontSize: 12, marginTop: 10 }}>{balanceError}</div>}
              {!account && <div style={{ ...muted, marginTop: 10 }}>Connect your wallet to read its public on-chain balance.</div>}
            </div>
            <div style={{ ...muted, lineHeight: 1.7 }}>This first portfolio milestone reads only the selected network's native coin. Token balances, NFTs, DeFi positions and transaction history are not yet included. Public RPC availability can vary.</div>
          </div>}
          {tab === "liquidity" && <div style={{ ...muted, minHeight: 170, display: "grid", placeItems: "center", textAlign: "center", lineHeight: 1.8, padding: 18 }}>{notice}</div>}
          <div style={{ ...muted, marginTop: 15, borderTop: "1px solid #1b2c35", paddingTop: 12 }}>Network status: {activeNetwork?.status}</div>
        </section>

        <aside style={{ display: "grid", gap: 14, alignContent: "start" }}>
          <section style={panel}>
            <div style={{ ...muted, letterSpacing: 1.5 }}>WALLET OVERVIEW</div>
            <div style={{ fontSize: 22, fontWeight: 800, margin: "12px 0 5px" }}>{account ? shortAddress : "Not connected"}</div>
            <div style={muted}>Wallet network: {chainId || "—"}</div>
            <div style={{ color: chainMatches ? "#36df9b" : "#e6c276", fontSize: 12, marginTop: 8 }}>{account ? (chainMatches ? "Wallet family matches selected network" : "Check wallet network before using this network") : "No wallet connected"}</div>
            <div style={{ borderTop: "1px solid #1b2c35", marginTop: 16, paddingTop: 13, ...muted, lineHeight: 1.7 }}>Public address only. Private keys and seed phrases are never requested, transmitted or stored by this app.</div>
            {walletError && <div role="alert" style={{ color: "#ff8d8d", fontSize: 12, marginTop: 12 }}>{walletError}</div>}
            {!providerAvailable && <div style={{ color: "#e6c276", fontSize: 12, marginTop: 12 }}>{isSolana ? "Open in a Solana wallet browser such as Phantom." : "Open in an EVM wallet browser such as MetaMask or Rabby."}</div>}
          </section>
          <section style={panel}>
            <div style={{ color: cyan, fontSize: 10, fontWeight: 800, letterSpacing: 1.5 }}>SECURITY BY DESIGN</div>
            {["Non-custodial wallet connection", "No private-key collection", "Explicit transaction review", "Token and contract verification", "Slippage and price-impact limits", "Emergency pause before execution"].map((item) => <div key={item} style={{ display: "flex", gap: 9, alignItems: "center", marginTop: 13, fontSize: 12 }}><span style={{ color: "#36df9b" }}>✓</span>{item}</div>)}
          </section>
        </aside>
      </div>

      <section style={{ ...panel, marginTop: 14 }}>
        <div style={{ color: cyan, fontSize: 10, fontWeight: 800, letterSpacing: 1.5 }}>MULTI-CHAIN BUILD STATUS</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))", gap: 12, marginTop: 14 }}>
          {[["EVM networks","Ethereum, Base, Polygon, Arbitrum, Optimism, BNB Chain, Avalanche"],["Solana","Wallet public-key adapter foundation"],["DEX routing","Awaiting audited chain-specific aggregators"],["Token registry","Awaiting verified contract/mint allowlists"]].map(([title,desc]) => <div key={title} style={{ background: "#09141a", borderRadius: 9, padding: 12 }}><div style={{ fontWeight: 700, fontSize: 13 }}>{title}</div><div style={{ ...muted, marginTop: 6, lineHeight: 1.5 }}>{desc}</div></div>)}
        </div>
      </section>
      <footer style={{ ...muted, textAlign: "center", padding: "22px 0", lineHeight: 1.7 }}>GEOMETRIA is software infrastructure, not a promise of returns. On-chain transactions can be irreversible and assets can lose value. Verify every token and contract address independently.</footer>
    </div>
  </main>;
}
