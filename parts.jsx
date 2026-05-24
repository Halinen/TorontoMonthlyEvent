// parts.jsx — UI primitives + sections (with cinematic motion + i18n + real map)

const { useState, useEffect, useMemo, useRef } = React;

/* ─────────────── reveal hook ─────────────── */
function useReveal(opts={}) {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);
  useEffect(()=>{
    const el = ref.current; if (!el) return;
    const io = new IntersectionObserver(([e])=>{
      if (e.isIntersecting) { setSeen(true); io.disconnect(); }
    }, { threshold: opts.threshold ?? .15, rootMargin: opts.rootMargin || "0px 0px -8% 0px" });
    io.observe(el);
    return ()=> io.disconnect();
  }, []);
  return [ref, seen];
}

/* ─────────────── tick counter ─────────────── */
function Tick({ to, dur=1400 }) {
  const [n, setN] = useState(0);
  const [ref, seen] = useReveal();
  useEffect(()=>{
    if (!seen) return;
    const start = performance.now();
    let raf;
    const step = (t)=>{
      const k = Math.min(1, (t - start)/dur);
      const eased = 1 - Math.pow(1-k, 3);
      setN(Math.round(to * eased));
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return ()=> cancelAnimationFrame(raf);
  }, [seen, to, dur]);
  return <span ref={ref} className="tick">{n}</span>;
}

function img(id, w=900){ return `https://images.unsplash.com/photo-${id}?w=${w}&auto=format&fit=crop&q=70`; }

/* ─────────────── Language toggle ─────────────── */

function LangToggle({ lang, setLang }) {
  const isEn = lang === "en";
  return (
    <button
      onClick={() => setLang(isEn ? "cn" : "en")}
      aria-label="Toggle language"
      className="lang-toggle"
      style={{
        appearance: "none", border: "1px solid var(--ink)",
        background: "transparent", color: "var(--ink)",
        font: "inherit", fontFamily: "var(--mono)", fontSize: 11,
        letterSpacing: ".08em", textTransform: "uppercase",
        padding: "5px 10px", cursor: "pointer",
        display: "inline-flex", alignItems: "center", gap: 6,
      }}>
      <span style={{ fontWeight: isEn ? 700 : 400, opacity: isEn ? 1 : .45 }}>EN</span>
      <span style={{ opacity: .35 }}>/</span>
      <span className="cn" style={{ fontWeight: isEn ? 400 : 700, opacity: isEn ? .45 : 1 }}>中文</span>
    </button>
  );
}

/* ─────────────── Masthead / Hero ─────────────── */

function Masthead({ vibe, lang, setLang }) {
  const t = I18N[lang];
  return (
    <header style={{ position:"relative" }}>
      {/* top metadata bar */}
      <div className="mono fade-up topbar" style={{
        display:"flex", justifyContent:"space-between", alignItems:"center", gap: 16,
        padding:"14px 48px", borderBottom:"1px solid var(--ink)",
        opacity:.95, animationDelay:"0ms"
      }}>
        <span>{t.issue}</span>
        <span style={{ flex:1, textAlign:"center" }}>
          NO. <Tick to={EVENTS.length}/> · {t.eventsThisMonth}
        </span>
        <LangToggle lang={lang} setLang={setLang}/>
      </div>

      <div className="wrap" style={{ paddingTop:36, paddingBottom:18 }}>
        {/* eyebrow */}
        <div className="mono fade-up" style={{
          display:"flex", gap:18, alignItems:"baseline",
          animationDelay:"120ms"
        }}>
          <span>{t.eyebrow}</span>
          <span style={{opacity:.5}}>—</span>
          <span className={lang==="cn"?"cn":""}>{t.eyebrowSub}</span>
        </div>

        {/* giant title */}
        <h1 className="title-reveal" style={{
          margin:"18px 0 0", fontFamily:"var(--display)", fontWeight:400,
          fontSize:"clamp(80px, 16vw, 260px)", lineHeight:.84, letterSpacing:"-.01em",
          textTransform:"uppercase", color:"var(--ink)",
          display:"flex", alignItems:"flex-end", gap:"clamp(12px, 2vw, 32px)",
          flexWrap:"wrap",
          animationDelay:"200ms"
        }}>
          <span>TORONTO</span>
          <span style={{ fontFamily:"var(--serif)", fontStyle:"italic",
            fontSize:".34em", fontWeight:400, lineHeight:1, opacity:.8,
            transform:"translateY(-.5em)" }}>
            {t.titleSub}
          </span>
        </h1>

        <h2 className={lang==="cn"?"cn title-reveal":"title-reveal"} style={{
          margin:"6px 0 0", fontWeight: lang==="cn" ? 800 : 400,
          fontFamily: lang==="cn" ? "var(--serif-cn)" : "var(--display)",
          fontSize:"clamp(40px, 8vw, 120px)", lineHeight:.9, letterSpacing:".04em",
          color:"var(--c2)",
          animationDelay:"450ms"
        }}>
          {lang==="cn" ? `${MONTH.cityCn} · ${MONTH.cn}` : `${MONTH.city} · ${MONTH.name}`}
        </h2>

        {/* under-title strip */}
        <div className="fade-up under-title" style={{
          display:"grid", gridTemplateColumns:"1fr auto auto", gap:32,
          alignItems:"end", marginTop:36, paddingBottom:22,
          borderBottom:"1px solid var(--ink)",
          animationDelay:"1500ms",
        }}>
          <p className={lang==="cn"?"cn":""} style={{
            margin:0, fontSize:"clamp(15px,1.4vw,19px)", lineHeight:1.5,
            maxWidth:620, fontStyle: lang==="en" ? "italic" : "normal",
          }}>
            {MONTH.blurb[lang]}
            {lang === "en" && <>
              <br/>
              <span style={{opacity:.5, fontStyle:"normal", fontFamily:"var(--serif-cn)"}}>{MONTH.blurb.cn}</span>
            </>}
          </p>
          <div className="mono" style={{textAlign:"right"}}>
            <div style={{opacity:.5}}>{t.file}</div>
            <div style={{fontSize:18}}>05·26</div>
          </div>
          <div className="mono" style={{textAlign:"right"}}>
            <div style={{opacity:.5}}>{t.vibe}</div>
            <div style={{fontSize:18, textTransform:"uppercase"}}>{vibe}</div>
          </div>
        </div>
      </div>

      <HeroCollage lang={lang}/>
      <CreditsStrip lang={lang}/>
      <style>{`
        @media (max-width: 720px){
          .topbar{ padding-left: 20px !important; padding-right: 20px !important; flex-wrap: wrap; gap: 8px !important; }
          .under-title{ grid-template-columns: 1fr !important; gap: 16px !important; }
        }
      `}</style>
    </header>
  );
}

function HeroCollage({ lang }) {
  const t = I18N[lang];
  const F = ({ src, w, h, top, left, rot=0, label, n, accent, drift, delay }) => (
    <div className={`hero-frame drift-${drift}`} style={{
      position:"absolute", top, left, width:w, height:h,
      "--rot": `${rot}deg`,
      animationDelay: `${delay}ms, ${1200+delay}ms`,
    }}>
      <div style={{
        width:"100%", height:"100%",
        background:`url(${src}) center/cover, ${accent||"#222"}`,
        boxShadow:"0 24px 50px -20px rgba(0,0,0,.45), 0 2px 0 rgba(0,0,0,.3)",
        outline:"6px solid var(--paper)",
        outlineOffset:"-6px",
        filter:"saturate(.92) contrast(1.05)",
      }}/>
      <div className="mono" style={{
        position:"absolute", left:0, right:0, top:"calc(100% + 6px)",
        display:"flex", justifyContent:"space-between",
        color:"var(--ink)", opacity:.7,
        fontSize: 10,
      }}>
        <span style={{maxWidth:"75%", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap"}}>{label}</span>
        <span>{n}</span>
      </div>
    </div>
  );

  // Pull a few real events for the hero collage so the photos relate to actual items.
  const total = EVENTS.length;
  const heroFrames = [
    { ev: EVENTS[8], top:"6%",  left:"2%",  w:"38%", h:"62%", rot:-3.2, drift:1, delay:1700 }, // Doors Open / skyline
    { ev: EVENTS[4], top:"22%", left:"40%", w:"28%", h:"46%", rot:1.8,  drift:2, delay:1850 }, // Distillery
    { ev: EVENTS[2], top:"2%",  left:"62%", w:"24%", h:"38%", rot:-1.2, drift:3, delay:2000 }, // Cherry blossoms
    { ev: EVENTS[0], top:"56%", left:"46%", w:"22%", h:"32%", rot:4,    drift:1, delay:2150 }, // Hot Docs
    { ev: EVENTS[13], top:"48%", left:"72%", w:"26%", h:"40%", rot:-2.4, drift:2, delay:2300 }, // Kensington
  ];

  return (
    <div className="wrap" style={{ position:"relative", height:"min(720px, 70vw)", marginTop:18 }}>
      {heroFrames.map((f, i)=>(
        <F key={i} src={f.ev.img} w={f.w} h={f.h} top={f.top} left={f.left}
           rot={f.rot} drift={f.drift} delay={f.delay}
           label={`${String(i+1).padStart(2,"0")} · ${lang==="cn" ? f.ev.titleCn : f.ev.title}`}
           n={`${String(i+1).padStart(2,"0")}/${String(total).padStart(2,"0")}`}/>
      ))}

      <div className="fade-up" style={{
        position:"absolute", left:"3%", bottom:"4%",
        maxWidth:520, animationDelay:"2400ms",
        background:"rgba(245, 236, 220, .72)", padding:"14px 16px",
        backdropFilter:"blur(2px)",
      }}>
        <div className="mono" style={{opacity:.6, marginBottom:6}}>
          {t.editorNote}{lang==="en" ? " / 编辑笔记" : ""}
        </div>
        <p className={lang==="cn"?"cn":""} style={{
          margin:0, fontFamily: lang==="cn" ? "var(--serif-cn)" : "var(--serif)",
          fontStyle: lang==="en" ? "italic" : "normal",
          fontSize:"clamp(18px,1.8vw,26px)", lineHeight:1.35,
        }}>
          {t.editorNoteText}
        </p>
        <div className="mono" style={{marginTop:10, opacity:.55}}>{t.editorSig}</div>
      </div>
    </div>
  );
}

/* ─────────────── Static credits strip ─────────────── */
function CreditsStrip({ lang }){
  const credits = lang === "en" ? [
    ["DIRECTED BY", "THE CITY"],
    ["FEATURING", `${EVENTS.length} EVENTS`],
    ["SHOT IN", "TORONTO"],
    ["REEL", "05 / 2026"],
    ["RUNTIME", "31 DAYS"],
  ] : [
    ["导演", "整座城市"],
    ["主演", `${EVENTS.length} 场活动`],
    ["拍摄地", "多伦多"],
    ["卷号", "05 / 2026"],
    ["时长", "31 天"],
  ];
  return (
    <div style={{
      marginTop: 28, padding:"18px 0",
      borderTop:"1px solid var(--ink)", borderBottom:"1px solid var(--ink)",
      background:"var(--paper)",
    }}>
      <div className="wrap credits-wrap" style={{
        display:"grid", gridTemplateColumns:"repeat(5, 1fr)", gap:24,
      }}>
        {credits.map(([k,v],i)=>(
          <div key={i} className="reveal in" style={{
            borderLeft: i===0 ? 0 : "1px solid var(--rule)",
            paddingLeft: i===0 ? 0 : 18,
            transitionDelay: `${i*100+200}ms`,
          }}>
            <div className={`mono ${lang==="cn"?"cn":""}`} style={{fontSize:10, opacity:.55, marginBottom:4}}>{k}</div>
            <div className={lang==="cn"?"cn":"display"} style={{fontSize:"clamp(16px,2vw,26px)", lineHeight:1.1, fontWeight: lang==="cn"?700:400}}>{v}</div>
          </div>
        ))}
      </div>
      <style>{`
        @media (max-width: 780px){ .credits-wrap{ grid-template-columns: repeat(2, 1fr) !important; gap: 16px !important; } }
      `}</style>
    </div>
  );
}

/* ─────────────── Section header ─────────────── */
function SectionHead({ n, en, cn, sub, lang }) {
  const [ref, seen] = useReveal();
  const primary = lang === "cn" ? cn : en;
  const secondary = lang === "cn" ? en : cn;
  return (
    <div ref={ref} className={`rule-grow ${seen?"in":""}`} style={{
      display:"grid", gridTemplateColumns:"auto 1fr auto", gap:24,
      alignItems:"baseline", padding:"60px 0 18px",
    }}>
      <div className={`mono reveal ${seen?"in":""}`} style={{fontSize:14, opacity:.55, transitionDelay:"0ms"}}>§ {n}</div>
      <div>
        <div className={`${lang==="cn"?"cn":"display"} reveal ${seen?"in":""}`} style={{
          fontSize:"clamp(34px,5vw,68px)", lineHeight:.95,
          textTransform: lang==="en" ? "uppercase" : "none",
          fontWeight: lang==="cn" ? 800 : 400,
          transitionDelay:"100ms"
        }}>{primary}</div>
        <div className={`${lang==="cn"?"":"cn"} reveal ${seen?"in":""}`} style={{fontSize:"clamp(14px,1.4vw,18px)", opacity:.7, marginTop:4, fontWeight:600, transitionDelay:"220ms"}}>{secondary}</div>
      </div>
      <div className={`mono reveal ${seen?"in":""}`} style={{textAlign:"right", maxWidth:280, opacity:.6, transitionDelay:"320ms"}}>{sub}</div>
    </div>
  );
}

/* ─────────────── Flip Card ─────────────── */

function FlipCard({ ev, idx, total, seen, lang }) {
  const [flipped, setFlipped] = useState(false);
  const timerRef = useRef(null);
  const onEnter = ()=>{
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(()=> setFlipped(true), 3000);
  };
  const onLeave = ()=>{
    clearTimeout(timerRef.current);
    setFlipped(false);
  };
  useEffect(()=> ()=> clearTimeout(timerRef.current), []);
  const href = ev.url || `#event-${ev.id}`;
  const t = I18N[lang];
  const titlePrimary = lang === "cn" ? ev.titleCn : ev.title;
  const titleSecondary = lang === "cn" ? ev.title : ev.titleCn;
  const venuePrimary = lang === "cn" ? ev.venueCn : ev.venue;
  const kindLabel = ev.kind[lang];
  const hoodLabel = ev.hood[lang];
  const priceLabel = ev.price[lang];
  const dayLabel = ev.date.day[lang];
  const pullLabel = ev.pull[lang];
  const blurbLabel = ev.blurb[lang];

  const front = (
    <div style={{
      position:"absolute", inset:0,
      background:`linear-gradient(180deg, rgba(0,0,0,0) 30%, rgba(0,0,0,.6) 100%), url(${ev.img}) center/cover`,
      display:"flex", flexDirection:"column", justifyContent:"space-between",
      padding:18, color:"#f4ecdb",
      backfaceVisibility:"hidden", WebkitBackfaceVisibility:"hidden",
    }}>
      <div style={{
        position:"absolute", top:14, right:14,
        background:ev.color, color:"#fff",
        fontFamily:"var(--mono)", fontSize:10, letterSpacing:".1em",
        padding:"5px 8px", textTransform:"uppercase",
      }}>{kindLabel}</div>

      <div className="mono" style={{fontSize:11, opacity:.85}}>
        №{String(idx+1).padStart(2,"0")} / {String(total).padStart(2,"0")}
      </div>

      <div>
        <div className="mono" style={{fontSize:11, opacity:.85, marginBottom:6}}>
          MAY {String(ev.date.d).padStart(2,"0")}{ev.date.dEnd?`–${String(ev.date.dEnd).padStart(2,"0")}`:""} · {dayLabel}
        </div>
        <div className={lang==="cn"?"cn":""} style={{
          fontSize:"clamp(20px,2vw,28px)", fontWeight:800, lineHeight:1.1,
          textShadow:"0 2px 14px rgba(0,0,0,.55)",
          fontFamily: lang==="cn" ? "var(--serif-cn)" : "var(--display)",
          letterSpacing: lang==="cn" ? ".02em" : ".01em",
          textTransform: lang==="en" ? "uppercase" : "none",
        }}>{titlePrimary}</div>
        <div style={{
          fontFamily: lang==="cn" ? "var(--serif)" : "var(--serif-cn)",
          fontSize:"clamp(13px,1.2vw,16px)",
          marginTop:4, opacity:.88, fontStyle: lang==="cn" ? "italic" : "normal",
        }}>{titleSecondary}</div>
      </div>

    </div>
  );

  const back = (
    <div style={{
      position:"absolute", inset:0,
      background:"var(--paper)", color:"var(--ink)",
      transform:"rotateY(180deg)",
      backfaceVisibility:"hidden", WebkitBackfaceVisibility:"hidden",
      padding:"18px 18px 14px",
      display:"flex", flexDirection:"column",
      borderTop:`8px solid ${ev.color}`,
    }}>
      <div style={{
        display:"flex", justifyContent:"space-between", alignItems:"flex-start",
        borderBottom:"1px dashed var(--rule)", paddingBottom:10,
      }}>
        <div>
          <div className="mono" style={{fontSize:10, opacity:.6}}>{t.admit}</div>
          <div className="display" style={{fontSize:30, lineHeight:1, marginTop:2}}>
            {String(ev.date.d).padStart(2,"0")}
            {ev.date.dEnd && <span style={{fontSize:18, opacity:.5}}>–{String(ev.date.dEnd).padStart(2,"0")}</span>}
          </div>
          <div className="mono" style={{fontSize:10}}>MAY · {dayLabel}</div>
        </div>
        <div style={{textAlign:"right"}}>
          <div className="mono" style={{fontSize:10, opacity:.6}}>{t.priceLabel}</div>
          <div className="display" style={{fontSize:22, lineHeight:1, marginTop:2}}>{priceLabel}</div>
          <div className="mono" style={{fontSize:10}}>{ev.date.time}</div>
        </div>
      </div>

      <div style={{ marginTop:12 }}>
        <div className={lang==="cn"?"cn":""} style={{
          fontWeight:800, fontSize:17, lineHeight:1.2,
          fontFamily: lang==="cn" ? "var(--serif-cn)" : "var(--serif)",
        }}>{titlePrimary}</div>
        <div className="ital" style={{
          fontFamily: lang==="cn" ? "var(--serif)" : "var(--serif-cn)",
          fontSize:13, opacity:.75, marginTop:2,
          fontStyle: lang==="cn" ? "italic" : "normal",
        }}>{titleSecondary}</div>
      </div>

      <div className={lang==="cn"?"cn":""} style={{
        margin:"10px 0", fontSize:13.5, fontWeight:600, color:ev.color,
        borderLeft:`2px solid ${ev.color}`, paddingLeft:8, lineHeight:1.4,
      }}>"{pullLabel}"</div>

      <p className={lang==="cn"?"cn":""} style={{
        margin:0, fontSize:12, lineHeight:1.55, opacity:.85, flex:1,
        fontFamily: lang==="cn" ? "var(--serif-cn)" : "var(--serif)",
      }}>{blurbLabel}</p>

      <div className="mono" style={{
        marginTop:8, paddingTop:8, borderTop:"1px dashed var(--rule)",
        display:"flex", justifyContent:"space-between", fontSize:9.5, gap: 6,
      }}>
        <span style={{overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap"}}>📍 {venuePrimary}</span>
        <span style={{opacity:.6, whiteSpace:"nowrap"}}>{hoodLabel}</span>
      </div>
      <div style={{
        marginTop:6, fontFamily:"var(--mono)", fontSize:10,
        color: ev.color, fontWeight:700, letterSpacing:".05em",
      }}>{t.visitSite}</div>
    </div>
  );

  return (
    <a className={`flip-card ${seen?"in":""}`}
      href={href} target="_blank" rel="noopener"
      onMouseEnter={onEnter} onMouseLeave={onLeave}
      onFocus={onEnter} onBlur={onLeave}
      style={{
        perspective:1200, width:"100%", aspectRatio:"3/4",
        transitionDelay: `${(idx%12)*70}ms`,
        display:"block", textDecoration:"none", color:"inherit",
        position:"relative",
      }}>
      <div className="flip-inner-wrap" style={{ width:"100%", height:"100%" }}>
        <div className="flip-inner" style={{
          position:"relative", width:"100%", height:"100%",
          transformStyle:"preserve-3d",
          transition:"transform .85s cubic-bezier(.2,.8,.2,1)",
          transform: flipped ? "rotateY(180deg)" : "none",
        }}>
          {front}
          {back}
          <span className="crop-mark cm-tl"/>
          <span className="crop-mark cm-tr"/>
          <span className="crop-mark cm-bl"/>
          <span className="crop-mark cm-br"/>
        </div>
      </div>
      <span className="flip-progress" aria-hidden style={{
        position:"absolute", left:14, bottom:14, width:14, height:14,
        pointerEvents:"none", zIndex:3,
      }}/>
    </a>
  );
}

/* ─────────────── Card grid ─────────────── */

function CardGrid({ lang }) {
  const [ref, seen] = useReveal({ threshold: .03 });
  const t = I18N[lang];
  return (
    <section>
      <SectionHead n={t.sec01_n} en={t.sec01_en} cn="本月全部活动 · 悬停查看详情"
        sub={t.sec01_sub(EVENTS.length)} lang={lang}/>
      <div ref={ref} style={{
        display:"grid", gridTemplateColumns:"repeat(4, 1fr)", gap:"36px 22px",
        padding:"36px 0",
      }}
      className="card-grid"
      >
        {EVENTS.map((ev, i) => (
          <FlipCard key={ev.id} ev={ev} idx={i} total={EVENTS.length} seen={seen} lang={lang}/>
        ))}
      </div>
      <style>{`
        @media (max-width: 1100px){ .card-grid{ grid-template-columns: repeat(3, 1fr) !important; } }
        @media (max-width: 780px){ .card-grid{ grid-template-columns: repeat(2, 1fr) !important; } }
        @media (max-width: 480px){ .card-grid{ grid-template-columns: 1fr !important; } }
      `}</style>
    </section>
  );
}

/* ─────────────── Calendar ─────────────── */

function Calendar({ lang }){
  // May 2026 — May 1 is a Friday (dow=5).
  const startDow = 5;
  const days = 31;
  const grid = [];
  for (let i=0;i<startDow;i++) grid.push(null);
  for (let d=1; d<=days; d++) grid.push(d);
  while (grid.length % 7) grid.push(null);

  const eventsByDay = {};
  EVENTS.forEach(e=>{
    for (let d=e.date.d; d<= (e.date.dEnd||e.date.d); d++){
      (eventsByDay[d] = eventsByDay[d]||[]).push(e);
    }
  });
  // Newer events (higher id) first within each day.
  Object.values(eventsByDay).forEach(arr => arr.sort((a, b) => b.id - a.id));

  const dows = ["SUN","MON","TUE","WED","THU","FRI","SAT"];
  const dowsCn = ["日","一","二","三","四","五","六"];

  const [gridRef, seen] = useReveal({ threshold: .03 });
  const t = I18N[lang];

  return (
    <section>
      <SectionHead n={t.sec02_n} en={t.sec02_en} cn="日历视图 · 五月每一天" sub={t.sec02_sub} lang={lang}/>
      <div ref={gridRef} style={{
        display:"grid", gridTemplateColumns:"repeat(7, minmax(0, 1fr))",
        border:"1px solid var(--ink)", borderRight:0, borderBottom:0,
        margin:"24px 0 60px",
      }}>
        {dows.map((d,i)=>(
          <div key={d} className="mono" style={{
            padding:"10px 8px", borderRight:"1px solid var(--ink)", borderBottom:"1px solid var(--ink)",
            background:"var(--ink)", color:"var(--bg)",
            display:"flex", justifyContent:"space-between"
          }}>
            <span>{lang==="en" ? d : dowsCn[i]}</span>
            <span className={lang==="en"?"cn":""} style={{opacity:.6}}>{lang==="en" ? dowsCn[i] : d}</span>
          </div>
        ))}
        {grid.map((d, i)=>{
          const evs = d? (eventsByDay[d]||[]) : [];
          const isWeekend = (i%7===0 || i%7===6);
          return (
            <div key={i} className={`cal-cell ${seen?"in":""}`} style={{
              minHeight:120, padding:"6px 8px",
              borderRight:"1px solid var(--ink)", borderBottom:"1px solid var(--ink)",
              background: d ? (isWeekend? "var(--paper)" : "transparent") : "repeating-linear-gradient(135deg, var(--bg) 0 6px, transparent 6px 12px)",
              opacity: d? 1: .5,
              position:"relative",
              transitionDelay: `${i*15}ms`,
            }}>
              {d && (
                <div className="display" style={{
                  fontSize:24, lineHeight:1, opacity:.7
                }}>{String(d).padStart(2,"0")}</div>
              )}
              <div style={{display:"flex", flexDirection:"column", gap:3, marginTop:6}}>
                {evs.map((e,j)=>(
                  <a key={e.id} href={e.url} target="_blank" rel="noopener"
                     title={lang==="cn" ? e.titleCn : e.title}
                     className="cal-evt" style={{
                       fontSize:10.5, fontFamily:"var(--mono)",
                       background:e.color, color:"#fff",
                       padding:"3px 5px", textDecoration:"none",
                       overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap",
                       animationDelay: `${(seen ? i*15 + 400 + j*80 : 0)}ms`,
                       display:"block",
                     }}>
                    {lang==="cn" ? e.titleCn : e.title}
                  </a>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

/* ─────────────── Real Map (Leaflet) ─────────────── */

function buildPopup(ev, lang) {
  const t = I18N[lang];
  const titlePrimary = lang === "cn" ? ev.titleCn : ev.title;
  const titleSecondary = lang === "cn" ? ev.title : ev.titleCn;
  const venuePrimary = lang === "cn" ? ev.venueCn : ev.venue;
  const dayLabel = ev.date.day[lang];
  const priceLabel = ev.price[lang];
  const dateRange = `MAY ${String(ev.date.d).padStart(2,"0")}${ev.date.dEnd?`–${String(ev.date.dEnd).padStart(2,"0")}`:""}`;
  const gmaps = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(ev.address + " Toronto")}`;
  const escape = (s) => String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
  return `
    <div class="tt-popup-content">
      <div class="pp-title">${escape(titlePrimary)}</div>
      <div class="pp-cn">${escape(titleSecondary)}</div>
      <div class="pp-meta">${dateRange} · ${escape(dayLabel)} · ${escape(priceLabel)}</div>
      <div class="pp-meta" style="opacity:.85">📍 ${escape(venuePrimary)}<br/>${escape(ev.address)}</div>
      <div class="pp-row">
        <a class="pp-btn" href="${escape(ev.url)}" target="_blank" rel="noopener">${escape(t.visitSite)}</a>
        <a class="pp-map" href="${gmaps}" target="_blank" rel="noopener">Google Maps ↗</a>
      </div>
    </div>
  `;
}

function HoodMap({ lang }){
  const mapEl = useRef(null);
  const mapInst = useRef(null);
  const markerRefs = useRef({});
  const [active, setActive] = useState(null);
  const [containerRef, seen] = useReveal({ threshold: .1 });
  const t = I18N[lang];

  useEffect(() => {
    if (!window.L || !mapEl.current || mapInst.current) return;
    const L = window.L;
    const map = L.map(mapEl.current, {
      center: [43.6532, -79.4032],
      zoom: 12,
      scrollWheelZoom: false,
      zoomControl: true,
      attributionControl: true,
    });
    L.tileLayer("https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png", {
      attribution: '© <a href="https://openstreetmap.org/copyright">OSM</a> · © <a href="https://carto.com/attributions">CARTO</a>',
      subdomains: "abcd",
      maxZoom: 19,
    }).addTo(map);

    EVENTS.forEach((ev) => {
      const accentVar = (ev.color.match(/--c\d/) || ["--c2"])[0];
      const accent = getComputedStyle(document.body).getPropertyValue(accentVar).trim() || "#b9472a";
      const html = `
        <div class="map-pin-marker" style="--accent:${accent}">
          <span class="pin-dot"></span>
          <span class="pin-num">${ev.id}</span>
        </div>`;
      const icon = L.divIcon({
        className: "map-pin-wrap",
        html,
        iconSize: [28, 28],
        iconAnchor: [14, 14],
        popupAnchor: [0, -14],
      });
      const marker = L.marker([ev.lat, ev.lng], { icon }).addTo(map);
      marker.bindPopup(buildPopup(ev, lang), { maxWidth: 260, className: "tt-popup" });
      marker.on("mouseover", () => setActive(ev.id));
      marker.on("mouseout", () => setActive(null));
      markerRefs.current[ev.id] = marker;
    });

    mapInst.current = map;
    setTimeout(() => map.invalidateSize(), 350);
  }, []);

  // Update popup content when language or vibe changes.
  useEffect(() => {
    if (!mapInst.current) return;
    EVENTS.forEach((ev) => {
      const m = markerRefs.current[ev.id];
      if (m) m.setPopupContent(buildPopup(ev, lang));
    });
  }, [lang]);

  // Re-tint pins when vibe changes — observe body[data-vibe] mutations.
  useEffect(() => {
    if (!mapInst.current) return;
    const repaint = () => {
      EVENTS.forEach((ev) => {
        const m = markerRefs.current[ev.id];
        if (!m) return;
        const accentVar = (ev.color.match(/--c\d/) || ["--c2"])[0];
        const accent = getComputedStyle(document.body).getPropertyValue(accentVar).trim() || "#b9472a";
        const el = m.getElement();
        if (el) {
          const inner = el.querySelector(".map-pin-marker");
          if (inner) inner.style.setProperty("--accent", accent);
        }
      });
    };
    const mo = new MutationObserver(repaint);
    mo.observe(document.body, { attributes: true, attributeFilter: ["data-vibe"] });
    return () => mo.disconnect();
  }, []);

  const focus = (ev) => {
    const m = markerRefs.current[ev.id];
    if (m && mapInst.current) {
      mapInst.current.flyTo([ev.lat, ev.lng], 14, { duration: .6 });
      m.openPopup();
    }
  };

  return (
    <section>
      <SectionHead n={t.sec03_n} en={t.sec03_en} cn="活动地图 · 多伦多" sub={t.sec03_sub} lang={lang}/>
      <div ref={containerRef} style={{
        display:"grid", gridTemplateColumns:"3fr 2fr", gap:32, padding:"36px 0 60px",
      }} className="map-grid">
        <div className={`reveal ${seen?"in":""} map-shell`} style={{
          position:"relative", aspectRatio:"4/3",
          background:"var(--paper)",
          border:"1px solid var(--ink)",
          overflow:"hidden",
        }}>
          <div ref={mapEl} style={{ position:"absolute", inset:0 }} />
          <div className="map-frame-overlay" aria-hidden/>
        </div>

        <div>
          <div className={`mono reveal ${seen?"in":""}`} style={{opacity:.6, fontSize:11, marginBottom:8}}>
            {t.hoodIndex} · {EVENTS.length} {lang==="en"?"events":"场"}
          </div>
          <ul className="event-list" style={{listStyle:"none", padding:0, margin:0, maxHeight:520, overflowY:"auto"}}>
            {EVENTS.map((ev,i)=>(
              <li key={ev.id}
                className={`reveal ${seen?"in":""}`}
                onMouseEnter={()=> setActive(ev.id)}
                onMouseLeave={()=> setActive(null)}
                onClick={()=> focus(ev)}
                style={{
                  display:"grid", gridTemplateColumns:"32px 1fr auto",
                  alignItems:"start", gap:10,
                  padding:"10px 6px", borderBottom:"1px solid var(--rule)",
                  background: active===ev.id ? "var(--paper)" : "transparent",
                  cursor:"pointer",
                  transitionDelay: `${i*30+200}ms`,
                  borderLeft: active===ev.id ? `3px solid currentColor` : "3px solid transparent",
                  color: active===ev.id ? "inherit" : "inherit",
                }}>
                <div className="mono" style={{opacity:.55, fontSize:11, paddingTop:3}}>
                  {String(i+1).padStart(2,"0")}
                </div>
                <div>
                  <div className={lang==="cn"?"cn":"display"} style={{fontSize:16, lineHeight:1.15, fontWeight: lang==="cn"?700:400, textTransform: lang==="en"?"uppercase":"none"}}>
                    {lang==="cn" ? ev.titleCn : ev.title}
                  </div>
                  <div className="mono" style={{fontSize:10, opacity:.6, marginTop:3}}>
                    {ev.hood[lang]} · MAY {String(ev.date.d).padStart(2,"0")}{ev.date.dEnd?`–${String(ev.date.dEnd).padStart(2,"0")}`:""}
                  </div>
                </div>
                <div className="mono" style={{fontSize:10, opacity:.7, paddingTop:3, whiteSpace:"nowrap"}}>{ev.kind[lang]}</div>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <style>{`
        @media (max-width:780px){ .map-grid{ grid-template-columns: 1fr !important; } }
        .event-list::-webkit-scrollbar{width:6px}
        .event-list::-webkit-scrollbar-thumb{background:rgba(0,0,0,.18); border-radius:3px}

        .leaflet-container{ background: var(--paper); font-family: var(--mono); font-size: 11px; }
        .leaflet-bar a, .leaflet-bar a:hover{ background:var(--paper); color:var(--ink); border-color:var(--ink); }
        .leaflet-control-attribution{ background:rgba(245,236,220,.85); font-size:9px; }

        .map-pin-wrap{ background:transparent; border:0; }
        .map-pin-marker{
          position:relative; width:28px; height:28px;
          display:flex; align-items:center; justify-content:center;
        }
        .map-pin-marker .pin-dot{
          position:absolute; inset:0; border-radius:50%;
          background: var(--accent, #b9472a); opacity:.92;
          box-shadow: 0 0 0 0 rgba(0,0,0,.25);
          animation: leafPinPulse 2.4s ease-out infinite;
        }
        .map-pin-marker .pin-num{
          position:relative; color:#fff; font-family:var(--mono); font-size:11px;
          font-weight:700; line-height:1; z-index:1;
          text-shadow: 0 1px 1px rgba(0,0,0,.45);
        }
        @keyframes leafPinPulse {
          0%   { box-shadow: 0 0 0 0 rgba(20,20,20,.35); }
          70%  { box-shadow: 0 0 0 14px rgba(20,20,20,0);  }
          100% { box-shadow: 0 0 0 0 rgba(20,20,20,0);    }
        }

        .leaflet-popup-content-wrapper{
          background: var(--paper); color: var(--ink);
          border-radius: 0; border:1px solid var(--ink);
          box-shadow: 0 12px 40px -10px rgba(0,0,0,.35);
        }
        .leaflet-popup-tip{ background: var(--paper); border:1px solid var(--ink); }
        .leaflet-popup-content{ margin: 12px 14px; line-height:1.45; }
        .tt-popup .pp-title{ font-family: var(--display); font-size: 18px; line-height:1.05; letter-spacing:.02em; text-transform:uppercase; }
        .tt-popup .pp-cn{ font-family: var(--serif-cn); font-size:13px; opacity:.8; margin-top:2px; }
        .tt-popup .pp-meta{ font-family: var(--mono); font-size:10px; opacity:.7; margin-top:6px; letter-spacing:.05em; }
        .tt-popup .pp-row{ display:flex; gap:10px; align-items:center; margin-top:8px; flex-wrap:wrap; }
        .tt-popup a.pp-btn{
          display:inline-block; padding:5px 9px; background: var(--ink); color:var(--bg) !important;
          font-family:var(--mono); font-size:10px; text-decoration:none; letter-spacing:.05em;
          text-transform:uppercase;
        }
        .tt-popup a.pp-map{
          font-family:var(--mono); font-size:10px; color:var(--ink); opacity:.7;
          text-decoration:underline;
        }

        .map-frame-overlay{
          position:absolute; inset:0; pointer-events:none;
          box-shadow:
            inset 0 0 0 1px var(--ink),
            inset 0 0 80px rgba(0,0,0,.18);
        }
        .map-frame-overlay::before, .map-frame-overlay::after{
          content:""; position:absolute; left:0; right:0; height:18px;
          background:
            radial-gradient(circle at 14px 50%, var(--bg) 4px, transparent 4.5px) repeat-x,
            var(--ink);
          background-size: 28px 18px, auto;
        }
        .map-frame-overlay::before{ top:0; }
        .map-frame-overlay::after{ bottom:0; }
      `}</style>
    </section>
  );
}

/* ─────────────── Footer ─────────────── */

function Footer({ lang }){
  const t = I18N[lang];
  return (
    <footer style={{
      borderTop:"1px solid var(--ink)", marginTop:60,
      padding:"28px 0 60px",
    }}>
      <div className="wrap footer-grid" style={{
        display:"grid", gridTemplateColumns:"2fr 1fr 1fr", gap:32,
        alignItems:"start",
      }}>
        <div>
          <div className="display fin" style={{fontSize:48, lineHeight:.9}}>FIN.</div>
          <div className="mono" style={{opacity:.6, marginTop:6}}>{t.endReel}</div>
        </div>
        <div className={`mono ${lang==="cn"?"cn":""}`} style={{fontSize:11, lineHeight:1.7, opacity:.75}}>
          <div style={{opacity:.5}}>{t.edition}</div>
          Volume 05 / 2026<br/>
          ISSN 2026-05-TO<br/>
          {lang==="cn" ? "印于多伦多" : "Printed in Toronto"}
        </div>
        <div className={`mono ${lang==="cn"?"cn":""}`} style={{fontSize:11, lineHeight:1.7, opacity:.75, textAlign:"right"}}>
          <div style={{opacity:.5}}>{t.nextReel}</div>
          {t.nextMonth}
        </div>
      </div>
      <style>{`
        @media (max-width: 780px){ .footer-grid{ grid-template-columns: 1fr !important; gap: 16px !important; text-align: left !important; } }
      `}</style>
    </footer>
  );
}

Object.assign(window, {
  Masthead, CardGrid, Calendar, HoodMap, Footer, useReveal, LangToggle,
});
