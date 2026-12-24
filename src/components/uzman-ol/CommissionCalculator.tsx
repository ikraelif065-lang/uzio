"use client";

import { useState } from "react";
import { COMMISSION_RATE } from "@/lib/constants";
import { formatPrice } from "@/lib/utils";

export function CommissionCalculator() {
  const [amount, setAmount] = useState(1000);
  const commission = Math.round(amount * COMMISSION_RATE);
  const net = amount - commission;

  return (
    <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-card sm:p-7">
      <h3 className="text-base font-semibold text-brand-950">
        Kazancını hesapla
      </h3>
      <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
        Hizmet bedelini seç, %10 komisyon sonrası sana kalan tutarı gör.
      </p>

      <div className="mt-6">
        <div className="flex items-center justify-between gap-3">
          <label
            htmlFor="commission-amount"
            className="text-sm font-medium text-brand-950"
          >
            Hizmet bedeli
          </label>
          <span className="rounded-xl bg-brand-50 px-3 py-1.5 text-sm font-semibold text-brand-900">
            {formatPrice(amount)}
          </span>
        </div>
        <input
          id="commission-amount"
          type="range"
          min={500}
          max={5000}
          step={100}
          value={amount}
          onChange={(event) => setAmount(Number(event.target.value))}
          className="mt-4 h-2 w-full cursor-pointer accent-brand-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-4"
          aria-valuetext={`${formatPrice(amount)} hizmet bedeli`}
        />
        <div className="mt-2 flex justify-between text-xs text-slate-400">
          <span>500 ₺</span>
          <span>5.000 ₺</span>
        </div>
      </div>

      <dl className="mt-6 space-y-3 border-t border-slate-100 pt-5 text-sm">
        <div className="flex items-center justify-between gap-4">
          <dt className="text-slate-600">Hizmet bedeli</dt>
          <dd className="font-medium text-brand-950">{formatPrice(amount)}</dd>
        </div>
        <div className="flex items-center justify-between gap-4">
          <dt className="text-slate-600">UZIO komisyonu (%10)</dt>
          <dd className="font-medium text-slate-500">
            −{formatPrice(commission)}
          </dd>
        </div>
        <div className="flex items-center justify-between gap-4 rounded-2xl bg-accent-50 px-4 py-3">
          <dt className="font-medium text-accent-800">Sana kalan</dt>
          <dd className="text-xl font-semibold tracking-tight text-accent-800">
            {formatPrice(net)}
          </dd>
        </div>
      </dl>

      <p className="mt-4 text-xs leading-relaxed text-slate-400">
        Örnek hesaplamadır. Komisyon oranı %10&apos;dur; tutarlar KDV gibi
        vergiler dikkate alınmadan gösterilmiştir.
      </p>
    </div>
  );
}
