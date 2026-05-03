// app.jsx — root composition + Tweaks

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "vibe": "multi",
  "grain": true,
  "letterbox": true,
  "lang": "en"
}/*EDITMODE-END*/;

const VIBE_OPTIONS = [
  { id:"multi", label:"Multicultural", cn:"多元多伦多" },
  { id:"bw",    label:"B&W Film",      cn:"黑白胶片"   },
  { id:"warm",  label:"Warm 70s",      cn:"暖色复古"   },
  { id:"cyber", label:"Cyber Blue",    cn:"冷蓝赛博"   },
];

function App(){
  const [t, setTweak] = useTweaks(TWEAK_DEFAULTS);
  const lang = t.lang === "cn" ? "cn" : "en"; // default to English
  const setLang = (v) => setTweak("lang", v);

  React.useEffect(()=>{
    document.body.dataset.vibe = t.vibe;
    document.documentElement.style.setProperty("--grain", t.grain ? (
      t.vibe==="bw"?".14":t.vibe==="warm"?".10":t.vibe==="cyber"?".08":".06"
    ) : "0");
    document.documentElement.style.setProperty("--letterbox", t.letterbox ? "1" : "0");
    document.documentElement.lang = lang === "cn" ? "zh" : "en";
    document.title = lang === "cn"
      ? "多伦多 · 本月 · Toronto This Month"
      : "Toronto This Month · 多伦多本月";
  }, [t.vibe, t.grain, t.letterbox, lang]);

  const vibeLabel = VIBE_OPTIONS.find(v=>v.id===t.vibe)?.label || "Multicultural";

  return (
    <>
      <Masthead vibe={vibeLabel} lang={lang} setLang={setLang}/>
      <div className="wrap">
        <CardGrid lang={lang}/>
        <Calendar lang={lang}/>
        <HoodMap lang={lang}/>
      </div>
      <Footer lang={lang}/>

      <TweaksPanel title="Tweaks">
        <TweakSection label="Language · 语言"/>
        <div style={{display:"grid", gridTemplateColumns:"1fr 1fr", gap:6}}>
          {[{id:"en", label:"English", cn:"英文"}, {id:"cn", label:"中文", cn:"Chinese"}].map(l=>(
            <button key={l.id}
              onClick={()=> setLang(l.id)}
              style={{
                appearance:"none", border:"1px solid rgba(0,0,0,.15)",
                background: lang===l.id ? "rgba(0,0,0,.85)" : "rgba(255,255,255,.7)",
                color: lang===l.id ? "#fff" : "inherit",
                padding:"8px 10px", borderRadius:7, cursor:"default",
                textAlign:"left", font:"inherit",
              }}>
              <div style={{fontSize:11, fontWeight:600}}>{l.label}</div>
              <div style={{fontSize:10, opacity:.65}}>{l.cn}</div>
            </button>
          ))}
        </div>

        <TweakSection label="Cinematic Palette · 电影感配色" />
        <div style={{display:"grid", gridTemplateColumns:"1fr 1fr", gap:6}}>
          {VIBE_OPTIONS.map(v=>(
            <button key={v.id}
              onClick={()=>setTweak("vibe", v.id)}
              style={{
                appearance:"none", border:"1px solid rgba(0,0,0,.15)",
                background: t.vibe===v.id ? "rgba(0,0,0,.85)" : "rgba(255,255,255,.7)",
                color: t.vibe===v.id ? "#fff" : "inherit",
                padding:"8px 10px", borderRadius:7, cursor:"default",
                textAlign:"left", font:"inherit",
              }}>
              <div style={{fontSize:11, fontWeight:600, letterSpacing:".02em"}}>{v.label}</div>
              <div style={{fontSize:10, opacity:.65}}>{v.cn}</div>
              <div style={{display:"flex", gap:3, marginTop:5}}>
                {paletteSwatches(v.id).map((c,i)=>(
                  <span key={i} style={{
                    width:18, height:8, background:c,
                    borderRadius:1,
                  }}/>
                ))}
              </div>
            </button>
          ))}
        </div>

        <TweakSection label="Effects · 效果"/>
        <TweakToggle label="Film grain · 胶片颗粒" value={t.grain}
          onChange={v=>setTweak("grain", v)}/>
        <TweakToggle label="Letterbox · 黑边遮幅" value={t.letterbox}
          onChange={v=>setTweak("letterbox", v)}/>

        <TweakSection label="About"/>
        <div style={{fontSize:10.5, opacity:.6, lineHeight:1.55}}>
          {EVENTS.length} real Toronto events for May 2026, with official links and a real map.
          Hover any card to flip; click for the official site. Pin colours come from
          Toronto's buildings — CN Tower dusk blue, Casa Loma sandstone, Distillery brick.
        </div>
      </TweaksPanel>
    </>
  );
}

function paletteSwatches(id){
  const map = {
    multi:["#efe6d6","#2b3a55","#b9472a","#d9a441","#2d6f6a"],
    bw:   ["#e8e6e0","#0c0c0c","#3a3a3a","#5a5a5a","#1f1f1f"],
    warm: ["#f0d8a8","#a8431a","#cf6a1f","#7a4a18","#3d5a2a"],
    cyber:["#0c1320","#7adcff","#ff4d8a","#ffd24a","#5af2c0"],
  };
  return map[id] || map.multi;
}

ReactDOM.createRoot(document.getElementById("root")).render(<App/>);
