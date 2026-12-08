/**
 * KitchenCanvas — Interactive Illustrated Animated SVG Stage
 * Inspired by designed-to-scale.vercel.app
 *
 * Visualizes the Restaurant Kitchen (3-Tier MVC) Analogy with crisp
 * vector illustrations, animated data packets along SVG paths, and
 * full Pause (`Space`) + Replay (`R`) animation control.
 */
export default function KitchenCanvas({ step, isPaused, replayKey }) {
  // Helper: determine visual state of each station ('active' | 'done' | 'dim')
  const stateOf = (targetSteps, doneAfter) => {
    if (step === 8) return 'active';
    if (targetSteps.includes(step)) return 'active';
    if (step > doneAfter) return 'done';
    return 'dim';
  };

  const vaultState = stateOf([1, 3], 3);
  const modelState = stateOf([2], 2);
  const chefState = stateOf([4], 4);
  const receptionistState = stateOf([5], 5);
  const waiterState = stateOf([6], 6);
  const diningState = stateOf([7], 7);

  // Which animated paths are currently firing
  const showSeedRain = step === 3;
  const showBlueprintGlow = step === 1;
  const showModelPipe = step === 2 || step === 4 || step === 8;
  const showChefToReceptionist = step === 5 || step === 8;
  const showWaiterBridge = step === 6 || step === 7 || step === 8;
  const show422Bounce = step === 4;
  const showFullReturnDish = step === 7 || step === 8;

  const pauseClass = isPaused ? 'svg-paused' : '';

  return (
    <div className={`kitchen-canvas-wrap ${pauseClass}`}>
      <svg
        key={replayKey}
        viewBox="0 0 880 430"
        className="kitchen-svg"
        role="img"
        aria-label={`Animated Restaurant Kitchen diagram for Step ${step}`}
      >
        <defs>
          {/* Crisp subtle dot-grid graph paper pattern */}
          <pattern id="dotGrid" width="20" height="20" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1.2" fill="#d5cfc2" />
          </pattern>

          {/* Soft ink drop shadow */}
          <filter id="cardShadow" x="-10%" y="-10%" width="125%" height="130%">
            <feDropShadow dx="0" dy="4" stdDeviation="0" floodColor="#1c2237" floodOpacity="0.14" />
          </filter>

          {/* Active golden halo */}
          <filter id="goldGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="0" stdDeviation="6" floodColor="#f5ae11" floodOpacity="0.55" />
          </filter>

          {/* Arrowhead markers */}
          <marker id="arrowInk" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#1c2237" />
          </marker>
          <marker id="arrowGold" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#d97706" />
          </marker>
          <marker id="arrowRed" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#dc2626" />
          </marker>
          <marker id="arrowGreen" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#15803d" />
          </marker>
        </defs>

        {/* Graph-paper cream background */}
        <rect x="0" y="0" width="880" height="430" fill="#faf7f0" rx="12" />
        <rect x="0" y="0" width="880" height="430" fill="url(#dotGrid)" rx="12" />

        {/* Subtle Tier Zone Plates */}
        {/* Zone 1: Dining Room (Left) */}
        <rect
          x="18"
          y="22"
          width="218"
          height="346"
          rx="14"
          fill={diningState === 'active' ? '#eef4ff' : '#f4f0e6'}
          stroke={diningState === 'active' ? '#1218c8' : '#d6cfc0'}
          strokeWidth="1.6"
          strokeDasharray="5 5"
        />
        <text x="127" y="43" textAnchor="middle" className="zone-label">
          TIER 1 • REACT (:5173)
        </text>

        {/* Zone 2: The Kitchen / Laravel (Center) */}
        <rect
          x="276"
          y="22"
          width="354"
          height="346"
          rx="14"
          fill={
            chefState === 'active' || receptionistState === 'active' || modelState === 'active'
              ? '#fffbeb'
              : '#f4f0e6'
          }
          stroke={
            chefState === 'active' || receptionistState === 'active' || modelState === 'active'
              ? '#d97706'
              : '#d6cfc0'
          }
          strokeWidth="1.6"
          strokeDasharray="5 5"
        />
        <text x="453" y="43" textAnchor="middle" className="zone-label">
          TIER 2 • LARAVEL KITCHEN (:8000)
        </text>

        {/* Zone 3: The Pantry Vault / MySQL (Right) */}
        <rect
          x="664"
          y="22"
          width="198"
          height="346"
          rx="14"
          fill={vaultState === 'active' ? '#ecfdf5' : '#f4f0e6'}
          stroke={vaultState === 'active' ? '#15803d' : '#d6cfc0'}
          strokeWidth="1.6"
          strokeDasharray="5 5"
        />
        <text x="763" y="43" textAnchor="middle" className="zone-label">
          TIER 3 • MYSQL (:3306)
        </text>

        {/* ================================================================
            CONNECTING PIPES & ANIMATED DATA PACKETS
            ================================================================ */}

        {/* Pipe A: Dining Room <-> Receptionist (HTTP/JSON Bridge via Waiter/Axios) */}
        <path
          id="pipeHttpReq"
          d="M 218 168 L 302 168"
          fill="none"
          stroke={showWaiterBridge ? '#d97706' : '#94a3b8'}
          strokeWidth={showWaiterBridge ? '3' : '2'}
          strokeDasharray="7 5"
          className={showWaiterBridge ? 'dash-flow-fwd' : ''}
          markerEnd={showWaiterBridge ? 'url(#arrowGold)' : 'url(#arrowInk)'}
        />

        {/* Return JSON Plated Dish Pipe (Receptionist -> Dining Room) */}
        <path
          id="pipeHttpRes"
          d="M 302 220 L 218 220"
          fill="none"
          stroke={showFullReturnDish ? '#15803d' : '#cbd5e1'}
          strokeWidth={showFullReturnDish ? '3' : '1.8'}
          strokeDasharray="7 5"
          className={showFullReturnDish ? 'dash-flow-fwd' : ''}
          markerEnd={showFullReturnDish ? 'url(#arrowGreen)' : ''}
        />

        {/* Pipe B: Receptionist -> Head Chef */}
        <path
          id="pipeRecToChef"
          d="M 392 152 L 454 114"
          fill="none"
          stroke={showChefToReceptionist ? '#1218c8' : '#94a3b8'}
          strokeWidth={showChefToReceptionist ? '3' : '2'}
          strokeDasharray="6 4"
          className={showChefToReceptionist ? 'dash-flow-fwd' : ''}
          markerEnd="url(#arrowInk)"
        />

        {/* Pipe C: Head Chef <-> Pantry Manager (Model) */}
        <path
          id="pipeChefToModel"
          d="M 535 162 L 535 224"
          fill="none"
          stroke={showModelPipe ? '#1218c8' : '#94a3b8'}
          strokeWidth={showModelPipe ? '3' : '2'}
          strokeDasharray="6 4"
          className={showModelPipe ? 'dash-flow-fwd' : ''}
          markerEnd="url(#arrowInk)"
        />

        {/* Pipe D: Pantry Manager (Model) <-> MySQL Vault */}
        <path
          id="pipeModelToVault"
          d="M 608 272 L 690 218"
          fill="none"
          stroke={showModelPipe || vaultState === 'active' ? '#15803d' : '#94a3b8'}
          strokeWidth={showModelPipe || vaultState === 'active' ? '3' : '2'}
          strokeDasharray="6 4"
          className={showModelPipe || vaultState === 'active' ? 'dash-flow-fwd' : ''}
          markerEnd={showModelPipe || vaultState === 'active' ? 'url(#arrowGreen)' : 'url(#arrowInk)'}
        />

        {/* Animated Traveling Dots on Active Pipes */}
        {showWaiterBridge && (
          <g className="packet-http-req">
            <circle cx="0" cy="0" r="6.5" fill="#f5ae11" stroke="#1c2237" strokeWidth="2" />
            <text x="0" y="-12" textAnchor="middle" className="packet-tag">
              JSON
            </text>
          </g>
        )}

        {showFullReturnDish && (
          <g className="packet-http-res">
            <circle cx="0" cy="0" r="6.5" fill="#22c55e" stroke="#1c2237" strokeWidth="2" />
            <text x="0" y="19" textAnchor="middle" className="packet-tag-green">
              {step === 8 ? '201 Dish' : '200 OK'}
            </text>
          </g>
        )}

        {showChefToReceptionist && (
          <circle cx="0" cy="0" r="5.5" fill="#3b82f6" stroke="#1c2237" strokeWidth="1.8" className="packet-rec-chef" />
        )}

        {showModelPipe && (
          <>
            <circle cx="0" cy="0" r="5.5" fill="#8b5cf6" stroke="#1c2237" strokeWidth="1.8" className="packet-chef-model" />
            <circle cx="0" cy="0" r="6" fill="#22c55e" stroke="#1c2237" strokeWidth="1.8" className="packet-model-vault" />
          </>
        )}

        {/* Step 4 Special Animation: 422 Validation Bounce-Back Shield */}
        {show422Bounce && (
          <g>
            <path
              d="M 452 135 Q 405 180 392 175"
              fill="none"
              stroke="#dc2626"
              strokeWidth="2.5"
              strokeDasharray="5 4"
              className="dash-flow-fwd"
              markerEnd="url(#arrowRed)"
            />
            <g transform="translate(382, 92)" filter="url(#cardShadow)" className="float-gentle">
              <rect x="0" y="0" width="96" height="28" rx="14" fill="#fee2e2" stroke="#dc2626" strokeWidth="2" />
              <text x="48" y="18" textAnchor="middle" className="pill-text-red">
                422 Blocked!
              </text>
            </g>
          </g>
        )}

        {/* ================================================================
            STATION 1 (LEFT): REACT DINING ROOM (:5173)
            ================================================================ */}
        <g
          transform="translate(34, 92)"
          className={`station-node state-${diningState}`}
          filter={diningState === 'active' ? 'url(#goldGlow)' : 'url(#cardShadow)'}
        >
          {/* Isometric dining platform */}
          <rect
            x="0"
            y="0"
            width="184"
            height="196"
            rx="14"
            fill="#ffffff"
            stroke="#1c2237"
            strokeWidth="2.3"
          />
          {/* Browser / Dining Header Bar */}
          <rect x="0" y="0" width="184" height="32" rx="14" fill="#c7dcff" stroke="#1c2237" strokeWidth="2.3" />
          <rect x="0" y="20" width="184" height="12" fill="#c7dcff" />
          <line x1="0" y1="32" x2="184" y2="32" stroke="#1c2237" strokeWidth="2" />
          <circle cx="16" cy="16" r="4" fill="#f87171" stroke="#1c2237" strokeWidth="1.2" />
          <circle cx="29" cy="16" r="4" fill="#fbbf24" stroke="#1c2237" strokeWidth="1.2" />
          <circle cx="42" cy="16" r="4" fill="#4ade80" stroke="#1c2237" strokeWidth="1.2" />
          <text x="115" y="20" textAnchor="middle" className="node-mini-url">
            :5173 /suppliers
          </text>

          {/* Illustrated Dining Guests (React Users) */}
          <g transform="translate(22, 48)">
            {/* Guest 1 */}
            <circle cx="22" cy="14" r="9" fill="#c4b5fd" stroke="#1c2237" strokeWidth="2" />
            <path d="M 10 38 C 10 27 34 27 34 38 Z" fill="#a78bfa" stroke="#1c2237" strokeWidth="2" />
            {/* Guest 2 */}
            <circle cx="70" cy="14" r="9" fill="#fde68a" stroke="#1c2237" strokeWidth="2" />
            <path d="M 58 38 C 58 27 82 27 82 38 Z" fill="#f59e0b" stroke="#1c2237" strokeWidth="2" />
            {/* Guest 3 */}
            <circle cx="118" cy="14" r="9" fill="#a7f3d0" stroke="#1c2237" strokeWidth="2" />
            <path d="M 106 38 C 106 27 130 27 130 38 Z" fill="#34d399" stroke="#1c2237" strokeWidth="2" />
          </g>

          {/* Mini React UI Table Preview */}
          <g transform="translate(16, 100)">
            <rect x="0" y="0" width="152" height="56" rx="8" fill="#f8fafc" stroke="#1c2237" strokeWidth="1.6" />
            <rect x="8" y="8" width="84" height="8" rx="3" fill="#1218c8" opacity="0.85" />
            <rect x="100" y="8" width="44" height="8" rx="3" fill="#f5ae11" />
            <line x1="8" y1="24" x2="144" y2="24" stroke="#cbd5e1" strokeWidth="1.5" />
            <rect x="8" y="30" width="136" height="7" rx="3" fill={step >= 7 ? '#bbf7d0' : '#e2e8f0'} />
            <rect x="8" y="42" width="108" height="7" rx="3" fill={step >= 7 ? '#dbeafe' : '#e2e8f0'} />
          </g>

          <text x="92" y="175" textAnchor="middle" className="node-title">
            The Dining Room
          </text>
          <text x="92" y="190" textAnchor="middle" className="node-sub">
            SuppliersPage.jsx + App.jsx
          </text>
        </g>

        {/* Step 8 Floating F5 Persistence Pill */}
        {step === 8 && (
          <g transform="translate(46, 302)" filter="url(#cardShadow)" className="float-gentle">
            <rect x="0" y="0" width="160" height="32" rx="16" fill="#dcfce7" stroke="#15803d" strokeWidth="2" />
            <text x="80" y="20" textAnchor="middle" className="pill-text-green">
              F5 Reload ✓ Persisted!
            </text>
          </g>
        )}

        {/* ================================================================
            THE WAITER BADGE (AXIOS BRIDGE BETWEEN TIER 1 & TIER 2)
            ================================================================ */}
        <g
          transform="translate(226, 238)"
          className={`station-node state-${waiterState}`}
          filter={waiterState === 'active' ? 'url(#goldGlow)' : 'url(#cardShadow)'}
        >
          <rect x="0" y="0" width="68" height="62" rx="10" fill="#fef3c7" stroke="#1c2237" strokeWidth="2" />
          {/* Serving Tray Icon */}
          <path d="M 18 28 Q 34 12 50 28 Z" fill="#f5ae11" stroke="#1c2237" strokeWidth="1.8" />
          <line x1="13" y1="29" x2="55" y2="29" stroke="#1c2237" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="34" cy="14" r="2.5" fill="#1c2237" />
          <text x="34" y="44" textAnchor="middle" className="mini-node-title">
            Waiter
          </text>
          <text x="34" y="55" textAnchor="middle" className="mini-node-sub">
            axiosClient
          </text>
        </g>

        {/* ================================================================
            STATION 2 (CENTER-LEFT): RECEPTIONIST (routes/api.php)
            ================================================================ */}
        <g
          transform="translate(296, 134)"
          className={`station-node state-${receptionistState}`}
          filter={receptionistState === 'active' ? 'url(#goldGlow)' : 'url(#cardShadow)'}
        >
          <rect x="0" y="0" width="112" height="114" rx="13" fill="#e0e7ff" stroke="#1c2237" strokeWidth="2.3" />
          {/* Receptionist Desk & Switchboard Bell */}
          <circle cx="56" cy="28" r="11" fill="#ffffff" stroke="#1c2237" strokeWidth="2" />
          <path d="M 38 56 C 38 43 74 43 74 56 Z" fill="#6366f1" stroke="#1c2237" strokeWidth="2" />
          <rect x="18" y="56" width="76" height="14" rx="4" fill="#1c2237" />
          <text x="56" y="66" textAnchor="middle" fill="#f5ae11" fontSize="8.5" fontWeight="800" fontFamily="Consolas, monospace">
            /api/suppliers
          </text>
          <text x="56" y="88" textAnchor="middle" className="node-title">
            Receptionist
          </text>
          <text x="56" y="102" textAnchor="middle" className="node-sub">
            routes/api.php
          </text>
        </g>

        {/* ================================================================
            STATION 3 (CENTER-TOP): HEAD CHEF (SupplierController.php)
            ================================================================ */}
        <g
          transform="translate(454, 60)"
          className={`station-node state-${chefState}`}
          filter={chefState === 'active' ? 'url(#goldGlow)' : 'url(#cardShadow)'}
        >
          <rect x="0" y="0" width="156" height="106" rx="13" fill="#fef3c7" stroke="#1c2237" strokeWidth="2.3" />
          {/* Chef Hat Illustration */}
          <g transform="translate(56, 10)">
            <path
              d="M 8 24 C 1 24 0 13 8 11 C 9 4 19 2 22 7 C 26 2 36 4 37 11 C 45 13 44 24 36 24 Z"
              fill="#ffffff"
              stroke="#1c2237"
              strokeWidth="2"
            />
            <rect x="8" y="24" width="28" height="9" rx="2" fill="#f5ae11" stroke="#1c2237" strokeWidth="1.8" />
          </g>
          <text x="78" y="64" textAnchor="middle" className="node-title">
            The Head Chef
          </text>
          <text x="78" y="79" textAnchor="middle" className="node-sub">
            SupplierController.php
          </text>
          <rect x="24" y="86" width="108" height="14" rx="7" fill="#ffffff" stroke="#1c2237" strokeWidth="1.2" />
          <text x="78" y="96" textAnchor="middle" className="node-chip-text">
            validate() → 201 / 422
          </text>
        </g>

        {/* ================================================================
            STATION 4 (CENTER-BOTTOM): PANTRY MANAGER (Supplier Model)
            ================================================================ */}
        <g
          transform="translate(454, 224)"
          className={`station-node state-${modelState}`}
          filter={modelState === 'active' ? 'url(#goldGlow)' : 'url(#cardShadow)'}
        >
          <rect x="0" y="0" width="156" height="114" rx="13" fill="#ede9fe" stroke="#1c2237" strokeWidth="2.3" />
          {/* Clipboard / Whitelist Icon */}
          <g transform="translate(61, 12)">
            <rect x="0" y="4" width="34" height="36" rx="5" fill="#ffffff" stroke="#1c2237" strokeWidth="2" />
            <rect x="9" y="0" width="16" height="8" rx="3" fill="#8b5cf6" stroke="#1c2237" strokeWidth="1.8" />
            <line x1="7" y1="17" x2="27" y2="17" stroke="#1c2237" strokeWidth="2" strokeLinecap="round" />
            <line x1="7" y1="24" x2="27" y2="24" stroke="#1c2237" strokeWidth="2" strokeLinecap="round" />
            <line x1="7" y1="31" x2="20" y2="31" stroke="#15803d" strokeWidth="2.2" strokeLinecap="round" />
          </g>
          <text x="78" y="72" textAnchor="middle" className="node-title">
            Pantry Manager
          </text>
          <text x="78" y="87" textAnchor="middle" className="node-sub">
            Models/Supplier.php
          </text>
          <rect x="20" y="94" width="116" height="14" rx="7" fill="#ffffff" stroke="#1c2237" strokeWidth="1.2" />
          <text x="78" y="104" textAnchor="middle" className="node-chip-text">
            $fillable + Eloquent
          </text>
        </g>

        {/* ================================================================
            STATION 5 (RIGHT): MYSQL PANTRY VAULT (webdev2_app)
            ================================================================ */}
        <g
          transform="translate(686, 118)"
          className={`station-node state-${vaultState}`}
          filter={vaultState === 'active' ? 'url(#goldGlow)' : 'url(#cardShadow)'}
        >
          {/* Isometric Database Cylinder */}
          <path
            d="M 14 32 L 14 146 C 14 162 140 162 140 146 L 140 32 Z"
            fill="#d1fae5"
            stroke="#1c2237"
            strokeWidth="2.4"
          />
          <ellipse cx="77" cy="32" rx="63" ry="18" fill="#6ee7b7" stroke="#1c2237" strokeWidth="2.4" />
          <path d="M 14 70 C 14 86 140 86 140 70" fill="none" stroke="#1c2237" strokeWidth="2" />
          <path d="M 14 108 C 14 124 140 124 140 108" fill="none" stroke="#1c2237" strokeWidth="2" />

          {/* Table labels inside cylinder */}
          <text x="77" y="61" textAnchor="middle" className="db-row-text">
            categories (3)
          </text>
          <text x="77" y="99" textAnchor="middle" className="db-row-text">
            products (25)
          </text>
          <text
            x="77"
            y="137"
            textAnchor="middle"
            className={step >= 1 ? 'db-row-highlight' : 'db-row-text'}
          >
            {step >= 3 ? 'suppliers (10) ★' : step >= 1 ? 'suppliers (blueprint)' : 'webdev2_app'}
          </text>

          <text x="77" y="184" textAnchor="middle" className="node-title">
            Pantry / Vault
          </text>
          <text x="77" y="199" textAnchor="middle" className="node-sub">
            MySQL • webdev2_app
          </text>
        </g>

        {/* Step 1 Special Animation: Unfurling Migration Blueprint Tag */}
        {showBlueprintGlow && (
          <g transform="translate(682, 58)" filter="url(#cardShadow)" className="float-gentle">
            <rect x="0" y="0" width="162" height="44" rx="9" fill="#dbeafe" stroke="#1218c8" strokeWidth="2" />
            <text x="81" y="18" textAnchor="middle" className="pill-text-blue">
              Blueprint: suppliers
            </text>
            <text x="81" y="34" textAnchor="middle" fontSize="9.5" fontFamily="Consolas, monospace" fill="#1e3a8a">
              id · company · email · city
            </text>
          </g>
        )}

        {/* Step 3 Special Animation: Staging Furniture Rows Dropping into Vault */}
        {showSeedRain && (
          <g>
            <g className="seed-drop-1">
              <rect x="720" y="64" width="32" height="14" rx="4" fill="#f5ae11" stroke="#1c2237" strokeWidth="1.6" />
              <text x="736" y="74" textAnchor="middle" fontSize="8" fontWeight="800" fill="#1c2237">ROW</text>
            </g>
            <g className="seed-drop-2">
              <rect x="758" y="54" width="36" height="14" rx="4" fill="#60a5fa" stroke="#1c2237" strokeWidth="1.6" />
              <text x="776" y="64" textAnchor="middle" fontSize="8" fontWeight="800" fill="#1c2237">SEED</text>
            </g>
            <g className="seed-drop-3">
              <rect x="740" y="74" width="44" height="15" rx="4" fill="#4ade80" stroke="#1c2237" strokeWidth="1.6" />
              <text x="762" y="85" textAnchor="middle" fontSize="8" fontWeight="800" fill="#1c2237">10 ROWS</text>
            </g>
          </g>
        )}

        {/* Bottom Canvas Legend (Designed-to-Scale style) */}
        <g transform="translate(24, 392)">
          <circle cx="8" cy="8" r="5" fill="#f5ae11" stroke="#1c2237" strokeWidth="1.6" />
          <text x="20" y="12" className="legend-text">HTTP JSON Order</text>

          <circle cx="144" cy="8" r="5" fill="#22c55e" stroke="#1c2237" strokeWidth="1.6" />
          <text x="156" y="12" className="legend-text">Plated JSON (200 / 201) &amp; SQL</text>

          <circle cx="348" cy="8" r="5" fill="#dc2626" stroke="#1c2237" strokeWidth="1.6" />
          <text x="360" y="12" className="legend-text">422 Validation Guard</text>

          <circle cx="512" cy="8" r="5" fill="#8b5cf6" stroke="#1c2237" strokeWidth="1.6" />
          <text x="524" y="12" className="legend-text">Eloquent ORM Translation</text>
        </g>
      </svg>
    </div>
  );
}
