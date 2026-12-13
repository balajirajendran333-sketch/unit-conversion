import { useState, useCallback } from "react";
import "./App.css";


const CATEGORIES = [
  { id: "length",      label: "Length",      icon: "📏" },
  { id: "weight",      label: "Weight",      icon: "⚖️" },
  { id: "temperature", label: "Temperature", icon: "🌡️" },
  { id: "speed",       label: "Speed",       icon: "🚀" },
  { id: "area",        label: "Area",        icon: "⬛" },
  { id: "volume",      label: "Volume",      icon: "🧪" },
  { id: "time",        label: "Time",        icon: "⏱️" },
  { id: "data",        label: "Data",        icon: "💾" },
];

const UNITS = {
  length: [
    { id: "m",   label: "Metre",      symbol: "m"   },
    { id: "km",  label: "Kilometre",  symbol: "km"  },
    { id: "cm",  label: "Centimetre", symbol: "cm"  },
    { id: "mm",  label: "Millimetre", symbol: "mm"  },
    { id: "mi",  label: "Mile",       symbol: "mi"  },
    { id: "yd",  label: "Yard",       symbol: "yd"  },
    { id: "ft",  label: "Foot",       symbol: "ft"  },
    { id: "in",  label: "Inch",       symbol: "in"  },
    { id: "nmi", label: "Nautical Mile", symbol: "nmi" },
  ],
  weight: [
    { id: "kg",  label: "Kilogram",   symbol: "kg"  },
    { id: "g",   label: "Gram",       symbol: "g"   },
    { id: "mg",  label: "Milligram",  symbol: "mg"  },
    { id: "lb",  label: "Pound",      symbol: "lb"  },
    { id: "oz",  label: "Ounce",      symbol: "oz"  },
    { id: "t",   label: "Metric Ton", symbol: "t"   },
    { id: "st",  label: "Stone",      symbol: "st"  },
  ],
  temperature: [
    { id: "c",   label: "Celsius",    symbol: "°C"  },
    { id: "f",   label: "Fahrenheit", symbol: "°F"  },
    { id: "k",   label: "Kelvin",     symbol: "K"   },
  ],
  speed: [
    { id: "mps",  label: "Metres/sec",  symbol: "m/s"  },
    { id: "kmh",  label: "Km/hour",     symbol: "km/h" },
    { id: "mph",  label: "Miles/hour",  symbol: "mph"  },
    { id: "knot", label: "Knot",        symbol: "kn"   },
    { id: "fps",  label: "Feet/sec",    symbol: "ft/s" },
  ],
  area: [
    { id: "m2",   label: "Sq. Metre",   symbol: "m²"   },
    { id: "km2",  label: "Sq. Kilometre", symbol: "km²" },
    { id: "cm2",  label: "Sq. Centimetre", symbol: "cm²" },
    { id: "ha",   label: "Hectare",     symbol: "ha"   },
    { id: "ac",   label: "Acre",        symbol: "ac"   },
    { id: "ft2",  label: "Sq. Foot",    symbol: "ft²"  },
    { id: "in2",  label: "Sq. Inch",    symbol: "in²"  },
    { id: "mi2",  label: "Sq. Mile",    symbol: "mi²"  },
  ],
  volume: [
    { id: "l",    label: "Litre",       symbol: "L"    },
    { id: "ml",   label: "Millilitre",  symbol: "mL"   },
    { id: "m3",   label: "Cubic Metre", symbol: "m³"   },
    { id: "cm3",  label: "Cubic Cm",    symbol: "cm³"  },
    { id: "gal",  label: "US Gallon",   symbol: "gal"  },
    { id: "qt",   label: "Quart",       symbol: "qt"   },
    { id: "pt",   label: "Pint",        symbol: "pt"   },
    { id: "cup",  label: "Cup",         symbol: "cup"  },
    { id: "floz", label: "Fl. Ounce",   symbol: "fl oz"},
  ],
  time: [
    { id: "s",    label: "Second",      symbol: "s"    },
    { id: "ms",   label: "Millisecond", symbol: "ms"   },
    { id: "min",  label: "Minute",      symbol: "min"  },
    { id: "hr",   label: "Hour",        symbol: "hr"   },
    { id: "day",  label: "Day",         symbol: "day"  },
    { id: "wk",   label: "Week",        symbol: "wk"   },
    { id: "mo",   label: "Month",       symbol: "mo"   },
    { id: "yr",   label: "Year",        symbol: "yr"   },
  ],
  data: [
    { id: "b",   label: "Bit",       symbol: "b"   },
    { id: "B",   label: "Byte",      symbol: "B"   },
    { id: "KB",  label: "Kilobyte",  symbol: "KB"  },
    { id: "MB",  label: "Megabyte",  symbol: "MB"  },
    { id: "GB",  label: "Gigabyte",  symbol: "GB"  },
    { id: "TB",  label: "Terabyte",  symbol: "TB"  },
    { id: "PB",  label: "Petabyte",  symbol: "PB"  },
  ],
};

