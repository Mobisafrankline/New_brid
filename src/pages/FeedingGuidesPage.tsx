import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Calculator, CheckCircle2, Droplets, Wheat } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatKes } from '../lib/format';

type SpeciesScenario =
  | 'dairy-cows'
  | 'layers'
  | 'broilers'
  | 'pigs'
  | 'kienyeji'
  | 'dairy-goats';

const POULTRY_STAGES = [
  { stage: 'Week 1 – 8 (Chicks)', feed: 'Chick & Duckling Starter Mash (20% CP)', intake: '25–55 g/bird/day', targetWeight: '620 g by Week 8' },
  { stage: 'Week 9 – 18 (Growers)', feed: 'Pullet Growers Mash (16% CP)', intake: '60–95 g/bird/day', targetWeight: '1,450 g at Point of Lay' },
  { stage: 'Week 19+ (Laying Phase)', feed: 'High-Peak Layers Mash / Pellets (17% CP)', intake: '115–125 g/bird/day', targetWeight: '90%+ Peak Production' },
  { stage: 'Broilers Day 1 – 21', feed: 'Broiler Starter Crumbs (23% CP)', intake: '1.15 kg total/bird', targetWeight: '850–950 g live weight' },
  { stage: 'Broilers Day 22 – 38', feed: 'Broiler Finisher Pellets (20% CP)', intake: '2.65 kg total/bird', targetWeight: '2.2–2.4 kg live weight' },
];

