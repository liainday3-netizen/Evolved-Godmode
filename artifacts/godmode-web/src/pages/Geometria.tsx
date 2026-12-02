import React, { useCallback, useEffect, useState } from "react";
import { useLocation } from "wouter";
import Colors from "@/lib/colors";

type Eip1193Provider = {
  request(args: { method: string; params?: unknown[] }): Promise<unknown>;
  on?: (event: string, listener: (...args: unknown[]) => void) => void;
  removeListener?: (event: string, listener: (...args: unknown[]) => void) => void;
};
declare global { interface Window { ethereum?: Eip1193Provider } }

const panel: React.CSSProperties = { background: "rgba(13,18,27,.92)", border: "1px solid #1c3440", borderRadius: 14, padding: 18 };
const muted: React.CSSProperties = { color: "#8296a3", fontSize: 12 };
const cyan = "#16d9e8";
const networks = [{ id: "ethereum", name: "Ethereum", status: "Chain integration pending" }, { id: "base", name: "Base", status: "Chain integration pending" }, { id: "polygon", name: "Polygon", status: "Chain integration pending" }, { id: "arbitrum", name: "Arbitrum", status: "Chain integration pending" }];

export default function Geometria() {
  const [, navigate] = useLocation();
  const [account, setAccount] = useState("");
  const [chainId, setChainId] = useState("");
  const [walletError, setWalletError] = useState("");
  const [network, setNetwork] = useState("base");
  const [tab, setTab] = useState("swap");
  const [from, setFrom] = useState("ETH");
  const [to, setTo] = useState("GEO");
  const [amount, setAmount] = useState("");
  const [notice, setNotice] = useState("Connect a wallet to view your on-chain account. No funds or keys are held by GODMODE.");
  const [providerAvailable, setProviderAvailable] = useState(false);

  useEffect(() => { setProviderAvailable(Boolean(window.ethereum)); }, []);

  const refreshWallet = useCallback(async () => {
    if (!window.ethereum) return;
    try {
      const accounts = await window.ethereum.request({ method: "eth_accounts" }) as string[];
      const chain = await window.ethereum.request({ method: "eth_chainId" }) as string;
      setAccount(accounts?.[0] ?? "");
      setChainId(chain ?? "");
    } catch { setWalletError("Unable to read wallet connection."); }
  }, []);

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
  }, [refreshWallet]);

  const connectWallet = async () => {
    setWalletError("");
    if (!window.ethereum) {
      setWalletError("No injected wallet detected. Open this app in MetaMask, Rabby or another EIP-1193 wallet browser.");
      return;
    }
    try {
      const accounts = await window.ethereum.request({ method: "eth_requestAccounts" }) as string[];
      const chain = await window.ethereum.request({ method: "eth_chainId" }) as string;
      setAccount(accounts?.[0] ?? "");
      setChainId(chain ?? "");
      setNotice("Wallet connected. This milestone is read-only: swaps, approvals and signatures are not enabled.");
    } catch (error) {
      setWalletError(error instanceof Error ? error.message : "Wallet connection was rejected.");
    }
  };

  const disconnectWallet = () => {
    setAccount("");
    setChainId("");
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
  const activeNetwork = networks.find((item) => item.id === network);

  return <main style={{ minHeight: "100vh", background: "#070b10", color: "#e8f2f5", fontFamily: "Inter,system-ui,sans-serif", padding: "0 16px 48px" }}>
    <style>{`@media(min-width:760px){.geo-grid{grid-template-columns:1.5fr 1fr!important}.geo-tabs{grid-template-columns:repeat(4,1fr)!important}} .geo-btn{transition:.18s ease}.geo-btn:hover{filter:brightness(1.15);transform:translateY(-1px)} input,select{color-scheme:dark}`}</style>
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
            <select value={network} onChange={(e) => setNetwork(e.target.value)} style={{ background: "#0a141b", border: "1px solid #28505a", borderRadius: 8, padding: "9px 12px" }}>{networks.map((n) => <option key={n.id} value={n.id}>{n.name}</option>)}</select>
          </div>
          <div className="geo-tabs" style={{ display: "grid", gridTemplateColumns: "repeat(2,1fr)", gap: 7, margin: "18px 0" }}>
            {["swap", "liquidity", "portfolio", "markets"].map((item) => <button key={item} className="geo-btn" onClick={() => switchTab(item)} style={{ background: tab === item ? "#10343b" : "#0b151d", border: "1px solid " + (tab === item ? "#167f89" : "#21333d"), color: tab === item ? "#aafaff" : "#91a4ae", padding: "11px 8px", borderRadius: 8, textTransform: "uppercase", fontSize: 10, fontWeight: 800, letterSpacing: 1, cursor: "pointer" }}>{item}</button>)}
          </div>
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
            <div style={{ ...muted, background: "#101c23", padding: 12, borderRadius: 8, lineHeight: 1.6 }}>Quote unavailable until a verified {activeNetwork?.name} router, token list and liquidity source are configured. No estimated rate is fabricated.</div>
            <button disabled style={{ background: "#16444a", color: "#78aeb2", border: 0, borderRadius: 9, padding: 14, fontWeight: 800, cursor: "not-allowed" }}>Swap unavailable — integration pending</button>
          </div>}
          {tab !== "swap" && <div style={{ ...muted, minHeight: 170, display: "grid", placeItems: "center", textAlign: "center", lineHeight: 1.8, padding: 18 }}>{notice}</div>}
          <div style={{ ...muted, marginTop: 15, borderTop: "1px solid #1b2c35", paddingTop: 12 }}>Network status: {activeNetwork?.status}</div>
        </section>

        <aside style={{ display: "grid", gap: 14, alignContent: "start" }}>
          <section style={panel}>
            <div style={{ ...muted, letterSpacing: 1.5 }}>WALLET OVERVIEW</div>
            <div style={{ fontSize: 22, fontWeight: 800, margin: "12px 0 5px" }}>{account ? shortAddress : "Not connected"}</div>
            <div style={muted}>Chain ID: {chainId || "—"}</div>
            <div style={{ borderTop: "1px solid #1b2c35", marginTop: 16, paddingTop: 13, ...muted, lineHeight: 1.7 }}>Public address only. Private keys and seed phrases are never requested, transmitted or stored by this app.</div>
            {walletError && <div role="alert" style={{ color: "#ff8d8d", fontSize: 12, marginTop: 12 }}>{walletError}</div>}
            {!providerAvailable && <div style={{ color: "#e6c276", fontSize: 12, marginTop: 12 }}>Open in a compatible wallet browser to connect.</div>}
          </section>
          <section style={panel}>
            <div style={{ color: cyan, fontSize: 10, fontWeight: 800, letterSpacing: 1.5 }}>SECURITY BY DESIGN</div>
            {["Non-custodial wallet connection", "No private-key collection", "Explicit transaction review", "Token and contract verification", "Slippage and price-impact limits", "Emergency pause before execution"].map((item) => <div key={item} style={{ display: "flex", gap: 9, alignItems: "center", marginTop: 13, fontSize: 12 }}><span style={{ color: "#36df9b" }}>✓</span>{item}</div>)}
          </section>
        </aside>
      </div>

      <section style={{ ...panel, marginTop: 14 }}>
        <div style={{ color: cyan, fontSize: 10, fontWeight: 800, letterSpacing: 1.5 }}>GEOMETRIA BUILD STATUS</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))", gap: 12, marginTop: 14 }}>
          {[["Wallet adapter","Connected-wallet read access"],["DEX router","Awaiting chain + contract"],["Price quotes","Awaiting trusted liquidity source"],["Liquidity pools","Awaiting verified pool contracts"]].map(([title,desc]) => <div key={title} style={{ background: "#09141a", borderRadius: 9, padding: 12 }}><div style={{ fontWeight: 700, fontSize: 13 }}>{title}</div><div style={{ ...muted, marginTop: 6, lineHeight: 1.5 }}>{desc}</div></div>)}
        </div>
      </section>
      <footer style={{ ...muted, textAlign: "center", padding: "22px 0", lineHeight: 1.7 }}>GEOMETRIA is software infrastructure, not a promise of returns. On-chain transactions can be irreversible and assets can lose value. Verify every token and contract address independently.</footer>
    </div>
  </main>;
}
