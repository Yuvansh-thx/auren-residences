"use client";

import React, { useMemo, useState } from "react";
import { Calculator, CheckCircle2, Send } from "lucide-react";
import type { PropertyRecord } from "@/lib/seed-data";

interface FinancialSuiteProps {
  atmosphere: "sunset" | "midnight";
  properties: PropertyRecord[];
  defaultUser?: { name: string; email: string } | null;
}

const CURRENCIES = {
  USD: { symbol: "$", rate: 1, label: "USD $" },
  EUR: { symbol: "€", rate: 0.92, label: "EUR €" },
  GBP: { symbol: "£", rate: 0.79, label: "GBP £" },
  CHF: { symbol: "CHF ", rate: 0.88, label: "CHF" },
  AED: { symbol: "AED ", rate: 3.67, label: "AED" },
};

type CurrencyKey = keyof typeof CURRENCIES;

export default function FinancialSuite({
  atmosphere,
  properties,
  defaultUser,
}: FinancialSuiteProps) {
  const isNight = atmosphere === "midnight";
  const [selectedVillaId, setSelectedVillaId] = useState<number>(
    properties.find((p) => p.slug === "villa-07-horizon")?.id ||
      properties[0]?.id ||
      1,
  );
  const [currency, setCurrency] = useState<CurrencyKey>("USD");
  const [downPaymentPct, setDownPaymentPct] = useState(35);
  const [interestRatePct, setInterestRatePct] = useState(4.4);
  const [termYears, setTermYears] = useState(20);
  const [includeCharterOffset, setIncludeCharterOffset] = useState(true);

  const [advisorEmail, setAdvisorEmail] = useState(defaultUser?.email || "");
  const [advisorName, setAdvisorName] = useState(defaultUser?.name || "");
  const [sending, setSending] = useState(false);
  const [sentCode, setSentCode] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const villa =
    properties.find((p) => p.id === selectedVillaId) || properties[0];
  const curr = CURRENCIES[currency];

  const math = useMemo(() => {
    if (!villa) {
      return {
        convertedPrice: 0,
        downPayment: 0,
        loanAmount: 0,
        monthlyMortgage: 0,
        monthlyHoa: 0,
        monthlyCharterOffset: 0,
        netMonthlyOutlay: 0,
        principalRatio: 0.65,
      };
    }

    const convertedPrice = villa.price * curr.rate;
    const downPayment = convertedPrice * (downPaymentPct / 100);
    const loanAmount = convertedPrice - downPayment;
    const monthlyRate = interestRatePct / 100 / 12;
    const n = termYears * 12;

    const monthlyMortgage =
      monthlyRate === 0
        ? loanAmount / n
        : (loanAmount * (monthlyRate * Math.pow(1 + monthlyRate, n))) /
          (Math.pow(1 + monthlyRate, n) - 1);

    const monthlyHoa = (villa.hoaAnnual * curr.rate) / 12;
    const annualCharterYield =
      convertedPrice * (villa.estimatedRentalYieldPct / 100);
    const monthlyCharterOffset = includeCharterOffset
      ? (annualCharterYield * 0.45) / 12
      : 0;
    const netMonthlyOutlay = Math.max(
      0,
      monthlyMortgage + monthlyHoa - monthlyCharterOffset,
    );

    const totalCost = monthlyMortgage * n + downPayment;
    const principalRatio = totalCost > 0 ? convertedPrice / totalCost : 0.7;

    return {
      convertedPrice,
      downPayment,
      loanAmount,
      monthlyMortgage,
      monthlyHoa,
      monthlyCharterOffset,
      netMonthlyOutlay,
      principalRatio,
    };
  }, [
    villa,
    curr.rate,
    downPaymentPct,
    interestRatePct,
    termYears,
    includeCharterOffset,
  ]);

  const formatMoney = (val: number) =>
    `${curr.symbol}${Math.round(val).toLocaleString()}`;

  const handleAttachInquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!villa) return;
    setErrorMsg(null);
    setSending(true);
    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          propertyId: villa.id,
          name: advisorName || "Private Client",
          email: advisorEmail,
          inquiryType: "Financing & Yield Dossier",
          budgetRange: formatMoney(math.convertedPrice),
          message: `Requesting bespoke private banking memorandum for ${villa.code} (${downPaymentPct}% down, ${termYears}Y at ${interestRatePct}%, ${currency}).`,
          attachedCalc: {
            currency,
            downPaymentPct,
            interestRatePct,
            termYears,
            includeCharterOffset,
            netMonthlyOutlay: Math.round(math.netMonthlyOutlay),
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Unable to send financial dossier request.");
      } else {
        setSentCode(data.inquiry?.referenceCode || "CONFIRMED");
      }
    } catch {
      setErrorMsg("Network error while submitting request.");
    } finally {
      setSending(false);
    }
  };

  // SVG Donut calculations
  const radius = 78;
  const circumference = 2 * Math.PI * radius;
  const principalStroke = circumference * Math.min(0.95, Math.max(0.2, math.principalRatio));

  return (
    <section
      id="calculator"
      className={`py-20 sm:py-24 border-t transition-colors duration-700 ${
        isNight
          ? "bg-[#12161D] border-white/10 text-[#F2EDE4]"
          : "bg-[#EAE5DB] border-[#1F1D1A]/10 text-[#1F1D1A]"
      }`}
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div>
            <p className="font-tech text-[10.5px] tracking-[0.26em] uppercase text-[#B89362]">
              04 · Acquisition & Yield Suite
            </p>
            <h2 className="font-editorial text-3xl sm:text-5xl font-light tracking-[0.06em] uppercase mt-2">
              Private Capital & Return Modeler
            </h2>
          </div>

          {/* Currency Switcher */}
          <div className="flex flex-wrap gap-1.5">
            {(Object.keys(CURRENCIES) as CurrencyKey[]).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setCurrency(key)}
                className={`px-3 py-1.5 text-[10.5px] font-tech tracking-[0.14em] border transition-colors cursor-pointer ${
                  currency === key
                    ? "bg-[#B89362] text-white border-[#B89362]"
                    : "border-current/20 hover:border-[#B89362]"
                }`}
              >
                {CURRENCIES[key].label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Controls Column */}
          <div
            className={`lg:col-span-7 rounded-sm border p-6 space-y-6 ${
              isNight
                ? "bg-[#161B23] border-white/15"
                : "bg-white border-black/10 shadow-sm"
            }`}
          >
            <div>
              <label className="block font-tech text-[10px] tracking-[0.2em] uppercase text-[#B89362] mb-2">
                Select Target Residence
              </label>
              <select
                value={selectedVillaId}
                onChange={(e) => setSelectedVillaId(Number(e.target.value))}
                className={`w-full px-3.5 py-2.5 text-sm border border-current/20 focus:border-[#B89362] focus:outline-none ${
                  isNight ? "bg-[#0F1216]" : "bg-[#FAF8F4]"
                }`}
              >
                {properties.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.code} — {p.name.replace(`${p.code} — `, "")} ({p.priceFormatted})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <div className="flex justify-between font-tech text-xs mb-2">
                  <span className="uppercase opacity-70">Down Payment</span>
                  <span className="text-[#B89362] font-medium">
                    {downPaymentPct}% ({formatMoney(math.downPayment)})
                  </span>
                </div>
                <input
                  type="range"
                  min={20}
                  max={80}
                  step={5}
                  value={downPaymentPct}
                  onChange={(e) => setDownPaymentPct(Number(e.target.value))}
                  className="w-full accent-[#B89362] cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between font-tech text-xs mb-2">
                  <span className="uppercase opacity-70">Private Bank Rate</span>
                  <span className="text-[#B89362] font-medium">
                    {interestRatePct.toFixed(2)}% APR
                  </span>
                </div>
                <input
                  type="range"
                  min={2.0}
                  max={8.0}
                  step={0.1}
                  value={interestRatePct}
                  onChange={(e) => setInterestRatePct(Number(e.target.value))}
                  className="w-full accent-[#B89362] cursor-pointer"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-current/10 pt-4">
              <div>
                <span className="block font-tech text-[10px] uppercase opacity-65 mb-2">
                  Amortization Term
                </span>
                <div className="flex gap-2">
                  {[10, 15, 20, 30].map((yr) => (
                    <button
                      key={yr}
                      type="button"
                      onClick={() => setTermYears(yr)}
                      className={`px-3 py-1.5 font-tech text-xs border transition-colors cursor-pointer ${
                        termYears === yr
                          ? "bg-[#B89362] text-white border-[#B89362]"
                          : "border-current/20 hover:border-[#B89362]"
                      }`}
                    >
                      {yr} YRS
                    </button>
                  ))}
                </div>
              </div>

              <label className="flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeCharterOffset}
                  onChange={(e) => setIncludeCharterOffset(e.target.checked)}
                  className="h-4 w-4 accent-[#B89362]"
                />
                <span className="text-xs">
                  Apply {villa?.estimatedRentalYieldPct ?? 5.4}% Seasonal Charter Yield Offset (16 wks/yr)
                </span>
              </label>
            </div>

            {/* Attach Calculation to Inquiry Form */}
            <form
              onSubmit={handleAttachInquiry}
              className="border-t border-current/10 pt-5 space-y-3"
            >
              <p className="font-tech text-[10px] uppercase tracking-[0.18em] text-[#B89362]">
                Send This Valuation to Our Private Banking Desk
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <input
                  type="text"
                  required
                  value={advisorName}
                  onChange={(e) => setAdvisorName(e.target.value)}
                  placeholder="Full Name"
                  className="bg-transparent px-3 py-2 text-xs border border-current/20 focus:border-[#B89362] focus:outline-none"
                />
                <input
                  type="email"
                  required
                  value={advisorEmail}
                  onChange={(e) => setAdvisorEmail(e.target.value)}
                  placeholder="Email Address"
                  className="bg-transparent px-3 py-2 text-xs border border-current/20 focus:border-[#B89362] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={sending}
                  className="bg-[#B89362] hover:bg-[#A07C4E] disabled:opacity-60 text-white px-4 py-2 text-[10.5px] font-tech tracking-[0.16em] uppercase flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Send className="h-3.5 w-3.5" />
                  {sending ? "Sending..." : "Request Memo"}
                </button>
              </div>
              {errorMsg && <p className="text-xs text-red-500">{errorMsg}</p>}
              {sentCode && (
                <p className="flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="h-4 w-4" />
                  Scenario saved & routed to Advisory Desk (Ref: {sentCode}).
                </p>
              )}
            </form>
          </div>

          {/* Right Animated SVG Donut & Cashflow Breakdown */}
          <div
            className={`lg:col-span-5 flex flex-col justify-between rounded-sm border p-6 ${
              isNight
                ? "bg-[#161B23] border-white/15"
                : "bg-white border-black/10 shadow-sm"
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Calculator className="h-4 w-4 text-[#B89362]" />
                <span className="font-tech text-[10.5px] uppercase tracking-[0.2em]">
                  Estimated Monthly Holding
                </span>
              </div>
              <span className="font-tech text-xs text-[#B89362]">
                {villa?.code}
              </span>
            </div>

            <div className="my-6 flex items-center justify-center relative">
              <svg width="200" height="200" className="-rotate-90">
                <circle
                  cx="100"
                  cy="100"
                  r={radius}
                  fill="none"
                  stroke="currentColor"
                  strokeOpacity="0.1"
                  strokeWidth="12"
                />
                <circle
                  cx="100"
                  cy="100"
                  r={radius}
                  fill="none"
                  stroke="#B89362"
                  strokeWidth="12"
                  strokeDasharray={`${principalStroke} ${circumference}`}
                  strokeLinecap="round"
                  className="transition-all duration-700"
                />
              </svg>
              <div className="absolute text-center">
                <span className="block font-tech text-[9.5px] uppercase tracking-[0.18em] opacity-60">
                  Net Monthly
                </span>
                <span className="font-editorial text-3xl font-medium">
                  {formatMoney(math.netMonthlyOutlay)}
                </span>
                <span className="block font-tech text-[9.5px] text-[#B89362] mt-0.5">
                  Loan {formatMoney(math.loanAmount)}
                </span>
              </div>
            </div>

            <dl className="space-y-2.5 border-t border-current/10 pt-4 font-tech text-xs">
              <div className="flex justify-between">
                <dt className="opacity-65">Principal & Interest</dt>
                <dd>{formatMoney(math.monthlyMortgage)} / mo</dd>
              </div>
              <div className="flex justify-between">
                <dt className="opacity-65">Estate Maintenance & Security</dt>
                <dd>{formatMoney(math.monthlyHoa)} / mo</dd>
              </div>
              <div className="flex justify-between text-[#B89362]">
                <dt>Seasonal Charter Yield Offset</dt>
                <dd>- {formatMoney(math.monthlyCharterOffset)} / mo</dd>
              </div>
              <div className="flex justify-between border-t border-current/10 pt-2 font-semibold">
                <dt>Acquisition Price ({currency})</dt>
                <dd>{formatMoney(math.convertedPrice)}</dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