// ─── Conversion Engine ───────────────────────────────────────────────────────
// Each category converts TO a base unit first, then FROM base to target
const TO_BASE = {
  // length → metres
  length: { m:1, km:1000, cm:0.01, mm:0.001, mi:1609.344, yd:0.9144, ft:0.3048, in:0.0254, nmi:1852 },
  // weight → grams
  weight: { kg:1000, g:1, mg:0.001, lb:453.592, oz:28.3495, t:1e6, st:6350.29 },
  // speed → m/s
  speed: { mps:1, kmh:1/3.6, mph:0.44704, knot:0.514444, fps:0.3048 },
  // area → m²
  area: { m2:1, km2:1e6, cm2:1e-4, ha:1e4, ac:4046.86, ft2:0.092903, in2:6.4516e-4, mi2:2.58999e6 },
  // volume → litres
  volume: { l:1, ml:0.001, m3:1000, cm3:0.001, gal:3.78541, qt:0.946353, pt:0.473176, cup:0.236588, floz:0.0295735 },
  // time → seconds
  time: { s:1, ms:0.001, min:60, hr:3600, day:86400, wk:604800, mo:2629800, yr:31557600 },
  // data → bits
  data: { b:1, B:8, KB:8192, MB:8388608, GB:8589934592, TB:8796093022208, PB:9007199254740992 },
};

function convert(value, fromId, toId, category) {
  if (value === "" || value === null || isNaN(value)) return "";
  const num = parseFloat(value);
  if (isNaN(num)) return "";

  if (category === "temperature") {
    let celsius;
    if (fromId === "c")      celsius = num;
    else if (fromId === "f") celsius = (num - 32) * 5 / 9;
    else                     celsius = num - 273.15;

    if (toId === "c")      return celsius;
    if (toId === "f")      return celsius * 9 / 5 + 32;
    return celsius + 273.15;
  }

  const map = TO_BASE[category];
  const base = num * map[fromId];
  return base / map[toId];
}

function formatResult(val) {
  if (val === "" || val === null) return "—";
  const n = parseFloat(val);
  if (isNaN(n)) return "—";
  if (Math.abs(n) >= 1e12 || (Math.abs(n) < 1e-6 && n !== 0)) {
    return n.toExponential(6);
  }
  // up to 10 significant digits, trim trailing zeros
  const str = parseFloat(n.toPrecision(10)).toString();
  return str;
}

