import { useState } from "react";

const ACCOUNT = {
  dailyDD: 200,
  maxDD: 500,
  phase1Target: 400,
  phase2Target: 300,
  totalTarget: 700,
};

const RISK_PER_TRADE = 40; // 2% of implied $2000 balance equiv, or $40 flat
const MAX_TRADES_PER_DAY = 3;
const MAX_LOSSES_PER_DAY = 2;
const DAILY_PROFIT_TARGET = 80; // ~40% of daily DD limit

const pairs = [
  {
    pair: "XAUUSD",
    emoji: "🥇",
    session: "London / NY",
    notes: "Highest volatility. Trade only during sessions with clear structure. Wider SL needed.",
    rr: "1:2 minimum",
    tip: "Avoid news spikes (CPI, NFP). Look for London breakout setups.",
  },
  {
    pair: "AUDUSD",
    emoji: "🇦🇺",
    session: "London / Sydney",
    notes: "Moderate volatility. Trends well. Good for clean structure trades.",
    rr: "1:2 minimum",
    tip: "Best entries during London open. Follow USD sentiment.",
  },
  {
    pair: "AUDJPY",
    emoji: "📊",
    session: "Tokyo / London",
    notes: "Risk-on/risk-off pair. Moves with market sentiment. Good trending pair.",
    rr: "1:2 minimum",
    tip: "Watch Asian session for momentum. Strong trending behavior.",
  },
];

const phases = [
  {
    phase: "Phase 1",
    target: 400,
    color: "text-amber-500",
    bg: "bg-amber-500/10",
    border: "border-amber-500/30",
    tradesNeeded: Math.ceil(400 / (RISK_PER_TRADE * 2)),
    desc: "Hit $400 profit without breaching daily ($200) or max ($500) drawdown.",
  },
  {
    phase: "Phase 2",
    target: 300,
    color: "text-blue-500",
    bg: "bg-blue-500/10",
    border: "border-blue-500/30",
    tradesNeeded: Math.ceil(300 / (RISK_PER_TRADE * 2)),
    desc: "Hit $300 more profit. Same drawdown rules. Stay consistent — don't rush.",
  },
];

const rules = [
  {
    icon: "💰",
    title: "Risk Per Trade",
    value: "$40",
    sub: "2% of a $2,000 equivalent base",
    detail: "Never move your SL to increase size. $40 max loss per trade, no exceptions. If your SL requires more than $40 risk, skip the trade.",
  },
  {
    icon: "📉",
    title: "Max Losses Per Day",
    value: "2 losses",
    sub: "= $80 max daily loss from trades",
    detail: "After 2 losing trades, close the platform and walk away. You still have $120 buffer before hitting the $200 daily DD limit — protect it.",
  },
  {
    icon: "🏆",
    title: "Daily Profit Target",
    value: "$80",
    sub: "2 wins at 1:2 RR",
    detail: "Once you hit $80 profit for the day, STOP. Lock in the gains. Greed after hitting target is where funded accounts die.",
  },
  {
    icon: "🔢",
    title: "Max Trades Per Day",
    value: "3 trades",
    sub: "Quality over quantity",
    detail: "Maximum 3 trades per day — one per pair. If no clean setup exists on a pair, skip it. Forced trades are losing trades.",
  },
  {
    icon: "📐",
    title: "Minimum RR Ratio",
    value: "1:2",
    sub: "Risk $40 to make $80",
    detail: "Never take a trade with less than 1:2 RR. At 1:2, you only need a 34% win rate to be profitable. Don't compromise this.",
  },
  {
    icon: "🛑",
    title: "Hard Stop Rules",
    value: "No revenge trades",
    sub: "2 losses = done for the day",
    detail: "After hitting 2 losses OR hitting $80 profit — the trading day is over. No exceptions. Consistency builds the account; emotions destroy it.",
  },
];

