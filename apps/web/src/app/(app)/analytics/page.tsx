"use client";
/**
 * Analytics — VM-09 (MG-I18N-COVERAGE). Localised labels from the shared catalogs,
 * only fields `/analytics/summary` returns, decimal strings formatted for display
 * (never printed raw), no endpoint text or raw JSON shown to the user.
 */
import React, { useEffect, useState } from "react";
import { getAnalyticsSummary, getBySymbol } from "../../../lib/api/resources";
import type { AnalyticsSummary, AnalyticsSymbolRow } from "../../../lib/api/resources";
import { createTranslator } from "../../../i18n/catalog";
import { fmtDecimal, fmtMoney, fmtPercent } from "../../../i18n/format";
import type { Locale } from "../../../contracts/locale";

function useLocale(): Locale {
  return typeof window !== "undefined" && window.location.pathname.startsWith("/en") ? "en" : "fa";
}

export default function AnalyticsPage() {
  const locale = useLocale();
  const t = createTranslator(locale, ["common", "errors", "performance"]);
  const [summary, setSummary] = useState<AnalyticsSummary | null>(null);
  const [rows, setRows] = useState<AnalyticsSymbolRow[]>([]);
  const [err, setErr] = useState("");
  const [capAbsent, setCapAbsent] = useState(false);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    (async () => {
      try {
        setSummary(await getAnalyticsSummary());
        try { setRows((await getBySymbol()).symbols); } catch { /* optional table; KPIs still render */ }
      } catch (e: any) {
        if (e?.code === "SERVICE_UNAVAILABLE") setCapAbsent(true);
        else setErr(e?.message ?? t("errors.api", null, "Error"));
      } finally {
        setLoading(false);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const title = t("common.performance.a68933d2", null, "Performance");
  if (loading) return <div className="empty"><h3>{t("common.loading", null, "Loading")}</h3></div>;
  if (capAbsent) return (
    <div>
      <div className="page-head"><div><h1 className="page-title">{title}</h1></div></div>
      <div className="card"><div className="empty">
        <p>{t("errors.api", null, "The analytics capability is not configured on this deployment.")}</p>
      </div></div>
    </div>
  );
  if (err) return <div className="card text-error">{err}</div>;
  return (
    <div>
      <div className="page-head"><div><h1 className="page-title">{title}</h1></div></div>
      <div className="kpi-grid">
        <div className="kpi"><div className="kpi-label">{t("surface.totalTrades")}</div><div className="kpi-value v-latn-num">{summary ? String(summary.tradeCount) : "—"}</div></div>
        <div className="kpi"><div className="kpi-label">{t("pages.performance.total.win.rate.9294474a", null, "Total Win Rate")}</div><div className="kpi-value v-latn-num">{summary ? fmtPercent(locale, summary.winRate) : "—"}</div></div>
        <div className="kpi"><div className="kpi-label">{t("common.profit.factor.4f05d40f", null, "Profit Factor")}</div><div className="kpi-value v-latn-num">{summary ? (summary.profitFactor === null ? t("surface.infinite") : fmtDecimal(locale, summary.profitFactor, 2)) : "—"}</div></div>
        <div className="kpi"><div className="kpi-label">{t("surface.totalPnl")}</div><div className="kpi-value v-latn-num">{summary ? fmtMoney(locale, summary.totalPnl) : "—"}</div></div>
      </div>
      {rows.length > 0 && (
        <div className="card">
          <h2 className="card-title">{t("surface.bySymbol")}</h2>
          <table className="table">
            <thead><tr>
              <th>{t("common.symbol.159cbe33", null, "Symbol")}</th>
              <th>{t("surface.totalTrades")}</th>
              <th>{t("pages.performance.total.win.rate.9294474a", null, "Total Win Rate")}</th>
              <th>{t("surface.totalPnl")}</th>
            </tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.symbol}>
                  <td className="v-latn-num">{r.symbol}</td>
                  <td className="v-latn-num">{String(r.tradeCount)}</td>
                  <td className="v-latn-num">{fmtPercent(locale, r.winRate)}</td>
                  <td className="v-latn-num">{fmtMoney(locale, r.totalPnl)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
