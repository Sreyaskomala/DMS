'use client';

import { useMemo, useState } from 'react';
import { Minus, Plus, Search, Utensils, RotateCcw, Info } from 'lucide-react';
import { INDIAN_FOOD_DATABASE, type IndianFoodItem } from '@/lib/vision2030-data';

const FOOD_CATEGORIES = [
  'All',
  'Telangana & AP',
  'Breakfast',
  'Daily Mains',
  'Sides & Curries',
  'Snacks & Sweets',
] as const;

export function NutritionPlateView() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<(typeof FOOD_CATEGORIES)[number]>('All');
  const [plate, setPlate] = useState<Record<string, number>>({
    'pesarattu-1': 1,
    'curd-unsweetened': 1,
  });
  const [portionUncertaintyFactor, setPortionUncertaintyFactor] = useState<number>(1);

  const filteredFoods = useMemo(() => {
    const q = search.trim().toLowerCase();
    return INDIAN_FOOD_DATABASE.filter((f) => {
      if (category !== 'All' && f.category !== category) return false;
      if (!q) return true;
      return f.name.toLowerCase().includes(q) || f.prepTip.toLowerCase().includes(q);
    });
  }, [search, category]);

  const plateItems = useMemo(() => {
    return Object.entries(plate)
      .filter(([, count]) => count > 0)
      .map(([id, count]) => ({
        food: INDIAN_FOOD_DATABASE.find((f) => f.id === id),
        count,
      }))
      .filter((row): row is { food: IndianFoodItem; count: number } => Boolean(row.food));
  }, [plate]);

  const totals = useMemo(() => {
    return plateItems.reduce(
      (acc, { food, count }) => {
        const mult = count * portionUncertaintyFactor;
        acc.carbs += food.carbsG * mult;
        acc.calories += food.calories * mult;
        acc.protein += food.proteinG * mult;
        acc.fat += food.fatG * mult;
        acc.fibre += food.fibreG * mult;
        acc.cost += food.approxCostInr * mult;
        acc.grams += food.servingGrams * mult;
        return acc;
      },
      { carbs: 0, calories: 0, protein: 0, fat: 0, fibre: 0, cost: 0, grams: 0 },
    );
  }, [plateItems, portionUncertaintyFactor]);

  const updateCount = (id: string, delta: number) => {
    setPlate((prev) => {
      const next = Math.max(0, (prev[id] ?? 0) + delta);
      if (next === 0) {
        const copy = { ...prev };
        delete copy[id];
        return copy;
      }
      return { ...prev, [id]: next };
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left: Searchable Food Catalog */}
      <div className="lg:col-span-7 space-y-5">
        <div className="bg-white border border-sky-100 rounded-3xl p-5 space-y-4">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />
            <label htmlFor="food-search" className="sr-only">
              Search Indian dishes
            </label>
            <input
              id="food-search"
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search idli, pesarattu, hyderabad biryani, chapati, ragi..."
              className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-sky-200 bg-sky-50/40 text-xs sm:text-sm text-slate-900"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {FOOD_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3 py-1.5 rounded-full text-xs font-bold cursor-pointer ${
                  category === cat
                    ? 'bg-sky-700 text-white'
                    : 'bg-sky-50 text-slate-700 border border-sky-200 hover:border-sky-400'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          {filteredFoods.map((food) => {
            const count = plate[food.id] ?? 0;
            return (
              <div
                key={food.id}
                className="bg-white border border-sky-100 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-bold text-slate-900 text-sm sm:text-base">{food.name}</h3>
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-sky-50 text-sky-800 border border-sky-200">
                      {food.category}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600">
                    Serving: <strong>{food.householdMeasure}</strong> ({food.servingGrams}g) · Approx
                    ₹{food.approxCostInr}
                  </p>
                  <div className="flex flex-wrap gap-2 text-[11px] font-mono">
                    <span className="bg-amber-50 border border-amber-200 text-amber-900 px-2 py-0.5 rounded">
                      Carbs: {food.carbsG}g
                    </span>
                    <span className="bg-slate-50 border border-slate-200 text-slate-700 px-2 py-0.5 rounded">
                      {food.calories} kcal
                    </span>
                    <span className="bg-emerald-50 border border-emerald-200 text-emerald-900 px-2 py-0.5 rounded">
                      Protein: {food.proteinG}g
                    </span>
                    <span className="bg-sky-50 border border-sky-200 text-sky-900 px-2 py-0.5 rounded">
                      Fibre: {food.fibreG}g · Fat: {food.fatG}g
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 pt-0.5">{food.prepTip}</p>
                </div>

                <div className="shrink-0 flex items-center gap-2">
                  {count > 0 ? (
                    <div className="inline-flex items-center gap-2 bg-sky-50 border border-sky-200 rounded-full px-2 py-1">
                      <button
                        type="button"
                        onClick={() => updateCount(food.id, -1)}
                        aria-label={`Remove ${food.name}`}
                        className="w-7 h-7 rounded-full bg-white text-slate-800 flex items-center justify-center hover:bg-sky-100 cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="text-xs font-mono font-bold text-slate-900 min-w-[2ch] text-center">
                        {count}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateCount(food.id, 1)}
                        aria-label={`Add one more ${food.name}`}
                        className="w-7 h-7 rounded-full bg-sky-700 text-white flex items-center justify-center hover:bg-sky-800 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => updateCount(food.id, 1)}
                      className="bg-sky-700 hover:bg-sky-800 text-white text-xs font-bold px-4 py-2 rounded-full cursor-pointer"
                    >
                      + Add to Plate
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Right: Sticky Build My Plate Summary */}
      <aside className="lg:col-span-5 lg:sticky lg:top-24 bg-[#081B33] text-white rounded-3xl p-6 space-y-5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Utensils className="w-5 h-5 text-amber-300" />
            <h2 className="font-display text-xl font-extrabold">Build My Plate</h2>
          </div>
          {plateItems.length > 0 && (
            <button
              type="button"
              onClick={() => setPlate({})}
              className="text-xs text-sky-300 hover:text-amber-300 inline-flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Clear
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="bg-white/10 rounded-2xl p-3.5">
            <p className="text-[11px] uppercase text-sky-300 font-bold">Total Carbs</p>
            <p className="font-display text-3xl font-extrabold text-amber-300 mt-1">
              {totals.carbs.toFixed(1)}g
            </p>
          </div>
          <div className="bg-white/10 rounded-2xl p-3.5">
            <p className="text-[11px] uppercase text-sky-300 font-bold">Total Calories</p>
            <p className="font-display text-3xl font-extrabold text-white mt-1">
              {Math.round(totals.calories)} kcal
            </p>
          </div>
          <div className="bg-white/5 rounded-xl p-3 text-xs">
            <span className="text-slate-300">Protein:</span>{' '}
            <strong className="font-mono text-emerald-300">{totals.protein.toFixed(1)}g</strong>
          </div>
          <div className="bg-white/5 rounded-xl p-3 text-xs">
            <span className="text-slate-300">Fibre / Fat:</span>{' '}
            <strong className="font-mono">
              {totals.fibre.toFixed(1)}g / {totals.fat.toFixed(1)}g
            </strong>
          </div>
        </div>

        <div>
          <label htmlFor="portion-factor" className="block text-xs font-bold text-sky-200 mb-1">
            Home / Restaurant Portion Uncertainty Adjustment ({Math.round(portionUncertaintyFactor * 100)}%)
          </label>
          <input
            id="portion-factor"
            type="range"
            min="0.7"
            max="1.5"
            step="0.1"
            value={portionUncertaintyFactor}
            onChange={(e) => setPortionUncertaintyFactor(Number(e.target.value))}
            className="w-full accent-amber-400"
          />
          <p className="text-[11px] text-slate-300 mt-1">
            Approximate meal weight: {Math.round(totals.grams)}g · Est. cost: ₹{Math.round(totals.cost)}
          </p>
        </div>

        <div className="border-t border-sky-900/70 pt-4 space-y-2 max-h-60 overflow-y-auto">
          {plateItems.length === 0 ? (
            <p className="text-xs text-slate-300">
              Add Indian foods from the list to compute carbohydrates, fibre balance, and meal totals.
            </p>
          ) : (
            plateItems.map(({ food, count }) => (
              <div key={food.id} className="flex items-center justify-between text-xs gap-2">
                <span className="text-sky-100 truncate">
                  {count}x {food.name}
                </span>
                <span className="font-mono text-amber-300 shrink-0">
                  {(food.carbsG * count * portionUncertaintyFactor).toFixed(0)}g C
                </span>
              </div>
            ))
          )}
        </div>

        <div className="bg-sky-950/80 border border-sky-800 rounded-2xl p-3.5 text-[11px] text-sky-100 flex items-start gap-2">
          <Info className="w-4 h-4 text-sky-300 shrink-0 mt-0.5" />
          <span>
            Nutritional values reflect standard Indian cooking recipes and may vary with oil/ghee
            and grain variety. Never compute insulin changes autonomously without your doctor’s
            prescribed ratio.
          </span>
        </div>
      </aside>
    </div>
  );
}