function ProgressBar({ value, max, colorClass }: { value: number; max: number; colorClass: string }) {
  const pct = Math.max(0, Math.min((value / max) * 100, 100));
  return (
    <div className="bg-white/5 rounded-full h-2 overflow-hidden w-full">
      <div
        className={`h-full rounded-full transition-all duration-500 ease-out ${colorClass}`}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

export default function App() {
  const [tracker, setTracker] = useState({ wins: 0, losses: 0, pnl: 0 });
  const [log, setLog] = useState<{result: string, pnl: number, time: string}[]>([]);

  const addTrade = (result: "win" | "loss") => {
    const pnl = result === "win" ? RISK_PER_TRADE * 2 : -RISK_PER_TRADE;
    const newTracker = {
      wins: tracker.wins + (result === "win" ? 1 : 0),
      losses: tracker.losses + (result === "loss" ? 1 : 0),
      pnl: tracker.pnl + pnl,
    };
    setTracker(newTracker);
    setLog([{ result, pnl, time: new Date().toLocaleTimeString() }, ...log]);
  };

  const reset = () => { setTracker({ wins: 0, losses: 0, pnl: 0 }); setLog([]); };

  const totalTrades = tracker.wins + tracker.losses;
  const doneForDay = tracker.losses >= MAX_LOSSES_PER_DAY || tracker.pnl >= DAILY_PROFIT_TARGET;
  
  let statusColorClass = "border-amber-500/40 text-amber-500";
  if (doneForDay) {
    statusColorClass = tracker.pnl >= DAILY_PROFIT_TARGET ? "border-green-500/40 text-green-500" : "border-red-500/40 text-red-500";
  }
  
  const statusBgClass = doneForDay ? "bg-black/20" : "bg-black/10";

  const statusText = doneForDay
    ? tracker.pnl >= DAILY_PROFIT_TARGET ? "🎯 Daily Target Hit — Stop Trading!" : "🛑 Loss Limit Hit — Stop Trading!"
    : totalTrades >= MAX_TRADES_PER_DAY ? "⚠️ Max Trades Reached" : "✅ Active — Trading Allowed";

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-slate-200 font-sans p-4 sm:p-6 lg:p-8">
      <div className="w-full space-y-8">

        {/* Header */}
        <header className="border-b border-white/10 pb-6">
          <div className="text-[11px] tracking-[0.2em] text-slate-500 uppercase mb-2">
            Prop Firm Challenge
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-100 mb-2">
            Risk & Trade Management Plan
          </h1>
          <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-slate-500 mt-3">
            <span>Daily DD: <span className="text-amber-500 font-medium">${ACCOUNT.dailyDD}</span></span>
            <span className="hidden sm:inline">·</span>
            <span>Max DD: <span className="text-red-500 font-medium">${ACCOUNT.maxDD}</span></span>
            <span className="hidden sm:inline">·</span>
            <span>Total Target: <span className="text-green-500 font-medium">${ACCOUNT.totalTarget}</span></span>
          </div>
        </header>

        {/* Daily Trade Tracker (Moved up for active use) */}
        <section className="space-y-4">
          <h2 className="text-[13px] tracking-widest uppercase text-slate-500 font-semibold">
            Daily Trade Tracker
          </h2>
          <div className="bg-white/5 border border-white/10 rounded-xl p-5 sm:p-6 shadow-lg">
            
            {/* Status */}
            <div className={`border rounded-lg px-4 py-3 mb-5 text-sm font-semibold flex items-center justify-center text-center ${statusBgClass} ${statusColorClass}`}>
              {statusText}
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-3 mb-6 bg-black/20 rounded-xl p-4 border border-white/5">
              <div className="text-center">
                <div className="text-[11px] text-slate-400 mb-1">Trades</div>
                <div className="text-2xl font-bold text-blue-400">{totalTrades}</div>
                <div className="text-[10px] text-slate-600">/ {MAX_TRADES_PER_DAY} max</div>
              </div>
              <div className="text-center border-l border-white/10">
                <div className="text-[11px] text-slate-400 mb-1">Losses</div>
                <div className="text-2xl font-bold text-red-500">{tracker.losses}</div>
                <div className="text-[10px] text-slate-600">/ {MAX_LOSSES_PER_DAY} max</div>
              </div>
              <div className="text-center border-l border-white/10">
                <div className="text-[11px] text-slate-400 mb-1">P&L</div>
                <div className={`text-2xl font-bold ${tracker.pnl >= 0 ? "text-green-500" : "text-red-500"}`}>
                  {tracker.pnl >= 0 ? "+" : ""}${tracker.pnl}
                </div>
                <div className="text-[10px] text-slate-400 invisible">spacer</div>
              </div>
            </div>

            {/* Progress bars */}
            <div className="space-y-4 mb-6">
              <div>
                <div className="flex justify-between text-[11px] text-slate-400 mb-1 px-1">
                  <span>Daily P&L toward target</span>
                  <span>${Math.max(tracker.pnl, 0)} / ${DAILY_PROFIT_TARGET}</span>
                </div>
                <ProgressBar value={Math.max(tracker.pnl, 0)} max={DAILY_PROFIT_TARGET} colorClass="bg-green-500" />
              </div>
              <div>
                <div className="flex justify-between text-[11px] text-slate-400 mb-1 px-1">
                  <span>Loss limit usage</span>
                  <span>${Math.abs(Math.min(tracker.pnl, 0))} / $80 max</span>
                </div>
                <ProgressBar value={Math.abs(Math.min(tracker.pnl, 0))} max={ACCOUNT.dailyDD / 2} colorClass="bg-red-500" />
              </div>
            </div>

            {/* Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 mb-4">
              <button
                onClick={() => addTrade("win")}
                disabled={doneForDay || totalTrades >= MAX_TRADES_PER_DAY}
                className="flex-1 py-3 px-4 rounded-lg font-bold text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed bg-green-700 hover:bg-green-600 text-white disabled:bg-slate-800 disabled:text-slate-400"
              >
                + Win (+$80)
              </button>
              <button
                onClick={() => addTrade("loss")}
                disabled={doneForDay || totalTrades >= MAX_TRADES_PER_DAY}
                className="flex-1 py-3 px-4 rounded-lg font-bold text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed bg-red-900 hover:bg-red-800 text-white disabled:bg-slate-800 disabled:text-slate-400"
              >
                − Loss (−$40)
              </button>
              <button
                onClick={reset}
                className="py-3 px-5 rounded-lg text-[13px] border border-white/10 hover:bg-white/5 transition-colors text-slate-400 hover:text-slate-200"
              >
                Reset
              </button>
            </div>

            {/* Trade log */}
            {log.length > 0 && (
              <div className="mt-6 pt-4 border-t border-white/10">
                <div className="text-[11px] text-slate-500 mb-3 tracking-wider uppercase font-semibold">Trade Log</div>
                <div className="space-y-1 max-h-40 overflow-y-auto pr-2">
                  {log.map((t, i) => (
                    <div key={i} className={`flex justify-between text-[13px] py-2 border-b border-white/5 last:border-0 ${t.result === "win" ? "text-green-500" : "text-red-500"}`}>
                      <span className="font-medium flex items-center gap-1.5">
                        {t.result === "win" ? "✅" : "❌"} {t.result === "win" ? "Win" : "Loss"}
                      </span>
                      <span className="font-bold">{t.pnl > 0 ? "+" : ""}${t.pnl}</span>
                      <span className="text-slate-500 text-[11px] font-mono">{t.time}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Core Rules Grid */}
        <section className="space-y-4">
          <h2 className="text-[13px] tracking-widest uppercase text-slate-500 font-semibold">
            Core Rules
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            {rules.map((r) => (
              <div key={r.title} className="bg-white/5 border border-white/10 rounded-xl p-4 sm:p-5 hover:bg-white/10 transition-colors">
                <div className="text-2xl mb-2">{r.icon}</div>
                <div className="text-[11px] text-slate-500 uppercase tracking-wider mb-1 font-semibold">{r.title}</div>
                <div className="text-xl sm:text-2xl font-bold text-slate-100 leading-tight mb-1">{r.value}</div>
                <div className="text-[11px] text-slate-400 mb-3">{r.sub}</div>
                <div className="text-xs text-slate-400 leading-relaxed">{r.detail}</div>
              </div>
            ))}
          </div>
        </section>

        {/* Golden Rules */}
        <section className="bg-amber-500/5 border border-amber-500/20 rounded-xl p-5 sm:p-6 shadow-sm">
          <div className="text-[11px] text-amber-500 tracking-widest uppercase font-bold flex items-center gap-2 mb-4">
            <span>⚡</span> Golden Rules
          </div>
          <div className="space-y-3">
            {[
              "The daily drawdown limit ($200) is your hard wall. Never approach it.",
              "Two losses in a day = you're done. No debate, no exceptions.",
              "Hit your $80 daily target? Walk away. The market will be there tomorrow.",
              "No trade is better than a bad trade. Patience is the edge.",
              "1:2 RR is the floor. If the setup doesn't offer it, skip it.",
              "One trade per pair maximum per day. You're not scalping.",
            ].map((rule, idx) => (
              <div key={idx} className="flex gap-3 items-start">
                <div className="text-amber-500 mt-0.5 text-xs">▸</div>
                <div className="text-[13px] text-slate-300 leading-relaxed">{rule}</div>
              </div>
            ))}
          </div>
        </section>

        {/* Two Column Layout for wider screens */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Phase Roadmap */}
          <section className="space-y-4">
            <h2 className="text-[13px] tracking-widest uppercase text-slate-500 font-semibold">
              Phase Roadmap
            </h2>
            <div className="space-y-3">
              {phases.map((p) => (
                <div key={p.phase} className={`${p.bg} border ${p.border} rounded-xl p-5 shadow-sm`}>
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <div className={`text-[11px] ${p.color} uppercase tracking-widest font-bold mb-1`}>{p.phase}</div>
                      <div className="text-xl font-bold text-slate-100">${p.target} Target</div>
                    </div>
                    <div className="text-right">
                      <div className="text-[10px] text-slate-400 text-right">Min wins needed</div>
                      <div className={`text-2xl font-black ${p.color}`}>{p.tradesNeeded}</div>
                      <div className="text-[10px] text-slate-500 text-right">at 1:2 RR</div>
                    </div>
                  </div>
                  <div className="text-xs text-slate-400 leading-relaxed">{p.desc}</div>
                </div>
              ))}
              <div className="bg-green-500/10 border border-green-500/30 rounded-xl p-5 shadow-sm">
                <div className="text-[11px] text-green-500 uppercase tracking-widest font-bold mb-1.5">Funded Account</div>
                <div className="text-sm font-semibold text-slate-200">After $700 total profit — you're funded. Start requesting payouts.</div>
              </div>
            </div>
          </section>

          {/* Pairs & Checklist Column */}
          <div className="space-y-8">
            {/* Pairs Breakdown */}
            <section className="space-y-4">
              <h2 className="text-[13px] tracking-widest uppercase text-slate-500 font-semibold">
                Pairs Breakdown
              </h2>
              <div className="space-y-3">
                {pairs.map((p) => (
                  <div key={p.pair} className="bg-white/5 border border-white/10 rounded-xl p-4 flex gap-4 items-start shadow-sm hover:bg-white/10 transition-colors">
                    <div className="text-2xl sm:text-3xl bg-black/20 p-2 rounded-lg">{p.emoji}</div>
                    <div className="flex-1">
                      <div className="flex justify-between items-center mb-1">
                        <div className="font-bold text-base text-slate-100">{p.pair}</div>
                        <div className="text-[10px] sm:text-[11px] bg-blue-500/20 text-blue-400 px-2 py-0.5 rounded-full tracking-wider font-medium whitespace-nowrap">
                          {p.rr}
                        </div>
                      </div>
                      <div className="text-[11px] text-slate-400 mb-1.5 flex items-center gap-1">
                        <span>🕐</span> {p.session}
                      </div>
                      <div className="text-xs text-slate-300 mb-2 leading-relaxed">{p.notes}</div>
                      <div className="text-[11px] text-blue-300 bg-blue-500/10 rounded p-2 border border-blue-500/10 rounded-md">
                        💡 {p.tip}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Daily Checklist */}
            <section className="space-y-4">
              <h2 className="text-[13px] tracking-widest uppercase text-slate-500 font-semibold">
                Routine Checklist
              </h2>
              <div className="bg-white/5 border border-white/10 rounded-xl p-5 shadow-sm">
                {(
                  [
                    ["Pre-Market", [
                      "Check calendar — avoid red events",
                      "Identify S/R levels on all 3 pairs",
                      "Confirm session timing",
                    ]],
                    ["During Trading", [
                      "Only structure + 1:2 RR setups",
                      "Place SL before entering",
                      "After 2 losses OR $80 profit → stop",
                    ]],
                    ["Post-Session", [
                      "Log every trade detail",
                      "Track P&L toward phase target",
                    ]],
                  ] as const
                ).map(([section, items]) => (
                  <div key={section} className="mb-5 last:mb-0">
                    <div className="text-[11px] text-amber-500 uppercase tracking-widest font-bold mb-3">{section}</div>
                    <div className="space-y-2">
                      {items.map((item) => (
                        <div key={item} className="flex gap-2.5 items-start">
                          <div className="text-green-500 text-[10px] mt-1 relative top-[-1px]">◆</div>
                          <div className="text-xs text-slate-300 leading-snug">{item}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>

        {/* Footer */}
        <footer className="text-center text-[11px] text-slate-500 pt-8 pb-4 border-t border-white/5 font-medium">
          Built for prop firm challenges · XAUUSD · AUDUSD · AUDJPY
        </footer>
        
      </div>
    </div>
  );
}