export function FeedingGuidesPage() {
  const { products, replaceCart, showToast } = useStore();
  const navigate = useNavigate();

  const [scenario, setScenario] = useState<SpeciesScenario>('dairy-cows');
  const [count, setCount] = useState<number>(6);
  const [milkLitres, setMilkLitres] = useState<number>(20);
  const [prefer70Kg, setPrefer70Kg] = useState<boolean>(true);

  const calculation = useMemo(() => {
    const animals = Math.max(1, Math.min(20000, count || 1));
    let productId = 'dairy-high-yield';
    let dailyKg = 0;
    let roughageNote = '';
    let waterLitresPerDay = 0;
    let stageLabel = '';

    switch (scenario) {
      case 'dairy-cows': {
        const litres = Math.max(5, Math.min(50, milkLitres || 15));
        const concentratePerCow = litres > 5 ? Math.max(2, (litres - 5) / 2.5) : 1.5;
        dailyKg = animals * concentratePerCow;
        productId = litres >= 18 ? 'dairy-high-yield' : 'dairy-standard';
        roughageNote = `Pair with ~${Math.round(animals * 0.9)} bale(s) of Boma Rhodes / Lucerne hay or 25–30 kg fresh silage per cow daily.`;
        waterLitresPerDay = animals * (45 + litres * 3);
        stageLabel = `${animals} lactating cow(s) averaging ${litres} L/day`;
        break;
      }
      case 'layers': {
        dailyKg = animals * 0.12;
        productId = 'layers-mash';
        roughageNote = 'Provide shell grit / limestone booster and clean hanging drinkers at back height.';
        waterLitresPerDay = Math.round(animals * 0.25);
        stageLabel = `${animals} laying hens at 120 g/bird/day`;
        break;
      }
      case 'broilers': {
        // 38-day batch average across starter+finisher
        dailyKg = animals * 0.105;
        productId = 'broiler-finisher-pellets';
        roughageNote = 'Typical 5-week cycle uses ~1.15 kg Starter Crumbs + ~2.65 kg Finisher Pellets per bird.';
        waterLitresPerDay = Math.round(animals * 0.24);
        stageLabel = `${animals} broilers (monthly grow-out estimate)`;
        break;
      }
      case 'pigs': {
        dailyKg = animals * 2.1;
        productId = 'sow-weaner-meal';
        roughageNote = 'Add fresh clean greens/napier scraps sparingly; keep nipples flowing at 2L/min.';
        waterLitresPerDay = animals * 12;
        stageLabel = `${animals} grower/finisher pigs at 2.1 kg/day`;
        break;
      }
      case 'kienyeji': {
        dailyKg = animals * 0.09;
        productId = 'kienyeji-improved-mash';
        roughageNote = 'Complement with chopped sukuma wiki, lucerne, or free-range paddock forage.';
        waterLitresPerDay = Math.round(animals * 0.2);
        stageLabel = `${animals} improved Kienyeji birds at 90 g/bird/day`;
        break;
      }
      case 'dairy-goats': {
        dailyKg = animals * 0.65;
        productId = 'dairy-goat-meal';
        roughageNote = 'Feed elevated hay racks (Boma Rhodes + Lucerne/Calliandra) off the floor.';
        waterLitresPerDay = animals * 6;
        stageLabel = `${animals} milking dairy goats at 650 g/goat/day`;
        break;
      }
    }

    const monthlyKg = dailyKg * 30;
    const matchedProduct = products.find((p) => p.id === productId) || products[0];
    const desiredSize = prefer70Kg ? '70 kg' : '50 kg';
    const chosenPack =
      matchedProduct?.packOptions.find((o) => o.size === desiredSize) ||
      matchedProduct?.packOptions[0];

    const bagWeightKg = chosenPack?.size.includes('70')
      ? 70
      : chosenPack?.size.includes('25')
      ? 25
      : 50;

    const bagsPerMonth = Math.max(1, Math.ceil(monthlyKg / bagWeightKg));
    const rawSubtotal = (chosenPack?.priceKes || 2200) * bagsPerMonth;
    const discountRate = bagsPerMonth >= 50 ? 0.09 : bagsPerMonth >= 10 ? 0.05 : 0;
    const discountKes = Math.round(rawSubtotal * discountRate);
    const estimatedMonthlyKes = rawSubtotal - discountKes;

    return {
      dailyKg,
      monthlyKg,
      bagsPerMonth,
      bagWeightKg,
      matchedProduct,
      chosenPack,
      discountRate,
      discountKes,
      estimatedMonthlyKes,
      roughageNote,
      waterLitresPerDay,
      stageLabel,
    };
  }, [scenario, count, milkLitres, prefer70Kg, products]);

  function handleLoadIntoBooking() {
    if (!calculation.matchedProduct || !calculation.chosenPack) return;
    replaceCart([
      {
        productId: calculation.matchedProduct.id,
        productName: calculation.matchedProduct.name,
        packSize: calculation.chosenPack.size,
        quantity: calculation.bagsPerMonth,
        unitPriceKes: calculation.chosenPack.priceKes,
        isBulkEligible: calculation.matchedProduct.isBulkEligible,
      },
    ]);
    showToast(`Loaded ${calculation.bagsPerMonth} bags into booking wizard.`);
    navigate('/book');
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-14">
      {/* Header */}
      <div>
        <span className="text-xs font-bold uppercase tracking-widest text-[#B45309]">
          Ration Planning & Feeding Programs
        </span>
        <h1 className="font-serif-display text-3xl sm:text-4xl font-bold text-[#143627] mt-1">
          Kenyan Livestock Ration Calculator & Stage Guides
        </h1>
        <p className="text-[#57534E] mt-2 max-w-3xl">
          Estimate your farm’s exact daily feed intake, monthly bag requirement, and KES budget —
          then send your calculated bag count directly into our Pinewood booking system.
        </p>
      </div>

      {/* Interactive Calculator */}
      <section className="bg-white rounded-3xl border border-[#E5DEC9] shadow-sm overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-7 p-6 sm:p-8 space-y-6">
          <div className="flex items-center gap-2.5 text-[#143627]">
            <Calculator className="w-5 h-5 text-[#D97706]" />
            <h2 className="font-serif-display text-2xl font-bold">
              1. Configure Your Herd or Flock
            </h2>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#57534E] mb-2">
              Livestock Enterprise
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {[
                { id: 'dairy-cows', label: 'Dairy Cows' },
                { id: 'layers', label: 'Layers Flock' },
                { id: 'broilers', label: 'Broiler Batch' },
                { id: 'pigs', label: 'Pigs / Swine' },
                { id: 'kienyeji', label: 'Improved Kienyeji' },
                { id: 'dairy-goats', label: 'Dairy Goats' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    const next = opt.id as SpeciesScenario;
                    setScenario(next);
                    if (next === 'layers' || next === 'broilers' || next === 'kienyeji') {
                      setCount(300);
                    } else if (next === 'dairy-cows') {
                      setCount(6);
                    } else {
                      setCount(15);
                    }
                  }}
                  className={`px-3.5 py-2.5 rounded-xl text-sm font-semibold border text-left transition-colors ${
                    scenario === opt.id
                      ? 'bg-[#143627] text-white border-[#143627]'
                      : 'bg-[#FAF7F2] text-[#1C1917] border-[#E5DEC9] hover:border-[#143627]/40'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="animal-count"
                className="block text-xs font-bold uppercase tracking-wider text-[#57534E] mb-1.5"
              >
                {scenario === 'dairy-cows' || scenario === 'pigs' || scenario === 'dairy-goats'
                  ? 'Number of Animals'
                  : 'Number of Birds'}
              </label>
              <input
                id="animal-count"
                type="number"
                min={1}
                max={20000}
                value={count}
                onChange={(e) => setCount(Math.max(1, Number(e.target.value) || 1))}
                className="w-full px-4 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#E5DEC9] font-bold tabular-nums-mono focus:outline-none focus:border-[#143627]"
              />
            </div>

            {scenario === 'dairy-cows' ? (
              <div>
                <label
                  htmlFor="milk-yield"
                  className="block text-xs font-bold uppercase tracking-wider text-[#57534E] mb-1.5"
                >
                  Avg Milk Yield (Litres / Cow / Day)
                </label>
                <input
                  id="milk-yield"
                  type="number"
                  min={5}
                  max={50}
                  value={milkLitres}
                  onChange={(e) => setMilkLitres(Math.max(5, Number(e.target.value) || 5))}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#E5DEC9] font-bold tabular-nums-mono focus:outline-none focus:border-[#143627]"
                />
              </div>
            ) : (
              <div>
                <div className="block text-xs font-bold uppercase tracking-wider text-[#57534E] mb-1.5">
                  Preferred Bag Weight
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setPrefer70Kg(false)}
                    className={`py-2.5 rounded-xl text-sm font-bold border ${
                      !prefer70Kg
                        ? 'bg-[#143627] text-white border-[#143627]'
                        : 'bg-[#FAF7F2] border-[#E5DEC9]'
                    }`}
                  >
                    50 kg Bags
                  </button>
                  <button
                    type="button"
                    onClick={() => setPrefer70Kg(true)}
                    className={`py-2.5 rounded-xl text-sm font-bold border ${
                      prefer70Kg
                        ? 'bg-[#143627] text-white border-[#143627]'
                        : 'bg-[#FAF7F2] border-[#E5DEC9]'
                    }`}
                  >
                    70 kg Bags
                  </button>
                </div>
              </div>
            )}
          </div>

          {scenario === 'dairy-cows' && (
            <div className="flex items-center gap-3">
              <span className="text-xs font-bold uppercase tracking-wider text-[#57534E]">
                Bag Preference:
              </span>
              <button
                type="button"
                onClick={() => setPrefer70Kg(false)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold border ${
                  !prefer70Kg ? 'bg-[#143627] text-white border-[#143627]' : 'bg-[#FAF7F2] border-[#E5DEC9]'
                }`}
              >
                50 kg
              </button>
              <button
                type="button"
                onClick={() => setPrefer70Kg(true)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold border ${
                  prefer70Kg ? 'bg-[#143627] text-white border-[#143627]' : 'bg-[#FAF7F2] border-[#E5DEC9]'
                }`}
              >
                70 kg
              </button>
            </div>
          )}

          <div className="bg-[#F3F8F5] rounded-2xl p-4 border border-[#CBE0D4] space-y-2 text-sm">
            <div className="flex items-start gap-2.5">
              <Wheat className="w-4 h-4 text-[#143627] shrink-0 mt-0.5" />
              <span>
                <strong>Forage & Management:</strong> {calculation.roughageNote}
              </span>
            </div>
            <div className="flex items-start gap-2.5">
              <Droplets className="w-4 h-4 text-[#143627] shrink-0 mt-0.5" />
              <span>
                <strong>Daily Water Requirement:</strong> ~
                {calculation.waterLitresPerDay.toLocaleString('en-KE')} Litres/day clean water.
              </span>
            </div>
          </div>
        </div>

        {/* Live Output Panel */}
        <div className="lg:col-span-5 bg-[#0C2319] text-white p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <div className="text-xs font-bold uppercase tracking-widest text-[#EAB308] mb-1">
              Recommended Monthly Ration
            </div>
            <div className="text-sm text-[#C7DAD0] mb-6">{calculation.stageLabel}</div>

            {calculation.matchedProduct && (
              <div className="bg-white/10 border border-white/15 rounded-2xl p-4 mb-6">
                <div className="text-xs text-[#FDE68A] font-semibold">Recommended Feed</div>
                <div className="font-bold text-lg text-white mt-0.5">
                  {calculation.matchedProduct.name}
                </div>
                <div className="text-xs text-[#C7DAD0] mt-1">
                  {calculation.matchedProduct.proteinPct} • Pack:{' '}
                  {calculation.chosenPack?.size || '50 kg'} @{' '}
                  {formatKes(calculation.chosenPack?.priceKes || 0)}
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3 mb-6">
              <div className="bg-white/5 border border-white/10 rounded-xl p-3.5">
                <div className="text-xs text-[#C7DAD0]">Daily Feed</div>
                <div className="tabular-nums-mono text-2xl font-bold text-white mt-1">
                  {calculation.dailyKg.toFixed(1)} kg
                </div>
              </div>
              <div className="bg-white/5 border border-white/10 rounded-xl p-3.5">
                <div className="text-xs text-[#C7DAD0]">30-Day Requirement</div>
                <div className="tabular-nums-mono text-2xl font-bold text-[#FDE68A] mt-1">
                  {calculation.bagsPerMonth} bags
                </div>
                <div className="text-[11px] text-[#9BB7A9]">
                  (~{Math.round(calculation.monthlyKg)} kg total)
                </div>
              </div>
            </div>

            <div className="border-t border-white/15 pt-4 mb-6">
              <div className="flex items-center justify-between text-sm text-[#C7DAD0]">
                <span>Estimated Monthly Budget</span>
                <span className="tabular-nums-mono text-2xl font-bold text-white">
                  {formatKes(calculation.estimatedMonthlyKes)}
                </span>
              </div>
              {calculation.discountRate > 0 && (
                <div className="flex items-center gap-1.5 text-xs text-[#FDE68A] mt-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Includes {Math.round(calculation.discountRate * 100)}% wholesale discount (saves{' '}
                  {formatKes(calculation.discountKes)})!
                </div>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={handleLoadIntoBooking}
            className="w-full py-3.5 px-5 rounded-xl bg-[#D97706] hover:bg-[#B45309] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg transition-colors"
          >
            Book These {calculation.bagsPerMonth} Bags Now
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* Poultry & Dairy Stage Table */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-5">
          <div className="rounded-3xl overflow-hidden border border-[#E5DEC9] shadow-sm">
            <img
              src="/images/poultry-kenya.jpg"
              alt="Kenyan layers poultry house feeding balanced layers mash"
              className="w-full h-80 object-cover"
            />
          </div>
        </div>

        <div className="lg:col-span-7 bg-white rounded-3xl border border-[#E5DEC9] p-5 sm:p-8">
          <span className="text-xs font-bold uppercase tracking-widest text-[#B45309]">
            Standard Transition Schedule
          </span>
          <h2 className="font-serif-display text-2xl sm:text-3xl font-bold text-[#143627] mt-1 mb-5">
            Poultry Phase Feeding Roadmap
          </h2>

          {/* Mobile Card View */}
          <div className="sm:hidden space-y-3">
            {POULTRY_STAGES.map((row) => (
              <div
                key={`${row.stage}-m`}
                className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#E5DEC9] space-y-1.5"
              >
                <div className="font-bold text-sm text-[#143627]">{row.stage}</div>
                <div className="text-sm text-[#1C1917] font-medium">{row.feed}</div>
                <div className="flex flex-wrap justify-between gap-2 text-xs pt-1">
                  <span className="tabular-nums-mono text-[#57534E]">{row.intake}</span>
                  <span className="font-semibold text-[#245741]">{row.targetWeight}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="hidden sm:block overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#E5DEC9] text-xs uppercase text-[#57534E]">
                  <th className="py-2.5 pr-3">Growth Stage</th>
                  <th className="py-2.5 pr-3">Recommended Feed</th>
                  <th className="py-2.5 pr-3">Intake</th>
                  <th className="py-2.5">Target</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0EAE0]">
                {POULTRY_STAGES.map((row) => (
                  <tr key={row.stage}>
                    <td className="py-3 pr-3 font-bold text-[#143627]">{row.stage}</td>
                    <td className="py-3 pr-3 text-[#1C1917]">{row.feed}</td>
                    <td className="py-3 pr-3 tabular-nums-mono text-xs text-[#57534E]">
                      {row.intake}
                    </td>
                    <td className="py-3 text-xs font-semibold text-[#245741]">
                      {row.targetWeight}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}