// ─── Components ──────────────────────────────────────────────────────────────
function Sidebar({ active, onSelect, isMobileOpen, onMobileClose }) {
  return (
    <>
      {isMobileOpen && <div className="overlay" onClick={onMobileClose} />}
      <aside className={`sidebar ${isMobileOpen ? "open" : ""}`}>
        <div className="sidebar-header">
          <div className="brand">
            <span className="brand-icon">⚡</span>
            <span className="brand-name">UnitForge</span>
          </div>
          <p className="brand-sub">Precision Converter</p>
        </div>
        <nav className="sidebar-nav">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              className={`nav-item ${active === cat.id ? "active" : ""}`}
              onClick={() => { onSelect(cat.id); onMobileClose(); }}
            >
              <span className="nav-icon">{cat.icon}</span>
              <span className="nav-label">{cat.label}</span>
              {active === cat.id && <span className="nav-pip" />}
            </button>
          ))}
        </nav>
        <div className="sidebar-footer">
          <p>All conversions run<br />locally — no server</p>
        </div>
      </aside>
    </>
  );
}

function UnitSelect({ units, value, onChange, label }) {
  return (
    <div className="unit-select-wrap">
      <label className="unit-select-label">{label}</label>
      <select className="unit-select" value={value} onChange={(e) => onChange(e.target.value)}>
        {units.map((u) => (
          <option key={u.id} value={u.id}>
            {u.label} ({u.symbol})
          </option>
        ))}
      </select>
    </div>
  );
}

