import { useState, useEffect, useRef, useCallback } from "react";

// ─── Design Tokens ────────────────────────────────────────────────────────────
const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;1,9..40,300&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --bg-void: #020408;
    --bg-deep: #060c14;
    --bg-surface: #0a1220;
    --bg-glass: rgba(10, 18, 32, 0.6);
    --bg-card: rgba(14, 24, 42, 0.8);
    --neon-cyan: #00e5ff;
    --neon-blue: #2979ff;
    --neon-violet: #7c4dff;
    --neon-green: #00e676;
    --neon-pink: #ff4081;
    --accent-gold: #ffd740;
    --text-primary: #e8f4ff;
    --text-secondary: #7a9cc0;
    --text-muted: #3d5a7a;
    --border-glass: rgba(0, 229, 255, 0.08);
    --border-glow: rgba(0, 229, 255, 0.3);
    --shadow-neon: 0 0 30px rgba(0, 229, 255, 0.15);
    --shadow-deep: 0 24px 80px rgba(0, 0, 0, 0.7);
    --font-display: 'Syne', sans-serif;
    --font-body: 'DM Sans', sans-serif;
    --radius-card: 16px;
    --radius-btn: 8px;
    --transition: 0.25s cubic-bezier(0.4, 0, 0.2, 1);
  }

  html { scroll-behavior: smooth; }

  body {
    font-family: var(--font-body);
    background: var(--bg-void);
    color: var(--text-primary);
    overflow-x: hidden;
    line-height: 1.6;
  }

  /* ── Scrollbar ── */
  ::-webkit-scrollbar { width: 4px; }
  ::-webkit-scrollbar-track { background: var(--bg-deep); }
  ::-webkit-scrollbar-thumb { background: var(--neon-cyan); border-radius: 2px; }

  /* ── Noise Overlay ── */
  body::before {
    content: '';
    position: fixed; inset: 0;
    background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='0.04'/%3E%3C/svg%3E");
    pointer-events: none; z-index: 9999; opacity: 0.4;
  }

  /* ── Animations ── */
  @keyframes fadeUp { from { opacity: 0; transform: translateY(32px); } to { opacity: 1; transform: none; } }
  @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
  @keyframes pulse-glow { 0%, 100% { box-shadow: 0 0 20px rgba(0,229,255,0.2); } 50% { box-shadow: 0 0 40px rgba(0,229,255,0.5), 0 0 80px rgba(0,229,255,0.2); } }
  @keyframes scan-line { 0% { transform: translateY(-100%); } 100% { transform: translateY(100vh); } }
  @keyframes orbit { from { transform: rotate(0deg) translateX(140px) rotate(0deg); } to { transform: rotate(360deg) translateX(140px) rotate(-360deg); } }
  @keyframes float { 0%,100% { transform: translateY(0px); } 50% { transform: translateY(-12px); } }
  @keyframes shimmer { 0% { background-position: -200% center; } 100% { background-position: 200% center; } }
  @keyframes progress-fill { from { width: 0%; } to { width: var(--progress); } }
  @keyframes spin { to { transform: rotate(360deg); } }
  @keyframes blink { 0%,100% { opacity: 1; } 50% { opacity: 0; } }
  @keyframes grid-move { 0% { transform: translateY(0); } 100% { transform: translateY(60px); } }
  @keyframes border-dance {
    0%,100% { border-color: rgba(0,229,255,0.4); box-shadow: 0 0 20px rgba(0,229,255,0.1); }
    33% { border-color: rgba(124,77,255,0.4); box-shadow: 0 0 20px rgba(124,77,255,0.1); }
    66% { border-color: rgba(41,121,255,0.4); box-shadow: 0 0 20px rgba(41,121,255,0.1); }
  }

  /* ── Glass Card ── */
  .glass {
    background: var(--bg-card);
    backdrop-filter: blur(20px) saturate(1.8);
    border: 1px solid var(--border-glass);
    border-radius: var(--radius-card);
  }
  .glass:hover { border-color: var(--border-glow); box-shadow: var(--shadow-neon); transition: var(--transition); }

  /* ── Neon Button ── */
  .btn-neon {
    display: inline-flex; align-items: center; gap: 8px;
    padding: 12px 28px; border-radius: var(--radius-btn);
    font-family: var(--font-display); font-weight: 600; font-size: 14px;
    letter-spacing: 0.05em; text-transform: uppercase;
    cursor: pointer; transition: var(--transition);
    position: relative; overflow: hidden;
    background: transparent;
    border: 1.5px solid var(--neon-cyan);
    color: var(--neon-cyan);
    animation: border-dance 4s linear infinite;
  }
  .btn-neon::before {
    content: '';
    position: absolute; inset: 0;
    background: linear-gradient(135deg, rgba(0,229,255,0.1), transparent);
    opacity: 0; transition: var(--transition);
  }
  .btn-neon:hover::before { opacity: 1; }
  .btn-neon:hover { transform: translateY(-2px); box-shadow: 0 8px 32px rgba(0,229,255,0.3); }

  .btn-solid {
    display: inline-flex; align-items: center; gap: 8px;
    padding: 14px 32px; border-radius: var(--radius-btn);
    font-family: var(--font-display); font-weight: 700; font-size: 14px;
    letter-spacing: 0.06em; text-transform: uppercase;
    cursor: pointer; transition: var(--transition);
    border: none;
    background: linear-gradient(135deg, var(--neon-cyan) 0%, var(--neon-blue) 100%);
    color: #000;
    box-shadow: 0 4px 24px rgba(0,229,255,0.3);
  }
  .btn-solid:hover { transform: translateY(-2px); box-shadow: 0 8px 40px rgba(0,229,255,0.5); }

  .btn-premium {
    background: linear-gradient(135deg, #ffd740 0%, #ff6d00 100%);
    color: #000; box-shadow: 0 4px 24px rgba(255,215,64,0.3);
  }
  .btn-premium:hover { box-shadow: 0 8px 40px rgba(255,215,64,0.5); }

  /* ── Tag ── */
  .tag {
    display: inline-flex; align-items: center; gap: 6px;
    padding: 4px 12px; border-radius: 100px;
    font-size: 11px; font-weight: 600; letter-spacing: 0.1em; text-transform: uppercase;
    border: 1px solid;
  }
  .tag-cyan { border-color: rgba(0,229,255,0.4); color: var(--neon-cyan); background: rgba(0,229,255,0.05); }
  .tag-gold { border-color: rgba(255,215,64,0.4); color: var(--accent-gold); background: rgba(255,215,64,0.05); }
  .tag-green { border-color: rgba(0,230,118,0.4); color: var(--neon-green); background: rgba(0,230,118,0.05); }

  /* ── Nav ── */
  .nav {
    position: fixed; top: 0; left: 0; right: 0; z-index: 100;
    display: flex; align-items: center; justify-content: space-between;
    padding: 16px 48px;
    background: rgba(2, 4, 8, 0.7);
    backdrop-filter: blur(24px);
    border-bottom: 1px solid var(--border-glass);
    transition: var(--transition);
  }
  .nav-logo {
    font-family: var(--font-display); font-weight: 800; font-size: 20px;
    background: linear-gradient(135deg, var(--neon-cyan), var(--neon-blue));
    -webkit-background-clip: text; -webkit-text-fill-color: transparent;
    letter-spacing: -0.02em;
  }
  .nav-links { display: flex; gap: 32px; }
  .nav-link {
    font-size: 13px; font-weight: 500; color: var(--text-secondary);
    text-decoration: none; cursor: pointer; transition: var(--transition);
    letter-spacing: 0.04em;
  }
  .nav-link:hover { color: var(--neon-cyan); }
  .nav-actions { display: flex; gap: 12px; align-items: center; }

  /* ── Hero ── */
  .hero {
    min-height: 100vh; display: flex; align-items: center; justify-content: center;
    position: relative; overflow: hidden;
    padding: 120px 24px 80px;
  }
  .hero-bg {
    position: absolute; inset: 0;
    background: radial-gradient(ellipse 80% 50% at 50% -10%, rgba(0,229,255,0.08) 0%, transparent 70%),
                radial-gradient(ellipse 60% 40% at 80% 70%, rgba(124,77,255,0.06) 0%, transparent 70%),
                radial-gradient(ellipse 40% 60% at 20% 80%, rgba(41,121,255,0.05) 0%, transparent 70%);
  }
  .hero-grid {
    position: absolute; inset: 0; overflow: hidden;
    background-image: linear-gradient(rgba(0,229,255,0.03) 1px, transparent 1px),
                      linear-gradient(90deg, rgba(0,229,255,0.03) 1px, transparent 1px);
    background-size: 60px 60px;
    animation: grid-move 8s linear infinite;
    mask-image: radial-gradient(ellipse at center, black 30%, transparent 80%);
  }
  .hero-content { position: relative; text-align: center; max-width: 860px; animation: fadeUp 0.8s ease both; }
  .hero-eyebrow { margin-bottom: 24px; }
  .hero-title {
    font-family: var(--font-display); font-weight: 800;
    font-size: clamp(40px, 7vw, 80px); line-height: 1.05;
    letter-spacing: -0.03em; margin-bottom: 24px;
  }
  .gradient-text {
    background: linear-gradient(135deg, var(--neon-cyan) 0%, var(--neon-blue) 50%, var(--neon-violet) 100%);
    -webkit-background-clip: text; -webkit-text-fill-color: transparent;
    background-size: 200% auto; animation: shimmer 4s linear infinite;
  }
  .hero-sub {
    font-size: clamp(16px, 2.5vw, 20px); color: var(--text-secondary);
    max-width: 540px; margin: 0 auto 40px; font-weight: 300; line-height: 1.7;
  }
  .hero-actions { display: flex; gap: 16px; justify-content: center; flex-wrap: wrap; }
  .hero-stats { display: flex; gap: 48px; justify-content: center; margin-top: 64px; flex-wrap: wrap; }
  .stat { text-align: center; }
  .stat-val { font-family: var(--font-display); font-size: 32px; font-weight: 800; color: var(--neon-cyan); }
  .stat-label { font-size: 12px; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.1em; margin-top: 4px; }

  /* ── Section ── */
  .section { padding: 100px 24px; max-width: 1200px; margin: 0 auto; }
  .section-tag { text-align: center; margin-bottom: 16px; }
  .section-title {
    font-family: var(--font-display); font-size: clamp(28px, 4vw, 48px);
    font-weight: 800; letter-spacing: -0.02em; text-align: center; margin-bottom: 16px;
  }
  .section-sub { color: var(--text-secondary); text-align: center; max-width: 520px; margin: 0 auto 64px; line-height: 1.7; }

  /* ── Features Grid ── */
  .features-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 24px; }
  .feature-card {
    padding: 32px; cursor: default;
    animation: fadeUp 0.6s ease both;
    transition: transform var(--transition);
  }
  .feature-card:hover { transform: translateY(-4px); }
  .feature-icon {
    width: 48px; height: 48px; border-radius: 12px;
    display: flex; align-items: center; justify-content: center;
    font-size: 22px; margin-bottom: 20px;
    border: 1px solid;
  }
  .feature-icon-cyan { border-color: rgba(0,229,255,0.3); background: rgba(0,229,255,0.08); }
  .feature-icon-violet { border-color: rgba(124,77,255,0.3); background: rgba(124,77,255,0.08); }
  .feature-icon-gold { border-color: rgba(255,215,64,0.3); background: rgba(255,215,64,0.08); }
  .feature-icon-green { border-color: rgba(0,230,118,0.3); background: rgba(0,230,118,0.08); }
  .feature-icon-blue { border-color: rgba(41,121,255,0.3); background: rgba(41,121,255,0.08); }
  .feature-icon-pink { border-color: rgba(255,64,129,0.3); background: rgba(255,64,129,0.08); }
  .feature-name { font-family: var(--font-display); font-weight: 700; font-size: 17px; margin-bottom: 10px; }
  .feature-desc { color: var(--text-secondary); font-size: 14px; line-height: 1.7; }

  /* ── Pricing ── */
  .pricing-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 24px; max-width: 820px; margin: 0 auto; }
  .plan-card { padding: 36px; position: relative; overflow: hidden; }
  .plan-card-premium {
    border-color: rgba(255,215,64,0.3);
    background: linear-gradient(135deg, rgba(14,24,42,0.9), rgba(26,14,54,0.9));
  }
  .plan-card-premium::before {
    content: '';
    position: absolute; top: 0; left: 0; right: 0; height: 2px;
    background: linear-gradient(90deg, var(--accent-gold), #ff6d00);
  }
  .plan-badge {
    position: absolute; top: 20px; right: 20px;
    background: linear-gradient(135deg, #ffd740, #ff6d00);
    color: #000; font-size: 10px; font-weight: 700;
    padding: 4px 10px; border-radius: 100px; letter-spacing: 0.08em;
    text-transform: uppercase;
  }
  .plan-name { font-family: var(--font-display); font-size: 13px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.1em; color: var(--text-secondary); margin-bottom: 12px; }
  .plan-price { font-family: var(--font-display); font-size: 48px; font-weight: 800; letter-spacing: -0.03em; margin-bottom: 4px; }
  .plan-price-sub { font-size: 13px; color: var(--text-muted); margin-bottom: 28px; }
  .plan-divider { height: 1px; background: var(--border-glass); margin: 24px 0; }
  .plan-feature { display: flex; gap: 10px; align-items: flex-start; margin-bottom: 12px; font-size: 14px; color: var(--text-secondary); }
  .plan-check { color: var(--neon-green); font-size: 14px; flex-shrink: 0; margin-top: 2px; }
  .plan-x { color: var(--text-muted); flex-shrink: 0; margin-top: 2px; }

  /* ── Upload Dashboard ── */
  .upload-zone {
    border: 2px dashed rgba(0,229,255,0.2);
    border-radius: var(--radius-card);
    padding: 60px 40px;
    text-align: center; cursor: pointer;
    transition: var(--transition);
    position: relative; overflow: hidden;
    background: rgba(0,229,255,0.02);
    animation: border-dance 6s linear infinite;
  }
  .upload-zone:hover, .upload-zone.drag-over {
    border-color: var(--neon-cyan);
    background: rgba(0,229,255,0.05);
    box-shadow: inset 0 0 40px rgba(0,229,255,0.05);
  }
  .upload-icon { font-size: 48px; margin-bottom: 16px; animation: float 3s ease-in-out infinite; }
  .upload-title { font-family: var(--font-display); font-size: 20px; font-weight: 700; margin-bottom: 8px; }
  .upload-sub { color: var(--text-secondary); font-size: 14px; margin-bottom: 20px; }
  .upload-formats { display: flex; gap: 8px; justify-content: center; flex-wrap: wrap; }

  /* ── Progress ── */
  .progress-bar {
    height: 4px; background: rgba(255,255,255,0.05);
    border-radius: 100px; overflow: hidden; position: relative;
  }
  .progress-fill {
    height: 100%; border-radius: 100px;
    background: linear-gradient(90deg, var(--neon-cyan), var(--neon-blue), var(--neon-violet));
    background-size: 200% 100%;
    animation: shimmer 2s linear infinite;
    transition: width 0.3s ease;
  }

  /* ── Before/After Preview ── */
  .preview-container { position: relative; overflow: hidden; border-radius: var(--radius-card); aspect-ratio: 16/9; background: #0a1220; }
  .preview-slider { position: absolute; top: 0; bottom: 0; left: 50%; width: 2px; background: var(--neon-cyan); cursor: ew-resize; z-index: 10; }
  .preview-slider::before {
    content: '◁▷'; position: absolute; top: 50%; left: 50%;
    transform: translate(-50%, -50%);
    background: var(--neon-cyan); color: #000;
    padding: 8px 12px; border-radius: 100px; font-size: 12px; font-weight: 700;
    white-space: nowrap;
  }
  .preview-label {
    position: absolute; top: 16px; padding: 4px 12px; border-radius: 6px;
    font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em;
    background: rgba(0,0,0,0.6); backdrop-filter: blur(8px);
  }

  /* ── Mode Toggle ── */
  .mode-toggle { display: flex; background: rgba(255,255,255,0.04); border-radius: 10px; padding: 4px; gap: 4px; }
  .mode-btn {
    flex: 1; padding: 10px 20px; border-radius: 7px; border: none;
    font-family: var(--font-display); font-size: 13px; font-weight: 600;
    cursor: pointer; transition: var(--transition); letter-spacing: 0.04em;
    color: var(--text-secondary); background: transparent;
  }
  .mode-btn.active { background: var(--bg-surface); color: var(--text-primary); box-shadow: 0 2px 12px rgba(0,0,0,0.4); }
  .mode-btn.active.premium { color: var(--accent-gold); }

  /* ── Settings Panel ── */
  .settings-row { display: flex; align-items: center; justify-content: space-between; padding: 14px 0; border-bottom: 1px solid var(--border-glass); }
  .settings-label { font-size: 14px; color: var(--text-secondary); }
  .settings-value { font-family: var(--font-display); font-size: 13px; font-weight: 600; color: var(--text-primary); }

  /* ── Select ── */
  .custom-select {
    background: rgba(255,255,255,0.04); border: 1px solid var(--border-glass);
    border-radius: 8px; color: var(--text-primary); padding: 8px 12px;
    font-family: var(--font-body); font-size: 13px; cursor: pointer;
    outline: none; transition: var(--transition);
  }
  .custom-select:focus { border-color: var(--neon-cyan); }

  /* ── Toast ── */
  .toast {
    position: fixed; bottom: 32px; right: 32px; z-index: 9000;
    padding: 14px 20px; border-radius: 10px;
    background: var(--bg-card); backdrop-filter: blur(20px);
    border: 1px solid var(--border-glass);
    box-shadow: var(--shadow-deep);
    font-size: 14px; animation: fadeUp 0.4s ease;
    display: flex; align-items: center; gap: 10px;
  }

  /* ── Footer ── */
  .footer {
    border-top: 1px solid var(--border-glass);
    padding: 48px 48px 32px;
    background: rgba(2,4,8,0.8);
  }
  .footer-grid { display: grid; grid-template-columns: 2fr 1fr 1fr 1fr; gap: 48px; margin-bottom: 48px; }
  .footer-logo { font-family: var(--font-display); font-size: 22px; font-weight: 800; background: linear-gradient(135deg, var(--neon-cyan), var(--neon-blue)); -webkit-background-clip: text; -webkit-text-fill-color: transparent; margin-bottom: 12px; }
  .footer-desc { font-size: 14px; color: var(--text-muted); line-height: 1.7; max-width: 260px; }
  .footer-col-title { font-family: var(--font-display); font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.12em; color: var(--text-muted); margin-bottom: 16px; }
  .footer-link { display: block; font-size: 14px; color: var(--text-secondary); text-decoration: none; margin-bottom: 10px; cursor: pointer; transition: var(--transition); }
  .footer-link:hover { color: var(--neon-cyan); }
  .footer-bottom { display: flex; align-items: center; justify-content: space-between; padding-top: 24px; border-top: 1px solid var(--border-glass); }
  .footer-copy { font-size: 13px; color: var(--text-muted); }

  /* ── Responsive ── */
  @media (max-width: 768px) {
    .nav { padding: 14px 20px; }
    .nav-links { display: none; }
    .hero { padding: 100px 20px 60px; }
    .hero-stats { gap: 24px; }
    .section { padding: 60px 20px; }
    .features-grid { grid-template-columns: 1fr; }
    .footer-grid { grid-template-columns: 1fr 1fr; gap: 32px; }
    .footer { padding: 40px 20px 24px; }
    .footer-bottom { flex-direction: column; gap: 12px; text-align: center; }
  }

  /* ── Spinning Loader ── */
  .spinner {
    width: 20px; height: 20px; border-radius: 50%;
    border: 2px solid rgba(0,229,255,0.2);
    border-top-color: var(--neon-cyan);
    animation: spin 0.8s linear infinite;
  }

  /* ── Glow Orb ── */
  .glow-orb {
    position: absolute; border-radius: 50%;
    filter: blur(80px); pointer-events: none;
  }

  /* ── Step Indicator ── */
  .step-row { display: flex; gap: 0; margin-bottom: 32px; }
  .step-item { flex: 1; display: flex; flex-direction: column; align-items: center; position: relative; }
  .step-item:not(:last-child)::after {
    content: ''; position: absolute; top: 16px; left: 50%; width: 100%; height: 1px;
    background: var(--border-glass);
  }
  .step-dot {
    width: 32px; height: 32px; border-radius: 50%; display: flex; align-items: center; justify-content: center;
    font-size: 13px; font-weight: 700; font-family: var(--font-display); z-index: 1;
    border: 1.5px solid var(--border-glass); background: var(--bg-surface); margin-bottom: 8px;
    transition: var(--transition);
  }
  .step-dot.active { border-color: var(--neon-cyan); color: var(--neon-cyan); box-shadow: 0 0 16px rgba(0,229,255,0.3); }
  .step-dot.done { border-color: var(--neon-green); background: rgba(0,230,118,0.15); color: var(--neon-green); }
  .step-label { font-size: 11px; color: var(--text-muted); text-align: center; text-transform: uppercase; letter-spacing: 0.06em; }

  /* Processing mock visualization */
  .frame-grid { display: grid; grid-template-columns: repeat(8, 1fr); gap: 4px; }
  .frame-cell {
    aspect-ratio: 16/9; border-radius: 4px; background: var(--bg-surface);
    border: 1px solid var(--border-glass); transition: all 0.3s ease;
    position: relative; overflow: hidden;
  }
  .frame-cell.processing { border-color: rgba(0,229,255,0.4); }
  .frame-cell.processing::after {
    content: ''; position: absolute; inset: 0;
    background: linear-gradient(135deg, rgba(0,229,255,0.1), rgba(124,77,255,0.1));
    animation: pulse-glow 1.5s ease infinite;
  }
  .frame-cell.done { border-color: rgba(0,230,118,0.4); background: rgba(0,230,118,0.05); }

  /* Legal disclaimer */
  .legal-box {
    background: rgba(255,64,129,0.05); border: 1px solid rgba(255,64,129,0.2);
    border-radius: 10px; padding: 14px 18px;
    display: flex; gap: 10px; align-items: flex-start;
    font-size: 13px; color: var(--text-secondary); line-height: 1.6;
  }
`;

// ─── Icons (inline SVG as text) ────────────────────────────────────────────────
const Icon = ({ name, size = 16, color = "currentColor" }) => {
  const icons = {
    upload: "M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M17 8l-5-5-5 5M12 3v12",
    sparkles: "M12 3l1.88 5.88H20l-4.94 3.59 1.88 5.88L12 15l-4.94 3.35 1.88-5.88L4 8.88h6.12L12 3z",
    zap: "M13 2L3 14h9l-1 8 10-12h-9l1-8z",
    shield: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z",
    film: "M7 4v16M17 4v16M3 8h4m10 0h4M3 16h4m10 0h4M4 20h16a1 1 0 001-1V5a1 1 0 00-1-1H4a1 1 0 00-1 1v14a1 1 0 001 1z",
    eye: "M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8zM12 9a3 3 0 100 6 3 3 0 000-6z",
    check: "M20 6L9 17l-5-5",
    x: "M18 6L6 18M6 6l12 12",
    arrow: "M5 12h14M12 5l7 7-7 7",
    cpu: "M9 3H5a2 2 0 00-2 2v4m6-6h10a2 2 0 012 2v4M9 3v18m0 0h10a2 2 0 002-2V9M9 21H5a2 2 0 01-2-2V9m0 0h18",
    layers: "M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5",
    star: "M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z",
    users: "M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2M9 7a4 4 0 100 8 4 4 0 000-8zM23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75",
    lock: "M19 11H5a2 2 0 00-2 2v7a2 2 0 002 2h14a2 2 0 002-2v-7a2 2 0 00-2-2zM7 11V7a5 5 0 0110 0v4",
    warning: "M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0zM12 9v4M12 17h.01",
    video: "M23 7l-7 5 7 5V7zM14 5H3a2 2 0 00-2 2v10a2 2 0 002 2h11a2 2 0 002-2V7a2 2 0 00-2-2z",
    refresh: "M23 4v6h-6M1 20v-6h6M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15",
    wand: "M15 4V2m0 2v2m0-2h-2m2 0h2M3 14l9 9M12.5 8.5l5 5-2 2L9 8.5l3.5-3.5L15 7l-2.5 1.5z",
    download: "M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3",
    settings: "M12 15a3 3 0 100-6 3 3 0 000 6zM19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-2 2 2 2 0 01-2-2v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83 0 2 2 0 010-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 01-2-2 2 2 0 012-2h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 010-2.83 2 2 0 012.83 0l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 012-2 2 2 0 012 2v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 0 2 2 0 010 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 012 2 2 2 0 01-2 2h-.09a1.65 1.65 0 00-1.51 1z",
  };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d={icons[name] || icons.star} />
    </svg>
  );
};

// ─── Data ─────────────────────────────────────────────────────────────────────
const FEATURES = [
  { icon: "🔍", iconClass: "feature-icon-cyan", name: "Smart Watermark Detection", desc: "AI-powered computer vision automatically identifies and maps watermark regions, logos, and overlaid text across every frame." },
  { icon: "🧬", iconClass: "feature-icon-violet", name: "AI Frame Reconstruction", desc: "Premium inpainting pipeline rebuilds missing pixels from surrounding context — completely invisible removal with natural textures." },
  { icon: "⚡", iconClass: "feature-icon-gold", name: "GPU-Accelerated Processing", desc: "Leverage your GPU for blazing-fast frame-by-frame processing. Queue system ensures priority rendering for premium users." },
  { icon: "🎞️", iconClass: "feature-icon-blue", name: "Frame Interpolation", desc: "Smooth output to higher FPS using AI motion estimation. Get buttery 60fps even from 24fps source footage." },
  { icon: "🌈", iconClass: "feature-icon-green", name: "Color & HDR Enhancement", desc: "Intelligent color correction, noise reduction, and HDR-like tone mapping to bring cinematic quality to every frame." },
  { icon: "🔒", iconClass: "feature-icon-pink", name: "Authorized Content Only", desc: "Built-in compliance layer ensures the tool is used exclusively for creator-owned or licensed AI-generated content restoration." },
];

const FREE_FEATURES = [
  { text: "Upload & detect watermark areas", ok: true },
  { text: "Blur-based watermark removal", ok: true },
  { text: "Export at 720p", ok: true },
  { text: "Before/After preview", ok: true },
  { text: "Drag-and-drop upload", ok: true },
  { text: "AI inpainting reconstruction", ok: false },
  { text: "1080p / 2K / 4K export", ok: false },
  { text: "Multi-watermark support", ok: false },
];

const PREMIUM_FEATURES = [
  { text: "Intelligent AI inpainting (no blur)", ok: true },
  { text: "AI frame-by-frame reconstruction", ok: true },
  { text: "Export at 1080p / 2K / 4K", ok: true },
  { text: "Multi-watermark support", ok: true },
  { text: "Frame interpolation (up to 60fps)", ok: true },
  { text: "AI video enhancement & upscale", ok: true },
  { text: "Noise reduction & color grading", ok: true },
  { text: "Priority processing queue", ok: true },
];

const PROCESS_STEPS = ["Upload", "Detect", "Clean", "Export"];

// ─── Components ───────────────────────────────────────────────────────────────
const NavBar = ({ page, setPage }) => (
  <nav className="nav">
    <div className="nav-logo" onClick={() => setPage("home")} style={{ cursor: "pointer" }}>CleanFrame<span style={{ color: "#7c4dff" }}>AI</span></div>
    <div className="nav-links">
      {["Features", "Pricing"].map(l => (
        <span key={l} className="nav-link" onClick={() => setPage(l.toLowerCase())}>{l}</span>
      ))}
      <span className="nav-link" onClick={() => setPage("dashboard")}>Dashboard</span>
    </div>
    <div className="nav-actions">
      <button className="btn-neon" style={{ padding: "9px 18px", fontSize: "12px" }} onClick={() => setPage("login")}>Sign In</button>
      <button className="btn-solid" style={{ padding: "9px 18px", fontSize: "12px" }} onClick={() => setPage("dashboard")}>Try Free</button>
    </div>
  </nav>
);

const HeroSection = ({ setPage }) => {
  const [count, setCount] = useState({ videos: 0, frames: 0, users: 0 });
  useEffect(() => {
    const targets = { videos: 2400000, frames: 847000000, users: 18000 };
    const dur = 1800;
    const start = Date.now();
    const tick = () => {
      const p = Math.min((Date.now() - start) / dur, 1);
      const ease = 1 - Math.pow(1 - p, 3);
      setCount({ videos: Math.floor(targets.videos * ease), frames: Math.floor(targets.frames * ease), users: Math.floor(targets.users * ease) });
      if (p < 1) requestAnimationFrame(tick);
    };
    setTimeout(() => requestAnimationFrame(tick), 400);
  }, []);

  const fmt = n => n >= 1000000 ? (n / 1000000).toFixed(1) + "M+" : n >= 1000 ? (n / 1000).toFixed(0) + "K+" : n + "+";

  return (
    <div className="hero">
      <div className="hero-bg" />
      <div className="hero-grid" />
      <div className="glow-orb" style={{ width: 600, height: 600, top: -200, left: -200, background: "rgba(0,229,255,0.04)" }} />
      <div className="glow-orb" style={{ width: 400, height: 400, bottom: -100, right: -100, background: "rgba(124,77,255,0.05)" }} />
      <div className="hero-content">
        <div className="hero-eyebrow">
          <span className="tag tag-cyan">⚡ AI-Powered Video Restoration</span>
        </div>
        <h1 className="hero-title">
          Remove Watermarks<br />
          <span className="gradient-text">Invisibly. Intelligently.</span>
        </h1>
        <p className="hero-sub">
          CleanFrame AI uses advanced inpainting and frame reconstruction to cleanly remove watermarks from your creator-owned AI-generated videos — frame by frame, pixel by pixel.
        </p>
        <div className="hero-actions">
          <button className="btn-solid" style={{ padding: "16px 36px", fontSize: "15px" }} onClick={() => setPage("dashboard")}>
            <Icon name="zap" size={18} /> Start Free
          </button>
          <button className="btn-neon" style={{ padding: "16px 36px", fontSize: "15px" }} onClick={() => setPage("pricing")}>
            View Pricing <Icon name="arrow" size={16} />
          </button>
        </div>
        <div className="hero-stats">
          {[
            { val: fmt(count.videos), label: "Videos Processed" },
            { val: fmt(count.frames), label: "Frames Cleaned" },
            { val: fmt(count.users), label: "Active Creators" },
            { val: "99.4%", label: "Detection Accuracy" },
          ].map(s => (
            <div className="stat" key={s.label}>
              <div className="stat-val">{s.val}</div>
              <div className="stat-label">{s.label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const FeaturesSection = () => (
  <div style={{ background: "linear-gradient(180deg, var(--bg-void), var(--bg-deep))", padding: "0 0 20px" }}>
    <div className="section">
      <div className="section-tag"><span className="tag tag-violet">✦ Core Features</span></div>
      <h2 className="section-title">Professional-Grade <span className="gradient-text">AI Toolkit</span></h2>
      <p className="section-sub">Every feature engineered for content creators who need cinema-quality output from their AI-generated video workflows.</p>
      <div className="features-grid">
        {FEATURES.map((f, i) => (
          <div className="glass feature-card" key={i} style={{ animationDelay: `${i * 0.1}s` }}>
            <div className={`feature-icon ${f.iconClass}`}>{f.icon}</div>
            <div className="feature-name">{f.name}</div>
            <div className="feature-desc">{f.desc}</div>
          </div>
        ))}
      </div>
    </div>
  </div>
);

const PricingSection = ({ setPage }) => (
  <div style={{ padding: "0 0 20px" }}>
    <div className="section">
      <div className="section-tag"><span className="tag tag-gold">💎 Pricing</span></div>
      <h2 className="section-title">Simple, <span className="gradient-text">Creator-First</span> Pricing</h2>
      <p className="section-sub">Start free with essential tools. Upgrade to Premium for full AI power at just $4/month.</p>
      <div className="pricing-grid">
        {/* Free */}
        <div className="glass plan-card">
          <div className="plan-name">Free</div>
          <div className="plan-price">$0</div>
          <div className="plan-price-sub">Forever free — no credit card</div>
          <button className="btn-neon" style={{ width: "100%", justifyContent: "center", marginBottom: "8px" }} onClick={() => setPage("dashboard")}>
            Get Started Free
          </button>
          <div className="plan-divider" />
          {FREE_FEATURES.map((f, i) => (
            <div className="plan-feature" key={i}>
              <span className={f.ok ? "plan-check" : "plan-x"}>{f.ok ? "✓" : "✕"}</span>
              <span style={{ color: f.ok ? "var(--text-secondary)" : "var(--text-muted)", textDecoration: f.ok ? "none" : "line-through" }}>{f.text}</span>
            </div>
          ))}
        </div>
        {/* Premium */}
        <div className="glass plan-card plan-card-premium">
          <div className="plan-badge">Most Popular</div>
          <div className="plan-name" style={{ color: "var(--accent-gold)" }}>Premium</div>
          <div className="plan-price"><span className="gradient-text" style={{ background: "linear-gradient(135deg, #ffd740, #ff6d00)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>$4</span></div>
          <div className="plan-price-sub">per month · cancel anytime</div>
          <button className="btn-solid btn-premium" style={{ width: "100%", justifyContent: "center", marginBottom: "8px" }} onClick={() => setPage("dashboard")}>
            <Icon name="star" size={16} /> Upgrade to Premium
          </button>
          <div className="plan-divider" />
          {PREMIUM_FEATURES.map((f, i) => (
            <div className="plan-feature" key={i}>
              <span className="plan-check">✓</span>
              <span>{f.text}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  </div>
);

// ─── Dashboard / Upload ───────────────────────────────────────────────────────
const Dashboard = () => {
  const [mode, setMode] = useState("free"); // free | premium
  const [step, setStep] = useState(0); // 0=upload, 1=settings, 2=processing, 3=done
  const [drag, setDrag] = useState(false);
  const [file, setFile] = useState(null);
  const [progress, setProgress] = useState(0);
  const [framesDone, setFramesDone] = useState(0);
  const [resolution, setResolution] = useState("1080p");
  const [sliderPos, setSliderPos] = useState(50);
  const [toast, setToast] = useState(null);
  const fileRef = useRef();
  const totalFrames = 32;

  const showToast = (msg, type = "info") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleFile = (f) => {
    if (!f) return;
    if (!f.type.startsWith("video/")) return showToast("Please upload a video file.", "error");
    setFile(f);
    setStep(1);
    showToast(`✓ "${f.name}" loaded successfully`, "success");
  };

  const startProcessing = () => {
    setStep(2);
    setProgress(0);
    setFramesDone(0);
    let p = 0, fd = 0;
    const iv = setInterval(() => {
      p += Math.random() * 2.5 + 0.5;
      fd = Math.floor((p / 100) * totalFrames);
      if (p >= 100) { p = 100; fd = totalFrames; clearInterval(iv); setTimeout(() => setStep(3), 600); }
      setProgress(Math.min(p, 100));
      setFramesDone(fd);
    }, 120);
  };

  const reset = () => { setStep(0); setFile(null); setProgress(0); setFramesDone(0); };

  return (
    <div style={{ minHeight: "100vh", paddingTop: "80px", background: "var(--bg-deep)" }}>
      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "40px 24px" }}>

        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "32px", flexWrap: "wrap", gap: "16px" }}>
          <div>
            <h1 style={{ fontFamily: "var(--font-display)", fontSize: "28px", fontWeight: "800", marginBottom: "6px" }}>
              Processing Dashboard
            </h1>
            <p style={{ color: "var(--text-secondary)", fontSize: "14px" }}>Upload your AI-generated video to begin watermark removal</p>
          </div>
          <div className="mode-toggle">
            <button className={`mode-btn ${mode === "free" ? "active" : ""}`} onClick={() => setMode("free")}>Free</button>
            <button className={`mode-btn ${mode === "premium" ? "active premium" : ""}`} onClick={() => setMode("premium")}>⚡ Premium</button>
          </div>
        </div>

        {/* Legal */}
        <div className="legal-box" style={{ marginBottom: "28px" }}>
          <span style={{ fontSize: "16px" }}>⚠️</span>
          <div><strong style={{ color: "var(--text-primary)" }}>Authorized Content Only.</strong> CleanFrame AI is strictly for creator-owned or licensed AI-generated content. Unauthorized removal of third-party watermarks violates our Terms of Service and may be illegal. By using this tool you confirm you hold rights to the content being processed.</div>
        </div>

        {/* Step Indicator */}
        <div className="step-row" style={{ marginBottom: "32px" }}>
          {PROCESS_STEPS.map((s, i) => (
            <div className="step-item" key={s}>
              <div className={`step-dot ${i < step ? "done" : i === step ? "active" : ""}`}>
                {i < step ? "✓" : i + 1}
              </div>
              <div className="step-label">{s}</div>
            </div>
          ))}
        </div>

        {/* ── Step 0: Upload ── */}
        {step === 0 && (
          <div
            className={`upload-zone ${drag ? "drag-over" : ""}`}
            onClick={() => fileRef.current?.click()}
            onDragOver={e => { e.preventDefault(); setDrag(true); }}
            onDragLeave={() => setDrag(false)}
            onDrop={e => { e.preventDefault(); setDrag(false); handleFile(e.dataTransfer.files[0]); }}
          >
            <input ref={fileRef} type="file" accept="video/*" style={{ display: "none" }} onChange={e => handleFile(e.target.files[0])} />
            <div className="upload-icon">🎬</div>
            <div className="upload-title">Drop your video here</div>
            <div className="upload-sub">or click to browse files</div>
            <div className="upload-formats">
              {["MP4", "MOV", "AVI", "MKV", "WEBM"].map(f => <span className="tag tag-cyan" key={f}>{f}</span>)}
            </div>
            <div style={{ marginTop: "24px", color: "var(--text-muted)", fontSize: "13px" }}>Max 4GB · AI-generated content only</div>
          </div>
        )}

        {/* ── Step 1: Settings ── */}
        {step === 1 && file && (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: "24px", alignItems: "start" }}>
            <div className="glass" style={{ padding: "28px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "24px" }}>
                <div style={{ fontSize: "24px" }}>🎬</div>
                <div>
                  <div style={{ fontFamily: "var(--font-display)", fontWeight: "700", marginBottom: "2px" }}>{file.name}</div>
                  <div style={{ color: "var(--text-muted)", fontSize: "13px" }}>{(file.size / 1024 / 1024).toFixed(1)} MB · Ready to process</div>
                </div>
              </div>

              <div style={{ background: "var(--bg-surface)", borderRadius: "10px", padding: "20px", marginBottom: "20px", fontFamily: "monospace", fontSize: "12px", color: "var(--neon-cyan)", lineHeight: "1.8" }}>
                <div>▶ <span style={{ color: "var(--neon-green)" }}>Detection scan</span> → watermark map ready</div>
                <div>▶ <span style={{ color: "var(--neon-cyan)" }}>Regions found:</span> 3 overlay areas</div>
                <div>▶ <span style={{ color: "var(--accent-gold)" }}>Confidence:</span> 96.2%</div>
                <div style={{ opacity: 0.5 }}>▶ Awaiting user confirmation...</div>
              </div>

              <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
                <button className="btn-solid" onClick={startProcessing}>
                  <Icon name="wand" size={16} /> Start Cleaning
                </button>
                <button className="btn-neon" onClick={reset} style={{ padding: "12px 20px", fontSize: "13px" }}>
                  Change File
                </button>
              </div>
            </div>

            {/* Settings Sidebar */}
            <div className="glass" style={{ padding: "24px" }}>
              <div style={{ fontFamily: "var(--font-display)", fontWeight: "700", marginBottom: "20px", fontSize: "15px" }}>Processing Settings</div>

              <div className="settings-row">
                <span className="settings-label">Mode</span>
                <span className="tag tag-cyan">{mode === "premium" ? "⚡ AI Inpaint" : "Blur Mask"}</span>
              </div>

              <div className="settings-row">
                <span className="settings-label">Export Resolution</span>
                {mode === "premium" ? (
                  <select className="custom-select" value={resolution} onChange={e => setResolution(e.target.value)}>
                    <option value="1080p">1080p</option>
                    <option value="2K">2K</option>
                    <option value="4K">4K</option>
                  </select>
                ) : <span className="settings-value">720p</span>}
              </div>

              <div className="settings-row">
                <span className="settings-label">Frame Rate</span>
                <span className="settings-value">{mode === "premium" ? "Up to 60fps" : "Original"}</span>
              </div>

              <div className="settings-row">
                <span className="settings-label">Queue Priority</span>
                <span className="tag" style={{ borderColor: mode === "premium" ? "rgba(255,215,64,0.4)" : "var(--border-glass)", color: mode === "premium" ? "var(--accent-gold)" : "var(--text-muted)" }}>
                  {mode === "premium" ? "⚡ High" : "Standard"}
                </span>
              </div>

              <div className="settings-row" style={{ border: "none" }}>
                <span className="settings-label">Color Enhance</span>
                <span className="settings-value">{mode === "premium" ? "Enabled" : "—"}</span>
              </div>

              {mode === "free" && (
                <div style={{ marginTop: "16px", padding: "12px", borderRadius: "8px", background: "rgba(255,215,64,0.05)", border: "1px solid rgba(255,215,64,0.15)", fontSize: "12px", color: "var(--accent-gold)" }}>
                  💎 Upgrade for AI inpainting, 4K export & more
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── Step 2: Processing ── */}
        {step === 2 && (
          <div className="glass" style={{ padding: "40px" }}>
            <div style={{ textAlign: "center", marginBottom: "36px" }}>
              <div style={{ fontSize: "40px", marginBottom: "12px", animation: "spin 2s linear infinite", display: "inline-block" }}>⚙️</div>
              <h3 style={{ fontFamily: "var(--font-display)", fontSize: "22px", fontWeight: "800", marginBottom: "8px" }}>
                {mode === "premium" ? "AI Inpainting in Progress" : "Applying Blur Mask"}
              </h3>
              <p style={{ color: "var(--text-secondary)", fontSize: "14px" }}>Processing frame by frame — do not close this tab</p>
            </div>

            <div style={{ marginBottom: "24px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px", fontSize: "13px" }}>
                <span style={{ color: "var(--text-secondary)" }}>Frames processed: {framesDone}/{totalFrames}</span>
                <span style={{ fontFamily: "var(--font-display)", color: "var(--neon-cyan)", fontWeight: "700" }}>{progress.toFixed(1)}%</span>
              </div>
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: `${progress}%` }} />
              </div>
            </div>

            <div className="frame-grid" style={{ marginBottom: "24px" }}>
              {Array.from({ length: totalFrames }).map((_, i) => (
                <div
                  key={i}
                  className={`frame-cell ${i < framesDone ? "done" : i === framesDone ? "processing" : ""}`}
                />
              ))}
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "16px" }}>
              {[
                { label: "Watermark Regions", val: "3 detected" },
                { label: "GPU Memory", val: "4.2 GB" },
                { label: "Est. Time Left", val: `${Math.max(0, Math.floor((100 - progress) / 3))}s` },
              ].map(s => (
                <div key={s.label} style={{ textAlign: "center", padding: "14px", background: "var(--bg-surface)", borderRadius: "8px" }}>
                  <div style={{ fontFamily: "var(--font-display)", fontSize: "16px", fontWeight: "700", color: "var(--neon-cyan)", marginBottom: "4px" }}>{s.val}</div>
                  <div style={{ fontSize: "11px", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.08em" }}>{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── Step 3: Done / Preview ── */}
        {step === 3 && (
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "24px", padding: "16px 20px", background: "rgba(0,230,118,0.06)", border: "1px solid rgba(0,230,118,0.2)", borderRadius: "10px" }}>
              <span style={{ fontSize: "22px" }}>✅</span>
              <div>
                <div style={{ fontWeight: "700", marginBottom: "2px" }}>Processing Complete!</div>
                <div style={{ color: "var(--text-secondary)", fontSize: "13px" }}>Watermarks removed from all 32 frames — {resolution} quality</div>
              </div>
              <button className="btn-solid" style={{ marginLeft: "auto", padding: "10px 20px", fontSize: "13px" }}>
                <Icon name="download" size={14} /> Export
              </button>
            </div>

            {/* Before / After Mock */}
            <div className="glass" style={{ padding: "24px", marginBottom: "24px" }}>
              <div style={{ fontFamily: "var(--font-display)", fontWeight: "700", marginBottom: "16px" }}>Before / After Preview — Drag to Compare</div>
              <div className="preview-container" style={{ cursor: "ew-resize" }}
                onMouseMove={e => {
                  const r = e.currentTarget.getBoundingClientRect();
                  setSliderPos(Math.max(5, Math.min(95, ((e.clientX - r.left) / r.width) * 100)));
                }}
              >
                {/* Before (blurred watermark) */}
                <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", background: "linear-gradient(135deg, #0a1824, #050e18)" }}>
                  <div style={{ position: "relative", width: "80%", height: "60%" }}>
                    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(135deg, #1a2a3a, #0d1d2d)", borderRadius: "8px" }} />
                    <div style={{ position: "absolute", top: "10%", right: "5%", padding: "6px 14px", background: "rgba(255,255,255,0.15)", backdropFilter: "blur(12px)", borderRadius: "4px", color: "rgba(255,255,255,0.5)", fontSize: "11px", fontWeight: "700", letterSpacing: "0.1em", filter: "blur(3px)" }}>
                      AI GENERATED · DO NOT COPY
                    </div>
                    <div style={{ position: "absolute", bottom: "8%", left: "50%", transform: "translateX(-50%)", width: "60px", height: "20px", background: "rgba(255,255,255,0.12)", borderRadius: "3px", filter: "blur(4px)" }} />
                  </div>
                </div>
                {/* After (clean) clipped */}
                <div style={{ position: "absolute", inset: 0, clipPath: `inset(0 ${100 - sliderPos}% 0 0)`, display: "flex", alignItems: "center", justifyContent: "center", background: "linear-gradient(135deg, #0e2030, #061420)" }}>
                  <div style={{ position: "relative", width: "80%", height: "60%" }}>
                    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(135deg, #1a3048, #0d2032)", borderRadius: "8px" }} />
                    <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 70% 20%, rgba(0,229,255,0.04), transparent)" }} />
                  </div>
                </div>

                {/* Slider */}
                <div className="preview-slider" style={{ left: `${sliderPos}%` }}>
                  <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)", background: "var(--neon-cyan)", color: "#000", padding: "6px 10px", borderRadius: "100px", fontSize: "11px", fontWeight: "800", whiteSpace: "nowrap" }}>◁ ▷</div>
                </div>

                <span className="preview-label" style={{ left: 12, color: "var(--neon-pink)", border: "1px solid rgba(255,64,129,0.3)" }}>Before</span>
                <span className="preview-label" style={{ right: 12, color: "var(--neon-green)", border: "1px solid rgba(0,230,118,0.3)" }}>After</span>
              </div>
            </div>

            <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
              <button className="btn-solid" style={{ padding: "14px 28px" }}>
                <Icon name="download" size={16} /> Download {mode === "premium" ? resolution : "720p"} MP4
              </button>
              <button className="btn-neon" onClick={reset} style={{ padding: "14px 28px" }}>
                <Icon name="refresh" size={15} /> Process Another Video
              </button>
            </div>
          </div>
        )}
      </div>

      {toast && (
        <div className="toast" style={{ borderColor: toast.type === "error" ? "rgba(255,64,129,0.3)" : toast.type === "success" ? "rgba(0,230,118,0.3)" : "var(--border-glass)" }}>
          {toast.msg}
        </div>
      )}
    </div>
  );
};

// ─── Login Page ───────────────────────────────────────────────────────────────
const LoginPage = ({ setPage }) => {
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");

  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", paddingTop: "80px", background: "var(--bg-deep)", position: "relative" }}>
      <div className="glow-orb" style={{ width: 500, height: 500, top: "10%", left: "10%", background: "rgba(0,229,255,0.04)" }} />
      <div className="glow-orb" style={{ width: 400, height: 400, bottom: "5%", right: "5%", background: "rgba(124,77,255,0.04)" }} />
      <div className="glass" style={{ padding: "48px", width: "100%", maxWidth: "420px", position: "relative", animation: "fadeUp 0.5s ease" }}>
        <div style={{ textAlign: "center", marginBottom: "32px" }}>
          <div style={{ fontFamily: "var(--font-display)", fontSize: "22px", fontWeight: "800", marginBottom: "8px" }}>
            {mode === "login" ? "Welcome back" : "Create account"}
          </div>
          <div style={{ color: "var(--text-secondary)", fontSize: "14px" }}>
            {mode === "login" ? "Sign in to CleanFrame AI" : "Join 18K+ creators today"}
          </div>
        </div>

        <div className="mode-toggle" style={{ marginBottom: "28px" }}>
          <button className={`mode-btn ${mode === "login" ? "active" : ""}`} onClick={() => setMode("login")}>Sign In</button>
          <button className={`mode-btn ${mode === "signup" ? "active" : ""}`} onClick={() => setMode("signup")}>Sign Up</button>
        </div>

        {["Email", "Password"].map(label => (
          <div key={label} style={{ marginBottom: "16px" }}>
            <label style={{ display: "block", fontSize: "12px", fontWeight: "600", color: "var(--text-secondary)", marginBottom: "6px", textTransform: "uppercase", letterSpacing: "0.08em" }}>{label}</label>
            <input
              type={label === "Password" ? "password" : "email"}
              value={label === "Email" ? email : pass}
              onChange={e => label === "Email" ? setEmail(e.target.value) : setPass(e.target.value)}
              placeholder={label === "Email" ? "you@example.com" : "••••••••"}
              style={{ width: "100%", background: "rgba(255,255,255,0.04)", border: "1px solid var(--border-glass)", borderRadius: "8px", padding: "12px 14px", color: "var(--text-primary)", fontSize: "14px", outline: "none", fontFamily: "var(--font-body)", transition: "var(--transition)" }}
              onFocus={e => e.target.style.borderColor = "var(--neon-cyan)"}
              onBlur={e => e.target.style.borderColor = "var(--border-glass)"}
            />
          </div>
        ))}

        <button className="btn-solid" style={{ width: "100%", justifyContent: "center", marginTop: "8px", padding: "14px" }} onClick={() => setPage("dashboard")}>
          {mode === "login" ? "Sign In" : "Create Account"} <Icon name="arrow" size={15} />
        </button>

        <div style={{ textAlign: "center", marginTop: "20px", fontSize: "13px", color: "var(--text-muted)" }}>
          <span onClick={() => setPage("home")} style={{ color: "var(--neon-cyan)", cursor: "pointer" }}>← Back to home</span>
        </div>
      </div>
    </div>
  );
};

// ─── Footer ───────────────────────────────────────────────────────────────────
const Footer = ({ setPage }) => (
  <footer className="footer">
    <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
      <div className="footer-grid">
        <div>
          <div className="footer-logo">CleanFrame<span style={{ color: "#7c4dff" }}>AI</span></div>
          <div className="footer-desc">Professional AI video restoration for creators. Remove watermarks invisibly from your authorized AI-generated content.</div>
        </div>
        {[
          { title: "Product", links: ["Features", "Pricing", "Dashboard", "API"] },
          { title: "Legal", links: ["Terms of Service", "Privacy Policy", "DMCA Policy", "Authorized Use"] },
          { title: "Company", links: ["About", "Blog", "Contact", "Status"] },
        ].map(col => (
          <div key={col.title}>
            <div className="footer-col-title">{col.title}</div>
            {col.links.map(l => <span key={l} className="footer-link">{l}</span>)}
          </div>
        ))}
      </div>
      <div className="footer-bottom">
        <div className="footer-copy">© 2026 CleanFrame AI · All rights reserved · For authorized content only</div>
        <div style={{ display: "flex", gap: "16px" }}>
          {["𝕏", "Discord", "GitHub"].map(s => <span key={s} className="footer-link" style={{ margin: 0 }}>{s}</span>)}
        </div>
      </div>
    </div>
  </footer>
);

// ─── App Shell ────────────────────────────────────────────────────────────────
export default function App() {
  const [page, setPage] = useState("home");

  return (
    <>
      <style>{CSS}</style>
      <NavBar page={page} setPage={setPage} />

      {page === "home" && (
        <>
          <HeroSection setPage={setPage} />
          <FeaturesSection />
          <PricingSection setPage={setPage} />
          <Footer setPage={setPage} />
        </>
      )}
      {page === "features" && (
        <>
          <div style={{ paddingTop: "80px", background: "var(--bg-deep)" }}>
            <FeaturesSection />
          </div>
          <Footer setPage={setPage} />
        </>
      )}
      {page === "pricing" && (
        <>
          <div style={{ paddingTop: "80px", background: "var(--bg-deep)" }}>
            <PricingSection setPage={setPage} />
          </div>
          <Footer setPage={setPage} />
        </>
      )}
      {page === "dashboard" && <Dashboard />}
      {page === "login" && <LoginPage setPage={setPage} />}
    </>
  );
}
