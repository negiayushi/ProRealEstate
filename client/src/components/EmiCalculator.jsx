import { useMemo, useState } from 'react';
import { calcEmi, formatMoney } from '../format';

// For homes on sale: a loan EMI calculator. For rentals: yearly cost and the income a common
// "rent is about 30% of income" rule of thumb suggests. Inputs are the visitor's own assumptions.
export default function EmiCalculator({ price, listingType }) {
  const [down, setDown] = useState(20);
  const [rate, setRate] = useState(8.5);
  const [years, setYears] = useState(20);

  const loan = price * (1 - down / 100);
  const result = useMemo(() => calcEmi(loan, rate, years), [loan, rate, years]);

  if (listingType === 'rent') {
    return (
      <section className="calc" aria-label="Rent estimate">
        <h2>Rent estimate</h2>
        <div className="calc-stats">
          <div>
            <span className="muted">Per year</span>
            <strong>{formatMoney(price * 12)}</strong>
          </div>
          <div>
            <span className="muted">Income to rent comfortably*</span>
            <strong>{formatMoney(price / 0.3)} / month</strong>
          </div>
        </div>
        <p className="muted small">*Rule of thumb: keep rent around 30% of monthly income. Deposit and maintenance vary, so ask the landlord.</p>
      </section>
    );
  }

  return (
    <section className="calc" aria-label="EMI calculator">
      <h2>EMI calculator</h2>
      <div className="calc-grid">
        <label>
          <span>
            Down payment: <b>{down}%</b> ({formatMoney((price * down) / 100)})
          </span>
          <input type="range" min="0" max="90" step="5" value={down} onChange={(e) => setDown(Number(e.target.value))} />
        </label>
        <label>
          <span>
            Interest rate: <b>{rate}%</b> a year
          </span>
          <input type="range" min="5" max="14" step="0.1" value={rate} onChange={(e) => setRate(Number(e.target.value))} />
        </label>
        <label>
          <span>
            Loan tenure: <b>{years} years</b>
          </span>
          <input type="range" min="3" max="30" step="1" value={years} onChange={(e) => setYears(Number(e.target.value))} />
        </label>
      </div>
      <div className="calc-stats">
        <div className="big-stat">
          <span className="muted">Monthly EMI</span>
          <strong>{formatMoney(result.emi)}</strong>
        </div>
        <div>
          <span className="muted">Loan amount</span>
          <strong>{formatMoney(loan)}</strong>
        </div>
        <div>
          <span className="muted">Total interest</span>
          <strong>{formatMoney(result.interest)}</strong>
        </div>
      </div>
      <p className="muted small">An estimate from the standard EMI formula, not a loan offer. Your bank's rate and fees will differ.</p>
    </section>
  );
}