function ConversionCard({ category }) {
  const units = UNITS[category];
  const [fromUnit, setFromUnit] = useState(units[0].id);
  const [toUnit,   setToUnit]   = useState(units[1] ? units[1].id : units[0].id);
  const [inputVal, setInputVal] = useState("1");

  const result = convert(inputVal, fromUnit, toUnit, category);
  const fromSymbol = units.find(u => u.id === fromUnit)?.symbol || "";
  const toSymbol   = units.find(u => u.id === toUnit)?.symbol   || "";

  const handleSwap = useCallback(() => {
    const prev = fromUnit;
    setFromUnit(toUnit);
    setToUnit(prev);
  }, [fromUnit, toUnit]);

  const handleClear = () => setInputVal("");

  const catInfo = CATEGORIES.find(c => c.id === category);

  return (
    <div className="conv-card">
      {/* Card header */}
      <div className="conv-header">
        <div className="conv-title-row">
          <span className="conv-icon">{catInfo?.icon}</span>
          <h2 className="conv-title">{catInfo?.label} Converter</h2>
        </div>
        <p className="conv-subtitle">
          {units.length} unit{units.length !== 1 ? "s" : ""} available
        </p>
      </div>

      {/* Main readout */}
      <div className="readout">
        <div className="readout-from">
          <span className="readout-num">{inputVal || "0"}</span>
          <span className="readout-unit">{fromSymbol}</span>
        </div>
        <div className="readout-equals">=</div>
        <div className="readout-to">
          <span className="readout-num result-num">{formatResult(result)}</span>
          <span className="readout-unit">{toSymbol}</span>
        </div>
      </div>

      {/* Controls */}
      <div className="controls">
        <div className="controls-row">
          <UnitSelect
            units={units}
            value={fromUnit}
            onChange={setFromUnit}
            label="From"
          />
          <button className="swap-btn" onClick={handleSwap} title="Swap units">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M7 16V4m0 0L3 8m4-4l4 4"/>
              <path d="M17 8v12m0 0l4-4m-4 4l-4-4"/>
            </svg>
          </button>
          <UnitSelect
            units={units}
            value={toUnit}
            onChange={setToUnit}
            label="To"
          />
        </div>

        <div className="input-row">
          <label className="input-label">Enter Value</label>
          <div className="input-wrap">
            <input
              type="number"
              className="value-input"
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              placeholder="0"
            />
            <span className="input-symbol">{fromSymbol}</span>
            {inputVal !== "" && (
              <button className="clear-btn" onClick={handleClear} title="Clear">✕</button>
            )}
          </div>
        </div>
      </div>

      {/* Quick reference table */}
      <div className="quick-table">
        <div className="table-header">
          <span>Quick Reference — Common values in {fromSymbol}</span>
        </div>
        <div className="table-body">
          {[0.001, 0.01, 0.1, 1, 10, 100, 1000].map((v) => {
            const r = convert(v, fromUnit, toUnit, category);
            return (
              <div
                key={v}
                className={`table-row ${parseFloat(inputVal) === v ? "highlight" : ""}`}
                onClick={() => setInputVal(String(v))}
              >
                <span className="trow-from">{v} <span className="trow-sym">{fromSymbol}</span></span>
                <span className="trow-arrow">→</span>
                <span className="trow-to">{formatResult(r)} <span className="trow-sym">{toSymbol}</span></span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function AllUnitsPanel({ category }) {
  const units = UNITS[category];
  const [base, setBase] = useState("1");
  const [baseUnit, setBaseUnit] = useState(units[0].id);

  return (
    <div className="all-panel">
      <div className="all-panel-header">
        <h3>Convert all units at once</h3>
        <div className="all-input-row">
          <input
            type="number"
            className="value-input all-input"
            value={base}
            onChange={(e) => setBase(e.target.value)}
            placeholder="1"
          />
          <select
            className="unit-select all-select"
            value={baseUnit}
            onChange={(e) => setBaseUnit(e.target.value)}
          >
            {units.map((u) => (
              <option key={u.id} value={u.id}>{u.symbol}</option>
            ))}
          </select>
          <span className="all-equals-label">equals…</span>
        </div>
      </div>
      <div className="all-grid">
        {units.map((u) => {
          const r = convert(base, baseUnit, u.id, category);
          const isSame = u.id === baseUnit;
          return (
            <div key={u.id} className={`all-card ${isSame ? "all-card-base" : ""}`}>
              <div className="all-card-label">{u.label}</div>
              <div className="all-card-val">{formatResult(r)}</div>
              <div className="all-card-sym">{u.symbol}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function InsightSidebar({ category }) {
  const catInfo = CATEGORIES.find((cat) => cat.id === category);
  const units = UNITS[category];

  return (
    <aside className="insight-sidebar">
      <div className="rail-kicker">FIELD NOTES / 0{CATEGORIES.indexOf(catInfo) + 1}</div>
      <div className="rail-mark">{catInfo?.icon}</div>
      <h2 className="rail-title">{catInfo?.label}<br />in focus</h2>
      <p className="rail-copy">
        Compare every available unit in one calm, continuous view.
      </p>

      <div className="rail-divider" />
      <div className="rail-stat">
        <span>Available units</span>
        <strong>{String(units.length).padStart(2, "0")}</strong>
      </div>
      <div className="rail-stat">
        <span>Calculation mode</span>
        <strong>LOCAL</strong>
      </div>
      <div className="rail-divider" />
      <p className="rail-footnote">Select a category on the left to change the instrument.</p>
    </aside>
  );
}

// ─── Root App ────────────────────────────────────────────────────────────────
export default function App() {
  const [category, setCategory] = useState("length");
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleCategoryChange = useCallback((cat) => {
    setCategory(cat);
  }, []);

  return (
    <div className="app">
      <Sidebar
        active={category}
        onSelect={handleCategoryChange}
        isMobileOpen={mobileOpen}
        onMobileClose={() => setMobileOpen(false)}
      />

      <main className="main">
        {/* Mobile topbar */}
        <header className="topbar">
          <button className="burger" onClick={() => setMobileOpen(true)} aria-label="Open menu">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <line x1="3" y1="6" x2="21" y2="6"/>
              <line x1="3" y1="12" x2="21" y2="12"/>
              <line x1="3" y1="18" x2="21" y2="18"/>
            </svg>
          </button>
          <span className="topbar-title">⚡ UnitForge</span>
          <div />
        </header>

        <div className="workspace-layout">
          <div className="main-inner">
            <ConversionCard key={category} category={category} />
            <AllUnitsPanel key={`all-${category}`} category={category} />
          </div>
          <InsightSidebar category={category} />
        </div>
      </main>
    </div>
  );
}
