"use client";

import { useState, useEffect } from "react";

export default function Home() {
  const [theme, setTheme] = useState("light");
  const [currentActivity, setCurrentActivity] = useState("actividad8");
  const [activeSection, setActiveSection] = useState("portada");
  const [studyMode, setStudyMode] = useState(true);
  const [isEditorMode, setIsEditorMode] = useState(false);

  // Student Info (Editable)
  const [studentName, setStudentName] = useState("Gerardo Martínez");
  const [professorName, setProfessorName] = useState("Dr. Alejandro Silva");
  const [subject, setSubject] = useState("Administración Financiera");
  const [campus, setCampus] = useState("Campus Coyoacán");
  const [currentDate, setCurrentDate] = useState("");

  // Sections order configuration for both activities
  const [sectionOrderAct8, setSectionOrderAct8] = useState([
    "portada",
    "wacc_intro",
    "ejercicio_capm",
    "ejercicio_wacc",
    "referencias"
  ]);

  const [sectionOrderAct9, setSectionOrderAct9] = useState([
    "portada",
    "budgeting_intro",
    "ejercicio_evaluacion",
    "ejercicio_sensibilidad",
    "referencias"
  ]);

  // Section configs (titles, badges, descriptions, etc.)
  const [sectionsConfig, setSectionsConfig] = useState({
    portada: { title: "Actividades 8 y 9. Costo de Capital y Evaluación de Proyectos", subtitle: "Resolución interactiva y detallada de ejercicios prácticos de matemáticas financieras y administración de capital.", badge: "UVM", theme: "red", visible: true },
    wacc_intro: { title: "Costo de Capital (WACC)", badge: "Teoría", problem: "El Costo Promedio Ponderado de Capital (WACC/CPPC) es la tasa de descuento utilizada para evaluar proyectos de inversión bajo una estructura mixta de financiamiento.", theme: "red", visible: true },
    ejercicio_capm: { title: "Ejercicio 1: Modelo CAPM", badge: "CAPM", problem: "Calcula el costo del capital contable (Ke) para una empresa utilizando el modelo CAPM con una tasa libre de riesgo (Rf) del 5%, un Beta (β) de 1.25, y un rendimiento esperado del mercado (Rm) del 12%.", theme: "red", visible: true },
    ejercicio_wacc: { title: "Ejercicio 2: Cálculo del WACC", badge: "WACC", problem: "Determina el WACC para un proyecto financiado con 60% de Capital Propio y 40% de Deuda. El costo de oportunidad del capital (Ke) es el calculado en el CAPM, el costo de la deuda (Kd) es del 8% antes de impuestos, y la tasa impositiva (T) es del 30%.", theme: "red", visible: true },
    budgeting_intro: { title: "Presupuesto de Capital", badge: "Teoría", problem: "Análisis y viabilidad de proyectos utilizando indicadores clave de rendimiento como VPN, TIR, Período de Recuperación y Relación Beneficio/Costo.", theme: "red", visible: true },
    ejercicio_evaluacion: { title: "Ejercicio 1: Evaluación de Inversión", badge: "VPN / TIR", problem: "Un proyecto requiere una inversión inicial de $800,000 y se proyecta que generará flujos de efectivo netos de $250,000 anuales durante 5 años. Si la tasa de descuento (WACC) es del 10%, calcula el VPN y la TIR del proyecto y dictamina si es viable.", theme: "red", visible: true },
    ejercicio_sensibilidad: { title: "Ejercicio 2: Análisis de Sensibilidad", badge: "Sensibilidad", problem: "Analiza el impacto en el VPN si los flujos netos anuales disminuyen en un 15% debido a condiciones del mercado.", theme: "red", visible: true },
    referencias: { title: "Referencias Bibliográficas", badge: "APA", theme: "red", visible: true }
  });

  // Toggle procedure visibility state
  const [expandedSteps, setExpandedSteps] = useState({
    ejercicio_capm: true,
    ejercicio_wacc: true,
    ejercicio_evaluacion: true,
    ejercicio_sensibilidad: true
  });

  // --- STATE FOR CALCULATIONS ---
  // CAPM
  const [rf, setRf] = useState(5.0); // %
  const [beta, setBeta] = useState(1.25);
  const [rm, setRm] = useState(12.0); // %

  // WACC
  const [wEquity, setwEquity] = useState(60.0); // %
  const [wDebt, setwDebt] = useState(40.0); // %
  const [kd, setKd] = useState(8.0); // %
  const [taxRate, setTaxRate] = useState(30.0); // %

  // Budgeting Evaluator
  const [inversionInicial, setInversionInicial] = useState(800000);
  const [f1, setF1] = useState(250000);
  const [f2, setF2] = useState(250000);
  const [f3, setF3] = useState(250000);
  const [f4, setF4] = useState(250000);
  const [f5, setF5] = useState(250000);
  const [budgetWacc, setBudgetWacc] = useState(10.0); // %

  // --- HELPERS & SOLVERS ---

  // Numeric solver for IRR (Newton-Raphson)
  const calculateIRR = (cashFlows, guess = 0.1) => {
    const maxIteration = 1000;
    const precision = 1e-7;
    let r = guess;
    for (let i = 0; i < maxIteration; i++) {
      let npv = 0;
      let dNpv = 0;
      for (let t = 0; t < cashFlows.length; t++) {
        npv += cashFlows[t] / Math.pow(1 + r, t);
        dNpv -= t * cashFlows[t] / Math.pow(1 + r, t + 1);
      }
      if (Math.abs(dNpv) < 1e-12) break;
      let nextR = r - npv / dNpv;
      if (Math.abs(nextR - r) < precision) {
        return nextR;
      }
      r = nextR;
    }
    return null;
  };

  const toggleSteps = (key) => {
    setExpandedSteps(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  // Set date on mount
  useEffect(() => {
    const today = new Date();
    const options = { year: "numeric", month: "long", day: "numeric" };
    setCurrentDate(today.toLocaleDateString("es-MX", options));

    try {
      const savedTheme = localStorage.getItem("uvm_theme") || "light";
      setTheme(savedTheme);
      document.documentElement.setAttribute("data-theme", savedTheme);

      const savedStudent = localStorage.getItem("uvm_student_name");
      if (savedStudent) setStudentName(savedStudent);
    } catch (e) {
      console.error("Error loading settings", e);
    }
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === "light" ? "dark" : "light";
    setTheme(nextTheme);
    document.documentElement.setAttribute("data-theme", nextTheme);
    localStorage.setItem("uvm_theme", nextTheme);
  };

  const handlePrint = () => {
    window.print();
  };

  const updateSectionConfig = (id, field, value) => {
    setSectionsConfig(prev => {
      const next = {
        ...prev,
        [id]: { ...prev[id], [field]: value }
      };
      return next;
    });
  };

  // --- MATH CALCULATIONS ---

  // 1. CAPM Calculation
  const keCapm = rf + beta * (rm - rf); // Cost of Equity

  // 2. WACC Calculation
  const wEquityPct = wEquity / 100;
  const wDebtPct = wDebt / 100;
  const kdTaxShield = (kd / 100) * (1 - taxRate / 100);
  const keWaccPct = keCapm / 100;
  const calculatedWacc = (wEquityPct * keWaccPct + wDebtPct * kdTaxShield) * 100;

  // 3. Project Budgeting Calculation (Actividad 9)
  const cashFlows = [-inversionInicial, f1, f2, f3, f4, f5];
  const discountRate = budgetWacc / 100;
  
  // Calculate VPN (NPV)
  let vpnProject = -inversionInicial;
  for (let i = 1; i <= 5; i++) {
    vpnProject += cashFlows[i] / Math.pow(1 + discountRate, i);
  }
  
  // Calculate TIR (IRR)
  const tirProjectRaw = calculateIRR(cashFlows, 0.1);
  const tirProjectPercent = tirProjectRaw !== null ? (tirProjectRaw * 100).toFixed(2) : "N/D";

  // Calculate Payback (Período de recuperación)
  let acum = -inversionInicial;
  let paybackPeriod = "N/D";
  for (let i = 1; i <= 5; i++) {
    const nextAcum = acum + cashFlows[i];
    if (acum < 0 && nextAcum >= 0) {
      // Linear interpolation
      paybackPeriod = (i - 1 + Math.abs(acum) / cashFlows[i]).toFixed(2) + " años";
      break;
    }
    acum = nextAcum;
  }

  // 4. Sensitivity Analysis (15% drop in cash flows)
  const sensitivityDrop = 0.15;
  const sensFlows = cashFlows.map((flow, idx) => idx === 0 ? flow : flow * (1 - sensitivityDrop));
  let vpnSens = sensFlows[0];
  for (let i = 1; i <= 5; i++) {
    vpnSens += sensFlows[i] / Math.pow(1 + discountRate, i);
  }
  const tirSensRaw = calculateIRR(sensFlows, 0.1);
  const tirSensPercent = tirSensRaw !== null ? (tirSensRaw * 100).toFixed(2) : "N/D";

  // Select active order
  const activeOrder = currentActivity === "actividad8" ? sectionOrderAct8 : sectionOrderAct9;

  return (
    <div className="app-container">
      {/* Navigation Header */}
      <header className="nav-header">
        <div className="nav-container">
          <div className="logo-section">
            <span className="logo-uvm">
              UVM
              <select
                value={currentActivity}
                onChange={(e) => {
                  setCurrentActivity(e.target.value);
                  setActiveSection("portada");
                }}
                className="logo-activity-select"
              >
                <option value="actividad8">Actividad 8</option>
                <option value="actividad9">Actividad 9</option>
              </select>
            </span>
          </div>
          <div className="actions-group">
            <button
              className={`btn-secondary ${isEditorMode ? "active-editor-btn" : ""}`}
              onClick={() => setIsEditorMode(!isEditorMode)}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ marginRight: "4px" }}>
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                <path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
              </svg>
              {isEditorMode ? "Salir Editor" : "Modo Editor"}
            </button>
            <button
              className={`btn-secondary ${studyMode ? "active-study-btn" : ""}`}
              onClick={() => setStudyMode(!studyMode)}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ marginRight: "4px" }}>
                <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2zM22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
              </svg>
              {studyMode ? "Ocultar Tips" : "Mostrar Tips"}
            </button>
            <button className="btn-primary" onClick={handlePrint}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ marginRight: "4px" }}>
                <path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
                <path d="M6 14h12v8H6z" />
              </svg>
              Exportar PDF
            </button>
            <button className="btn-icon" onClick={toggleTheme} aria-label="Cambiar Tema">
              {theme === "light" ? (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                </svg>
              ) : (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="5" />
                  <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main App Workspace */}
      <main className="main-content">
        {/* Sub-navigation Tabs */}
        <nav className="anchor-nav">
          {activeOrder.map(id => {
            const config = sectionsConfig[id];
            if (!config || !config.visible) return null;
            return (
              <button
                key={id}
                className={`anchor-link ${activeSection === id ? "active" : ""}`}
                onClick={() => setActiveSection(id)}
              >
                {config.badge === "UVM" ? "Portada" : config.title}
              </button>
            );
          })}
        </nav>

        {/* SECTION: PORTADA */}
        {activeSection === "portada" && sectionsConfig.portada.visible && (
          <section className={`portada-sheet theme-${sectionsConfig.portada.theme}`}>
            {isEditorMode && (
              <div className="editor-section-toolbar">
                <div className="toolbar-info"><span>Configuración de Portada:</span></div>
                <select
                  value={sectionsConfig.portada.theme}
                  onChange={(e) => updateSectionConfig("portada", "theme", e.target.value)}
                  className="editor-select"
                >
                  <option value="red">Rojo UVM</option>
                  <option value="gold">Oro Académico</option>
                  <option value="blue">Azul Tecnológico</option>
                </select>
              </div>
            )}
            
            <div className="academic-header">
              <div className="brand-badge">{sectionsConfig.portada.badge}</div>
              <h1 className="academic-title">{sectionsConfig.portada.title}</h1>
              <p className="academic-subtitle">{sectionsConfig.portada.subtitle}</p>
            </div>

            <div className="student-card-grid">
              <div className="info-card">
                <span className="card-label">ESTUDIANTE</span>
                {isEditorMode ? (
                  <input
                    type="text"
                    value={studentName}
                    onChange={(e) => {
                      setStudentName(e.target.value);
                      localStorage.setItem("uvm_student_name", e.target.value);
                    }}
                    className="editor-input-inline"
                  />
                ) : (
                  <span className="card-value">{studentName}</span>
                )}
              </div>
              <div className="info-card">
                <span className="card-label">DOCENTE</span>
                {isEditorMode ? (
                  <input
                    type="text"
                    value={professorName}
                    onChange={(e) => setProfessorName(e.target.value)}
                    className="editor-input-inline"
                  />
                ) : (
                  <span className="card-value">{professorName}</span>
                )}
              </div>
              <div className="info-card">
                <span className="card-label">MATERIA</span>
                {isEditorMode ? (
                  <input
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="editor-input-inline"
                  />
                ) : (
                  <span className="card-value">{subject}</span>
                )}
              </div>
              <div className="info-card">
                <span className="card-label">CAMPUS / FECHA</span>
                <span className="card-value">{campus} • {currentDate}</span>
              </div>
            </div>
          </section>
        )}

        {/* ACTIVIDAD 8 SECTIONS */}
        {currentActivity === "actividad8" && (
          <>
            {activeSection === "wacc_intro" && (
              <section className="section-card">
                <div className="section-header">
                  <span className="section-badge">{sectionsConfig.wacc_intro.badge}</span>
                  <h2>{sectionsConfig.wacc_intro.title}</h2>
                </div>
                <div className="problem-statement">
                  <p>{sectionsConfig.wacc_intro.problem}</p>
                </div>
                <div className="card-content">
                  <div className="info-box-premium">
                    <h3>Fórmula Fundamental del WACC</h3>
                    <code className="formula-block">
                      WACC = Ke * (E / V) + Kd * (1 - T) * (D / V)
                    </code>
                    <ul style={{ marginTop: "1rem", paddingLeft: "1.5rem" }}>
                      <li><strong>Ke:</strong> Costo del Capital Propio (derivado usualmente de CAPM)</li>
                      <li><strong>Kd:</strong> Costo de la Deuda antes de impuestos</li>
                      <li><strong>T:</strong> Tasa de Impuesto Corporativo</li>
                      <li><strong>E / V:</strong> Proporción de Capital Propio en la estructura</li>
                      <li><strong>D / V:</strong> Proporción de Deuda en la estructura</li>
                    </ul>
                  </div>
                </div>
              </section>
            )}

            {activeSection === "ejercicio_capm" && (
              <section className="section-card">
                <div className="section-header">
                  <span className="section-badge">{sectionsConfig.ejercicio_capm.badge}</span>
                  <h2>{sectionsConfig.ejercicio_capm.title}</h2>
                </div>
                <div className="problem-statement">
                  <p>{sectionsConfig.ejercicio_capm.problem}</p>
                </div>

                <div className="calculator-container">
                  <div className="inputs-panel">
                    <h3>Variables de Entrada</h3>
                    <div className="input-group-row">
                      <label>Tasa libre de riesgo (Rf %):</label>
                      <input type="number" step="0.1" value={rf} onChange={(e) => setRf(parseFloat(e.target.value) || 0)} className="calc-input" />
                    </div>
                    <div className="input-group-row">
                      <label>Beta del Proyecto (β):</label>
                      <input type="number" step="0.05" value={beta} onChange={(e) => setBeta(parseFloat(e.target.value) || 0)} className="calc-input" />
                    </div>
                    <div className="input-group-row">
                      <label>Rendimiento del Mercado (Rm %):</label>
                      <input type="number" step="0.1" value={rm} onChange={(e) => setRm(parseFloat(e.target.value) || 0)} className="calc-input" />
                    </div>
                  </div>

                  <div className="results-panel">
                    <h3>Resultados</h3>
                    <div className="result-metric">
                      <span className="metric-label">Costo de Capital Propio (Ke)</span>
                      <span className="metric-value font-brand">{keCapm.toFixed(2)}%</span>
                    </div>
                    {studyMode && (
                      <div className="study-tip-box">
                        💡 <strong>Interpretación:</strong> Según el modelo CAPM, los inversionistas exigen un {keCapm.toFixed(2)}% de rendimiento mínimo para asumir el riesgo sistemático (Beta de {beta}) de este sector.
                      </div>
                    )}
                  </div>
                </div>

                <div className="procedure-container" style={{ marginTop: "1.5rem" }}>
                  <button className="procedure-toggle" onClick={() => toggleSteps("ejercicio_capm")}>
                    {expandedSteps.ejercicio_capm ? "▼ Ocultar Procedimiento Matemático" : "► Mostrar Procedimiento Matemático"}
                  </button>
                  {expandedSteps.ejercicio_capm && (
                    <div className="procedure-steps">
                      <ol>
                        <li>Fórmula CAPM: <code>Ke = Rf + β * (Rm - Rf)</code></li>
                        <li>Sustituyendo valores: <code>Ke = {rf}% + {beta} * ({rm}% - {rf}%)</code></li>
                        <li>Cálculo de prima de riesgo: <code>({rm}% - {rf}%) = {(rm - rf).toFixed(2)}%</code></li>
                        <li>Cálculo final: <code>Ke = {rf}% + {(beta * (rm - rf)).toFixed(2)}% = {keCapm.toFixed(2)}%</code></li>
                      </ol>
                    </div>
                  )}
                </div>
              </section>
            )}

            {activeSection === "ejercicio_wacc" && (
              <section className="section-card">
                <div className="section-header">
                  <span className="section-badge">{sectionsConfig.ejercicio_wacc.badge}</span>
                  <h2>{sectionsConfig.ejercicio_wacc.title}</h2>
                </div>
                <div className="problem-statement">
                  <p>{sectionsConfig.ejercicio_wacc.problem}</p>
                </div>

                <div className="calculator-container">
                  <div className="inputs-panel">
                    <h3>Estructura y Tasas</h3>
                    <div className="input-group-row">
                      <label>Costo de Capital Propio (Ke %):</label>
                      <input type="number" step="0.01" value={keCapm.toFixed(2)} disabled className="calc-input disabled-input" title="Viene de la sección anterior" />
                    </div>
                    <div className="input-group-row">
                      <label>Proporción de Capital Propio (E/V %):</label>
                      <input type="number" step="1" value={wEquity} onChange={(e) => {
                        const val = parseFloat(e.target.value) || 0;
                        setwEquity(val);
                        setwDebt(Math.max(0, 100 - val));
                      }} className="calc-input" />
                    </div>
                    <div className="input-group-row">
                      <label>Proporción de Deuda (D/V %):</label>
                      <input type="number" step="1" value={wDebt} onChange={(e) => {
                        const val = parseFloat(e.target.value) || 0;
                        setwDebt(val);
                        setwEquity(Math.max(0, 100 - val));
                      }} className="calc-input" />
                    </div>
                    <div className="input-group-row">
                      <label>Costo de Deuda (Kd %):</label>
                      <input type="number" step="0.1" value={kd} onChange={(e) => setKd(parseFloat(e.target.value) || 0)} className="calc-input" />
                    </div>
                    <div className="input-group-row">
                      <label>Tasa de Impuestos (T %):</label>
                      <input type="number" step="1" value={taxRate} onChange={(e) => setTaxRate(parseFloat(e.target.value) || 0)} className="calc-input" />
                    </div>
                  </div>

                  <div className="results-panel">
                    <h3>Resultados WACC</h3>
                    <div className="result-metric">
                      <span className="metric-label">WACC Calculado</span>
                      <span className="metric-value font-brand">{calculatedWacc.toFixed(2)}%</span>
                    </div>
                    {studyMode && (
                      <div className="study-tip-box">
                        💡 <strong>Escudo Fiscal:</strong> La deuda tiene un costo neto real de solo {(kd * (1 - taxRate / 100)).toFixed(2)}% debido al beneficio fiscal (deducibilidad de intereses). Esto hace que el WACC general baje.
                      </div>
                    )}
                  </div>
                </div>

                <div className="procedure-container" style={{ marginTop: "1.5rem" }}>
                  <button className="procedure-toggle" onClick={() => toggleSteps("ejercicio_wacc")}>
                    {expandedSteps.ejercicio_wacc ? "▼ Ocultar Procedimiento Matemático" : "► Mostrar Procedimiento Matemático"}
                  </button>
                  {expandedSteps.ejercicio_wacc && (
                    <div className="procedure-steps">
                      <ol>
                        <li>Fórmula: <code>WACC = Ke * (E/V) + Kd * (1 - T) * (D/V)</code></li>
                        <li>Reemplazo de valores: <code>WACC = {keCapm.toFixed(2)}% * {wEquityPct} + {kd}% * (1 - {taxRate / 100}) * {wDebtPct}</code></li>
                        <li>Costo de deuda después de impuestos: <code>{kd}% * {1 - taxRate / 100} = {(kd * (1 - taxRate / 100)).toFixed(2)}%</code></li>
                        <li>Suma ponderada: <code>({keCapm.toFixed(2)}% * {wEquityPct}) + ({(kd * (1 - taxRate / 100)).toFixed(2)}% * {wDebtPct}) = {(keCapm * wEquityPct).toFixed(2)}% + {(kd * (1 - taxRate / 100) * wDebtPct * 100).toFixed(2)}% = {calculatedWacc.toFixed(2)}%</code></li>
                      </ol>
                    </div>
                  )}
                </div>
              </section>
            )}
          </>
        )}

        {/* ACTIVIDAD 9 SECTIONS */}
        {currentActivity === "actividad9" && (
          <>
            {activeSection === "budgeting_intro" && (
              <section className="section-card">
                <div className="section-header">
                  <span className="section-badge">{sectionsConfig.budgeting_intro.badge}</span>
                  <h2>{sectionsConfig.budgeting_intro.title}</h2>
                </div>
                <div className="problem-statement">
                  <p>{sectionsConfig.budgeting_intro.problem}</p>
                </div>
                <div className="card-content">
                  <div className="info-box-premium">
                    <h3>Indicadores Clave de Decisión</h3>
                    <table className="info-table" style={{ width: "100%", marginTop: "1rem" }}>
                      <thead>
                        <tr>
                          <th>Indicador</th>
                          <th>Regla de Aceptación</th>
                          <th>Significado</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td><strong>Valor Presente Neto (VPN)</strong></td>
                          <td>VPN &gt; 0</td>
                          <td>El proyecto genera valor por encima de la tasa de corte.</td>
                        </tr>
                        <tr>
                          <td><strong>Tasa Interna de Retorno (TIR)</strong></td>
                          <td>TIR &gt; WACC</td>
                          <td>La rentabilidad porcentual del proyecto supera el costo de fondeo.</td>
                        </tr>
                        <tr>
                          <td><strong>Payback (Recuperación)</strong></td>
                          <td>Menor al límite de la empresa</td>
                          <td>Tiempo requerido para recobrar el capital invertido.</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              </section>
            )}

            {activeSection === "ejercicio_evaluacion" && (
              <section className="section-card">
                <div className="section-header">
                  <span className="section-badge">{sectionsConfig.ejercicio_evaluacion.badge}</span>
                  <h2>{sectionsConfig.ejercicio_evaluacion.title}</h2>
                </div>
                <div className="problem-statement">
                  <p>{sectionsConfig.ejercicio_evaluacion.problem}</p>
                </div>

                <div className="calculator-container">
                  <div className="inputs-panel">
                    <h3>Flujos de Efectivo</h3>
                    <div className="input-group-row">
                      <label>Inversión Inicial (Año 0):</label>
                      <input type="number" value={inversionInicial} onChange={(e) => setInversionInicial(parseFloat(e.target.value) || 0)} className="calc-input" />
                    </div>
                    <div className="input-group-row">
                      <label>Flujo Neto Año 1:</label>
                      <input type="number" value={f1} onChange={(e) => setF1(parseFloat(e.target.value) || 0)} className="calc-input" />
                    </div>
                    <div className="input-group-row">
                      <label>Flujo Neto Año 2:</label>
                      <input type="number" value={f2} onChange={(e) => setF2(parseFloat(e.target.value) || 0)} className="calc-input" />
                    </div>
                    <div className="input-group-row">
                      <label>Flujo Neto Año 3:</label>
                      <input type="number" value={f3} onChange={(e) => setF3(parseFloat(e.target.value) || 0)} className="calc-input" />
                    </div>
                    <div className="input-group-row">
                      <label>Flujo Neto Año 4:</label>
                      <input type="number" value={f4} onChange={(e) => setF4(parseFloat(e.target.value) || 0)} className="calc-input" />
                    </div>
                    <div className="input-group-row">
                      <label>Flujo Neto Año 5:</label>
                      <input type="number" value={f5} onChange={(e) => setF5(parseFloat(e.target.value) || 0)} className="calc-input" />
                    </div>
                    <div className="input-group-row" style={{ marginTop: "1rem", borderTop: "1px solid var(--border-color)", paddingTop: "1rem" }}>
                      <label>Tasa de Costo (WACC %):</label>
                      <input type="number" step="0.5" value={budgetWacc} onChange={(e) => setBudgetWacc(parseFloat(e.target.value) || 0)} className="calc-input font-bold" />
                    </div>
                  </div>

                  <div className="results-panel">
                    <h3>Estadísticas de Evaluación</h3>
                    <div className="result-metric">
                      <span className="metric-label">Valor Presente Neto (VPN)</span>
                      <span className={`metric-value ${vpnProject >= 0 ? "text-success" : "text-danger"}`}>
                        ${vpnProject.toLocaleString("es-MX", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </span>
                    </div>
                    <div className="result-metric">
                      <span className="metric-label">Tasa Interna de Retorno (TIR)</span>
                      <span className="metric-value font-brand">{tirProjectPercent}%</span>
                    </div>
                    <div className="result-metric">
                      <span className="metric-label">Período de Recuperación (Payback)</span>
                      <span className="metric-value">{paybackPeriod}</span>
                    </div>
                    <div className="decision-badge" style={{ backgroundColor: vpnProject >= 0 ? "rgba(16, 185, 129, 0.1)" : "rgba(239, 68, 68, 0.1)", color: vpnProject >= 0 ? "#10b981" : "#ef4444", padding: "12px", borderRadius: "8px", textAlign: "center", fontWeight: "bold", marginTop: "1rem" }}>
                      Dictamen: {vpnProject >= 0 ? "✅ PROYECTO VIABLE" : "❌ RECHAZAR PROYECTO"}
                    </div>
                  </div>
                </div>

                <div className="procedure-container" style={{ marginTop: "1.5rem" }}>
                  <button className="procedure-toggle" onClick={() => toggleSteps("ejercicio_evaluacion")}>
                    {expandedSteps.ejercicio_evaluacion ? "▼ Ocultar Procedimiento Matemático" : "► Mostrar Procedimiento Matemático"}
                  </button>
                  {expandedSteps.ejercicio_evaluacion && (
                    <div className="procedure-steps">
                      <ol>
                        <li>Fórmula del VPN: <code>VPN = -I₀ + Σ (Fn / (1 + r)ⁿ)</code></li>
                        <li>Sustituyendo flujos descontados a tasa {budgetWacc}%:
                          <ul style={{ paddingLeft: "1.5rem", marginTop: "0.5rem" }}>
                            <li>Año 1: <code>{f1} / (1.10)¹ = {(f1 / 1.1).toFixed(2)}</code></li>
                            <li>Año 2: <code>{f2} / (1.10)² = {(f2 / 1.21).toFixed(2)}</code></li>
                            <li>Año 3: <code>{f3} / (1.10)³ = {(f3 / 1.331).toFixed(2)}</code></li>
                            <li>Año 4: <code>{f4} / (1.10)⁴ = {(f4 / 1.4641).toFixed(2)}</code></li>
                            <li>Año 5: <code>{f5} / (1.10)⁵ = {(f5 / 1.61051).toFixed(2)}</code></li>
                          </ul>
                        </li>
                        <li>Suma de flujos traídos a valor presente: <code>{(vpnProject + inversionInicial).toFixed(2)}</code></li>
                        <li>Cálculo final: <code>VPN = -{inversionInicial} + {(vpnProject + inversionInicial).toFixed(2)} = {vpnProject.toFixed(2)}</code></li>
                      </ol>
                    </div>
                  )}
                </div>
              </section>
            )}

            {activeSection === "ejercicio_sensibilidad" && (
              <section className="section-card">
                <div className="section-header">
                  <span className="section-badge">{sectionsConfig.ejercicio_sensibilidad.badge}</span>
                  <h2>{sectionsConfig.ejercicio_sensibilidad.title}</h2>
                </div>
                <div className="problem-statement">
                  <p>{sectionsConfig.ejercicio_sensibilidad.problem}</p>
                </div>

                <div className="calculator-container">
                  <div className="inputs-panel">
                    <h3>Escenario Estresado (-15%)</h3>
                    <p style={{ fontSize: "0.9rem", color: "var(--text-secondary)", marginBottom: "1rem" }}>
                      Los flujos de entrada del año 1 al 5 son disminuidos en un 15% para simular condiciones desfavorables en la demanda o precios.
                    </p>
                    <table className="info-table" style={{ width: "100%" }}>
                      <thead>
                        <tr>
                          <th>Año</th>
                          <th>Original</th>
                          <th>Estresado (-15%)</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr><td>1</td><td>${f1.toLocaleString()}</td><td>${(f1 * 0.85).toLocaleString()}</td></tr>
                        <tr><td>2</td><td>${f2.toLocaleString()}</td><td>${(f2 * 0.85).toLocaleString()}</td></tr>
                        <tr><td>3</td><td>${f3.toLocaleString()}</td><td>${(f3 * 0.85).toLocaleString()}</td></tr>
                        <tr><td>4</td><td>${f4.toLocaleString()}</td><td>${(f4 * 0.85).toLocaleString()}</td></tr>
                        <tr><td>5</td><td>${f5.toLocaleString()}</td><td>${(f5 * 0.85).toLocaleString()}</td></tr>
                      </tbody>
                    </table>
                  </div>

                  <div className="results-panel">
                    <h3>Comparación de Escenarios</h3>
                    <div className="result-metric">
                      <span className="metric-label">VPN Escenario Base</span>
                      <span className="metric-value font-brand" style={{ fontSize: "1.4rem" }}>
                        ${vpnProject.toLocaleString("es-MX", { maximumFractionDigits: 2 })}
                      </span>
                    </div>
                    <div className="result-metric">
                      <span className="metric-label">VPN Escenario Estresado</span>
                      <span className={`metric-value ${vpnSens >= 0 ? "text-success" : "text-danger"}`} style={{ fontSize: "1.8rem" }}>
                        ${vpnSens.toLocaleString("es-MX", { maximumFractionDigits: 2 })}
                      </span>
                    </div>
                    <div className="result-metric">
                      <span className="metric-label">TIR Escenario Estresado</span>
                      <span className="metric-value font-brand">{tirSensPercent}%</span>
                    </div>
                    <div className="decision-badge" style={{ backgroundColor: vpnSens >= 0 ? "rgba(16, 185, 129, 0.1)" : "rgba(239, 68, 68, 0.1)", color: vpnSens >= 0 ? "#10b981" : "#ef4444", padding: "12px", borderRadius: "8px", textAlign: "center", fontWeight: "bold", marginTop: "1rem" }}>
                      Dictamen Sensibilidad: {vpnSens >= 0 ? "✅ PROYECTO RESISTENTE" : "⚠️ RIESGOSO BAJO ESTRES"}
                    </div>
                  </div>
                </div>
              </section>
            )}
          </>
        )}

        {/* SECTION: REFERENCIAS */}
        {activeSection === "referencias" && (
          <section className="section-card">
            <div className="section-header">
              <span className="section-badge">{sectionsConfig.referencias.badge}</span>
              <h2>{sectionsConfig.referencias.title}</h2>
            </div>
            <div className="card-content">
              <div className="apa-reference-list">
                <p className="apa-reference-item">
                  Ross, S. A., Westerfield, R. W., &amp; Jordan, B. D. (2018). <em>Fundamentos de finanzas corporativas</em> (11a ed.). McGraw-Hill.
                </p>
                <p className="apa-reference-item">
                  Gitman, L. J., &amp; Zutter, C. J. (2016). <em>Principios de administración financiera</em> (14a ed.). Pearson Educación.
                </p>
                <p className="apa-reference-item">
                  Brealey, R. A., Myers, S. C., &amp; Allen, F. (2015). <em>Principios de finanzas corporativas</em> (11a ed.). McGraw-Hill.
                </p>
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
