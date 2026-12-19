/**
 * dsh-dma-master — Client half.
 *
 * A native DSH main panel + sidebar row. It reads and saves the taste
 * preferences through the host route `dma-master.store`. No profile files,
 * no bundled UI framework, no network requests.
 */
window.__ModuleLoader__.load({
  id: 'dsh-dma-master',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const { useState, useEffect, useRef } = React
    const ROUTE_METHOD = 'dma-master.store'

    const KNOWLEDGE = [
      {
        key: 'translation',
        no: '01',
        name: '大白话翻译器',
        tag: '先听懂，再动嘴',
        desc: '你一句“说不上来哪里怪”，先翻成具体问题：是太挤、没重点，还是颜色在打架。',
        samples: ['感觉不对', '不够高级', '差点意思'],
      },
      {
        key: 'composition',
        no: '02',
        name: '构图',
        tag: '第一眼该看谁',
        desc: '管主体、留白、层次、引导线。把观众的眼睛带到该落的地方，而不是让它在画面里乱跑。',
        samples: ['主体不突出', '画面很乱', '太挤 / 太空'],
      },
      {
        key: 'color',
        no: '03',
        name: '色彩',
        tag: '先定主色，再谈感觉',
        desc: '管配色主次、冷暖、肤色、饱和度和明暗对比。颜色不是越多越好，是要有人当主角。',
        samples: ['颜色怪', '太灰 / 太艳', '肤色发脏'],
      },
      {
        key: 'lighting',
        no: '04',
        name: '光影',
        tag: '光从哪来，眼睛就跟到哪',
        desc: '管光源方向、明暗关系、阴影软硬和氛围。先让光有来处，再让人有感觉。',
        samples: ['光线不对', '夜景没层次', '逆光脸黑'],
      },
      {
        key: 'editing',
        no: '05',
        name: '剪辑节奏',
        tag: '什么时候该切',
        desc: '管镜头长短、情绪起伏、动作衔接、声音和画面。该快时别拖，该停时别急着走。',
        samples: ['节奏拖沓', '转场生硬', '对话戏无聊'],
      },
      {
        key: 'vfx',
        no: '06',
        name: '特效合成',
        tag: '像真的，而不是炫技',
        desc: '管边缘、跟踪、光影、景深、颜色和运动方向。特效要为画面服务，不能自己抢戏。',
        samples: ['特效太假', '边缘穿帮', '特效抢戏'],
      },
      {
        key: 'design',
        no: '07',
        name: '排版设计',
        tag: '先让人看懂，再谈好看',
        desc: '管信息层级、字体搭配、留白、对齐和视觉统一。别让装饰挡住内容，也别让用户找半天重点。',
        samples: ['排版很乱', '像 PPT', '不够高级'],
      },
    ]

    const CSS = `
.dma-root {
  --dma-accent: #c8ff66;
  --dma-accent-ink: #10190a;
  --dma-accent-text: #5c7a2b;
  --dma-accent-text: color-mix(in srgb, var(--dma-accent) 38%, var(--dma-text));
  --dma-mint: #75e7cf;
  --dma-warm: #ffb37b;
  --dma-danger: #ff8b8b;
  --dma-card: var(--dsw-alias-bg-layer-1, #161d1b);
  --dma-card-2: var(--dsw-alias-bg-layer-2, #1c2522);
  --dma-line: var(--dsw-alias-border-l1, rgba(255,255,255,.09));
  --dma-line-strong: var(--dsw-alias-border-l2, rgba(255,255,255,.16));
  --dma-text: var(--dsw-alias-label-primary, #eff5ee);
  --dma-muted: var(--dsw-alias-label-secondary, #a3b0aa);
  --dma-faint: #6f7e77;
  position: relative;
  min-height: 100%;
  color: var(--dma-text);
  background:
    radial-gradient(900px 420px at 88% -10%, rgba(200,255,102,.075), transparent 65%),
    radial-gradient(700px 380px at -12% 32%, rgba(117,231,207,.055), transparent 70%),
    var(--dsw-alias-bg-base, #0f1412);
  font-family: inherit;
  -webkit-font-smoothing: antialiased;
}
.dma-root *, .dma-root *::before, .dma-root *::after { box-sizing: border-box; }
.dma-shell { max-width: 1180px; margin: 0 auto; padding: 26px clamp(14px, 3vw, 36px) 80px; display: flex; flex-direction: column; gap: 18px; }
.dma-hero {
  position: relative; overflow: hidden; min-height: 252px;
  display: grid; grid-template-columns: minmax(0, 1.4fr) minmax(250px, .6fr);
  border: 1px solid var(--dma-line); border-radius: 26px;
  background:
    linear-gradient(115deg, rgba(200,255,102,.085), rgba(200,255,102,0) 40%),
    linear-gradient(180deg, var(--dma-card-2), var(--dma-card));
  box-shadow: 0 30px 80px -52px rgba(0,0,0,.9), inset 0 1px 0 rgba(255,255,255,.045);
}
.dma-hero::before {
  content: ""; position: absolute; inset: 0; pointer-events: none; opacity: .38;
  background-image: radial-gradient(rgba(255,255,255,.16) .7px, transparent .7px);
  background-size: 19px 19px;
  mask-image: linear-gradient(90deg, #000, transparent 68%);
  -webkit-mask-image: linear-gradient(90deg, #000, transparent 68%);
}
.dma-hero-copy { position: relative; z-index: 1; padding: clamp(24px, 4.2vw, 50px); display: flex; flex-direction: column; justify-content: center; gap: 15px; }
.dma-eyebrow { display: flex; align-items: center; gap: 10px; font: 650 10.5px/1.2 "SFMono-Regular", Consolas, "Liberation Mono", monospace; letter-spacing: .2em; color: var(--dma-accent-text); text-transform: uppercase; }
.dma-pulse { width: 7px; height: 7px; border-radius: 50%; background: var(--dma-accent); box-shadow: 0 0 0 4px rgba(200,255,102,.12), 0 0 16px rgba(200,255,102,.8); animation: dma-breathe 2.6s ease-in-out infinite; }
@keyframes dma-breathe { 0%,100% { opacity: .55; transform: scale(.85); } 50% { opacity: 1; transform: scale(1.12); } }
.dma-title { margin: 0; font-size: clamp(38px, 5.1vw, 68px); line-height: 1.04; font-weight: 760; letter-spacing: -.055em; }
.dma-title em { color: var(--dma-accent-text); font-style: normal; }
.dma-sub { margin: 0; max-width: 600px; color: var(--dma-muted); font-size: 14px; line-height: 1.85; }
.dma-hero-tags { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 2px; }
.dma-hero-tag { padding: 6px 11px; border-radius: 999px; border: 1px solid var(--dma-line); background: rgba(255,255,255,.025); color: var(--dma-muted); font-size: 11.5px; letter-spacing: .03em; }
.dma-hero-art { position: relative; min-height: 232px; display: flex; align-items: center; justify-content: center; overflow: hidden; }
.dma-hero-art::after { content: ""; position: absolute; width: 280px; height: 280px; border-radius: 50%; background: rgba(200,255,102,.13); filter: blur(60px); }
.dma-orbit { position: absolute; width: 304px; aspect-ratio: 1; border-radius: 50%; border: 1px solid rgba(200,255,102,.24); transform: rotate(-21deg) scaleY(.47); }
.dma-orbit.two { width: 390px; border-color: rgba(255,255,255,.105); transform: rotate(28deg) scaleY(.36); }
.dma-orbit.three { width: 236px; border-color: rgba(117,231,207,.26); transform: rotate(16deg) scaleY(.7); }
.dma-orb {
  position: relative; z-index: 1; width: 152px; aspect-ratio: 1; border-radius: 50%;
  background: radial-gradient(circle at 30% 26%, #f9ffe9 0, #d5ff7d 13%, #86e995 34%, #219879 55%, #0b3b35 74%, #051c1a 100%);
  box-shadow: 0 0 72px rgba(200,255,102,.27), 0 0 0 1px rgba(255,255,255,.22), inset -22px -24px 48px rgba(5,17,14,.48), inset 8px 10px 22px rgba(255,255,255,.18);
}
.dma-orb::before {
  content: ""; position: absolute; inset: -1px; border-radius: 50%; opacity: .38; mix-blend-mode: overlay;
  background: repeating-conic-gradient(from 20deg, transparent 0 7deg, rgba(255,255,255,.55) 7.5deg 8deg);
  animation: dma-rotate 26s linear infinite;
}
.dma-orb::after { content: ""; position: absolute; left: 21%; top: 15%; width: 24%; height: 12%; border-radius: 50%; background: rgba(255,255,255,.62); filter: blur(5px); transform: rotate(-28deg); }
@keyframes dma-rotate { to { transform: rotate(360deg); } }
.dma-art-label { position: absolute; right: 20px; bottom: 17px; z-index: 2; text-align: right; font: 600 9.5px/1.5 "SFMono-Regular", Consolas, monospace; letter-spacing: .13em; color: var(--dma-faint); }
.dma-art-label b { display: block; color: var(--dma-accent-text); font-weight: 650; }

.dma-tabs { display: flex; align-items: center; gap: 5px; width: max-content; max-width: 100%; padding: 5px; border: 1px solid var(--dma-line); border-radius: 15px; background: rgba(0,0,0,.1); overflow-x: auto; }
.dma-tab { appearance: none; display: inline-flex; align-items: center; gap: 9px; padding: 9px 15px; border-radius: 10px; border: 0; background: transparent; color: var(--dma-muted); font: inherit; font-size: 12.5px; font-weight: 650; letter-spacing: .01em; cursor: pointer; white-space: nowrap; transition: color .16s ease, background .16s ease; }
.dma-tab:hover { color: var(--dma-text); background: rgba(255,255,255,.045); }
.dma-tab:focus-visible, .dma-choice:focus-visible, .dma-tone:focus-visible, .dma-chip:focus-visible, .dma-btn:focus-visible, .dma-switch:focus-visible, .dma-mini:focus-visible { outline: 2px solid var(--dma-accent); outline-offset: 2px; }
.dma-tab.is-active { background: var(--dma-accent); color: var(--dma-accent-ink); }
.dma-tab-num { font: 600 9.5px/1 "SFMono-Regular", Consolas, monospace; opacity: .62; }
.dma-tab.is-active .dma-tab-num { opacity: .72; }
.dma-tab-art { margin-left: auto; padding-right: 10px; color: var(--dma-faint); font-size: 11px; white-space: nowrap; }

.dma-grid { display: grid; grid-template-columns: minmax(0, 1fr) 334px; align-items: start; gap: 18px; }
.dma-col { display: flex; flex-direction: column; gap: 16px; min-width: 0; }
.dma-side { position: sticky; top: 18px; display: flex; flex-direction: column; gap: 14px; }
.dma-card { border: 1px solid var(--dma-line); border-radius: 21px; background: var(--dma-card); box-shadow: 0 26px 60px -50px rgba(0,0,0,.9), inset 0 1px 0 rgba(255,255,255,.035); padding: clamp(18px, 2.2vw, 26px); }
.dma-sec-head { display: flex; align-items: flex-start; gap: 13px; margin-bottom: 17px; }
.dma-step { flex: 0 0 auto; height: 23px; padding: 0 7px; display: inline-flex; align-items: center; border: 1px solid var(--dma-line-strong); border-radius: 7px; color: var(--dma-accent-text); font: 600 10px/1 "SFMono-Regular", Consolas, monospace; }
.dma-sec-title { margin: 0 0 5px; font-size: 17px; font-weight: 680; letter-spacing: -.015em; }
.dma-sec-note { margin: 0; color: var(--dma-muted); font-size: 12.5px; line-height: 1.65; }
.dma-block-label { margin: 19px 0 10px; display: flex; align-items: baseline; gap: 8px; color: var(--dma-muted); font-size: 11.5px; font-weight: 620; letter-spacing: .03em; }
.dma-block-label:first-of-type { margin-top: 0; }
.dma-block-label small { color: var(--dma-faint); font-size: 11px; font-weight: 400; letter-spacing: 0; }

.dma-discipline-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 9px; }
.dma-choice { appearance: none; width: 100%; text-align: left; display: flex; flex-direction: column; gap: 7px; padding: 14px 14px 15px; border: 1px solid var(--dma-line); border-radius: 14px; background: rgba(255,255,255,.018); color: inherit; font: inherit; cursor: pointer; transition: border-color .16s ease, background .16s ease, transform .16s ease; }
.dma-choice:hover { border-color: var(--dma-line-strong); background: rgba(255,255,255,.04); }
.dma-choice-top { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
.dma-choice-name { font-size: 13.5px; font-weight: 650; letter-spacing: -.005em; }
.dma-choice-radio { width: 15px; height: 15px; flex: 0 0 auto; border-radius: 50%; border: 1.5px solid var(--dma-line-strong); display: inline-flex; align-items: center; justify-content: center; }
.dma-choice.is-active { border-color: rgba(200,255,102,.65); background: linear-gradient(145deg, rgba(200,255,102,.12), rgba(200,255,102,.035)); box-shadow: inset 0 0 0 1px rgba(200,255,102,.18); }
.dma-choice.is-active .dma-choice-radio { border-color: var(--dma-accent); }
.dma-choice.is-active .dma-choice-radio::after { content: ""; width: 7px; height: 7px; border-radius: 50%; background: var(--dma-accent); box-shadow: 0 0 10px rgba(200,255,102,.5); }
.dma-choice-hint { color: var(--dma-muted); font-size: 11.5px; line-height: 1.67; }
.dma-choice.is-active .dma-choice-hint { color: var(--dma-text); opacity: .82; }

.dma-chips { display: flex; flex-wrap: wrap; gap: 8px; }
.dma-chip { appearance: none; border: 1px solid var(--dma-line); background: rgba(255,255,255,.018); color: var(--dma-muted); border-radius: 999px; padding: 8px 13px; font: inherit; font-size: 12px; font-weight: 560; cursor: pointer; transition: border-color .16s ease, color .16s ease, background .16s ease; }
.dma-chip:hover { color: var(--dma-text); border-color: var(--dma-line-strong); }
.dma-chip.is-active { color: var(--dma-accent-text); border-color: rgba(200,255,102,.55); background: rgba(200,255,102,.085); }
.dma-two { display: grid; grid-template-columns: minmax(0, 1.25fr) minmax(0, .75fr); gap: 19px; margin-top: 19px; }
.dma-two .dma-block-label { margin-top: 0; }
.dma-tone-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
.dma-tone-grid.pace { grid-template-columns: repeat(3, minmax(0, 1fr)); }
.dma-tone { appearance: none; border: 1px solid var(--dma-line); background: rgba(255,255,255,.018); border-radius: 12px; padding: 11px 10px; text-align: left; color: inherit; font: inherit; cursor: pointer; display: flex; flex-direction: column; gap: 4px; min-width: 0; }
.dma-tone:hover { border-color: var(--dma-line-strong); }
.dma-tone.is-active { border-color: rgba(200,255,102,.58); background: rgba(200,255,102,.08); }
.dma-tone-name { font-size: 12.5px; font-weight: 650; }
.dma-tone.is-active .dma-tone-name { color: var(--dma-accent-text); }
.dma-tone-hint { color: var(--dma-faint); font-size: 10.5px; line-height: 1.5; }
.dma-field-label { display: flex; justify-content: space-between; align-items: baseline; gap: 10px; margin: 0 0 8px; color: var(--dma-muted); font-size: 11.5px; font-weight: 600; letter-spacing: .02em; }
.dma-field-label small { color: var(--dma-faint); font-size: 10.5px; font-weight: 400; letter-spacing: 0; }
.dma-input, .dma-textarea { width: 100%; border: 1px solid var(--dma-line); border-radius: 12px; background: rgba(0,0,0,.16); color: var(--dma-text); font: inherit; font-size: 13px; line-height: 1.65; padding: 11px 13px; outline: none; transition: border-color .16s ease, box-shadow .16s ease; }
.dma-input::placeholder, .dma-textarea::placeholder { color: #74827b; }
.dma-input:focus, .dma-textarea:focus { border-color: rgba(200,255,102,.55); box-shadow: 0 0 0 3px rgba(200,255,102,.075); }
.dma-textarea { resize: vertical; min-height: 78px; display: block; }
.dma-two-inputs { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 13px; }
.dma-input-meta { margin: 7px 0 0; color: var(--dma-faint); font-size: 10.5px; line-height: 1.55; }

.dma-status-card { position: relative; overflow: hidden; background: radial-gradient(240px 150px at 100% 0%, rgba(200,255,102,.15), transparent 72%), var(--dma-card); }
.dma-status-row { display: flex; align-items: center; justify-content: space-between; gap: 15px; }
.dma-status-copy { display: flex; flex-direction: column; gap: 5px; min-width: 0; }
.dma-status-kicker { display: flex; align-items: center; gap: 8px; color: var(--dma-muted); font-size: 11px; font-weight: 620; letter-spacing: .06em; }
.dma-live-dot { width: 6px; height: 6px; border-radius: 50%; background: var(--dma-accent); box-shadow: 0 0 10px rgba(200,255,102,.65); }
.dma-live-dot.off { background: var(--dma-faint); box-shadow: none; }
.dma-status-title { margin: 0; font-size: 20px; line-height: 1.2; font-weight: 700; letter-spacing: -.025em; }
.dma-status-note { margin: 0; color: var(--dma-muted); font-size: 11.5px; line-height: 1.65; }
.dma-switch { position: relative; flex: 0 0 auto; width: 46px; height: 27px; border-radius: 999px; border: 1px solid var(--dma-line-strong); background: rgba(0,0,0,.28); padding: 0; cursor: pointer; transition: background .18s ease, border-color .18s ease; }
.dma-switch span { position: absolute; left: 3px; top: 3px; width: 19px; height: 19px; border-radius: 50%; background: #98a7a0; transition: left .18s ease, background .18s ease; box-shadow: 0 2px 6px rgba(0,0,0,.3); }
.dma-switch[aria-checked="true"] { background: var(--dma-accent); border-color: transparent; }
.dma-switch[aria-checked="true"] span { left: 22px; background: #11200c; }
.dma-summary-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 16px; }
.dma-summary-kicker { display: flex; align-items: center; gap: 8px; color: var(--dma-muted); font-size: 11px; font-weight: 620; letter-spacing: .06em; }
.dma-unsaved { display: inline-flex; align-items: center; gap: 5px; color: var(--dma-warm); font-size: 10.5px; font-weight: 600; }
.dma-unsaved::before { content: ""; width: 5px; height: 5px; border-radius: 50%; background: var(--dma-warm); }
.dma-summary-title { margin: 0 0 6px; font-size: 24px; line-height: 1.22; font-weight: 710; letter-spacing: -.035em; }
.dma-summary-sub { margin: 0 0 18px; color: var(--dma-muted); font-size: 12px; line-height: 1.7; }
.dma-summary-list { display: flex; flex-direction: column; gap: 0; margin: 0; padding: 0; border-top: 1px solid var(--dma-line); }
.dma-summary-item { display: grid; grid-template-columns: 74px minmax(0, 1fr); gap: 10px; padding: 10px 0; border-bottom: 1px solid var(--dma-line); font-size: 11.5px; line-height: 1.55; }
.dma-summary-key { color: var(--dma-faint); }
.dma-summary-val { color: var(--dma-text); word-break: break-word; }
.dma-summary-val.muted { color: var(--dma-muted); }
.dma-summary-val.accent { color: var(--dma-accent-text); }
.dma-save-row { display: flex; gap: 8px; margin-top: 18px; }
.dma-btn { appearance: none; border: 1px solid var(--dma-line); border-radius: 11px; padding: 10px 14px; background: rgba(255,255,255,.025); color: var(--dma-text); font: inherit; font-size: 12px; font-weight: 650; cursor: pointer; transition: transform .12s ease, border-color .16s ease, background .16s ease, opacity .16s ease; white-space: nowrap; }
.dma-btn:hover { border-color: var(--dma-line-strong); background: rgba(255,255,255,.05); }
.dma-btn:active { transform: translateY(1px); }
.dma-btn[disabled] { cursor: default; opacity: .42; transform: none; }
.dma-btn.primary { flex: 1; background: var(--dma-accent); border-color: var(--dma-accent); color: var(--dma-accent-ink); }
.dma-btn.primary:hover:not([disabled]) { background: #d8ff8c; border-color: #d8ff8c; }
.dma-btn.ghost { color: var(--dma-muted); }
.dma-btn.small { padding: 7px 10px; font-size: 11px; border-radius: 9px; }
.dma-hint { margin: 11px 0 0; color: var(--dma-faint); font-size: 10.5px; line-height: 1.6; }
.dma-confirm { margin-top: 12px; padding: 11px 12px; border: 1px solid rgba(255,179,123,.27); border-radius: 12px; background: rgba(255,179,123,.055); }
.dma-confirm p { margin: 0 0 9px; color: var(--dma-text); font-size: 11.5px; line-height: 1.55; }
.dma-confirm-row { display: flex; gap: 7px; }
.dma-notice { display: flex; align-items: center; gap: 8px; margin-top: 12px; padding: 9px 11px; border-radius: 10px; font-size: 11.5px; line-height: 1.5; }
.dma-notice.ok { color: var(--dma-text); border: 1px solid rgba(200,255,102,.48); background: rgba(200,255,102,.12); }
.dma-notice.bad { color: var(--dma-text); border: 1px solid rgba(255,139,139,.52); background: rgba(255,139,139,.1); }
.dma-notice.info { color: var(--dma-muted); border: 1px solid var(--dma-line); background: rgba(255,255,255,.025); }
.dma-side-foot { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 0 4px; color: var(--dma-faint); font-size: 10.5px; line-height: 1.55; }
.dma-version { font: 500 10px/1.4 "SFMono-Regular", Consolas, monospace; }

.dma-state { padding: 26px 24px; display: flex; flex-direction: column; align-items: flex-start; gap: 12px; }
.dma-state-title { margin: 0; font-size: 18px; font-weight: 680; }
.dma-state-text { margin: 0; color: var(--dma-muted); font-size: 12.5px; line-height: 1.7; }
.dma-loading { display: flex; align-items: center; gap: 11px; color: var(--dma-muted); font-size: 12.5px; }
.dma-spinner { width: 16px; height: 16px; border-radius: 50%; border: 2px solid rgba(255,255,255,.12); border-top-color: var(--dma-accent); animation: dma-rotate .8s linear infinite; }

.dma-prompt-stats { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 9px; margin-bottom: 15px; }
.dma-stat { padding: 13px 13px 12px; border: 1px solid var(--dma-line); border-radius: 13px; background: rgba(255,255,255,.018); min-width: 0; }
.dma-stat-label { display: block; margin-bottom: 6px; color: var(--dma-faint); font-size: 10px; letter-spacing: .04em; }
.dma-stat-value { font-size: 13px; font-weight: 650; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dma-stat-value.accent { color: var(--dma-accent-text); }
.dma-prompt-toolbar { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 10px; }
.dma-prompt-title { display: flex; align-items: center; gap: 9px; font-size: 12.5px; font-weight: 650; }
.dma-lock { display: inline-flex; align-items: center; height: 20px; padding: 0 7px; border-radius: 6px; border: 1px solid var(--dma-line); color: var(--dma-faint); font-size: 10px; font-weight: 500; letter-spacing: .02em; }
.dma-prompt-view { margin: 0; padding: 18px; min-height: 300px; max-height: 580px; overflow: auto; border-radius: 15px; border: 1px solid var(--dma-line); background: #101815; color: #d6e1da; font: 11.5px/1.8 "SFMono-Regular", Consolas, "Liberation Mono", monospace; white-space: pre-wrap; overflow-wrap: anywhere; tab-size: 2; }
.dma-prompt-view::selection { background: rgba(200,255,102,.22); }
.dma-prompt-foot { display: flex; align-items: flex-start; gap: 10px; margin-top: 13px; color: var(--dma-muted); font-size: 11.5px; line-height: 1.72; }
.dma-prompt-foot b { color: var(--dma-text); font-weight: 600; }

.dma-flow { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 9px; margin-bottom: 17px; }
.dma-flow-item { position: relative; padding: 14px 14px 13px; border: 1px solid var(--dma-line); border-radius: 13px; background: rgba(255,255,255,.018); min-width: 0; }
.dma-flow-no { display: block; margin-bottom: 8px; color: var(--dma-accent-text); font: 600 10px/1 "SFMono-Regular", Consolas, monospace; }
.dma-flow-title { margin: 0 0 5px; font-size: 12.5px; font-weight: 650; }
.dma-flow-text { margin: 0; color: var(--dma-muted); font-size: 11px; line-height: 1.65; }
.dma-k-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 11px; }
.dma-k-card { display: flex; align-items: flex-start; gap: 13px; padding: 16px; border: 1px solid var(--dma-line); border-radius: 16px; background: rgba(255,255,255,.018); transition: border-color .16s ease, background .16s ease, transform .16s ease; }
.dma-k-card:hover { border-color: var(--dma-line-strong); background: rgba(255,255,255,.032); transform: translateY(-1px); }
.dma-k-num { flex: 0 0 auto; display: inline-flex; align-items: center; justify-content: center; width: 35px; height: 35px; border-radius: 11px; border: 1px solid rgba(200,255,102,.24); background: linear-gradient(145deg, rgba(200,255,102,.14), rgba(200,255,102,.035)); color: var(--dma-accent-text); font: 650 11px/1 "SFMono-Regular", Consolas, monospace; }
.dma-k-body { min-width: 0; }
.dma-k-title { display: flex; align-items: baseline; flex-wrap: wrap; gap: 7px; margin: 1px 0 4px; font-size: 14px; font-weight: 680; letter-spacing: -.01em; }
.dma-k-tag { color: var(--dma-accent-text); font-size: 10.5px; font-weight: 500; }
.dma-k-desc { margin: 0 0 10px; color: var(--dma-muted); font-size: 11.5px; line-height: 1.7; }
.dma-k-samples { display: flex; flex-wrap: wrap; gap: 5px; }
.dma-k-sample { padding: 3px 7px; border-radius: 6px; background: rgba(255,255,255,.045); color: var(--dma-faint); font-size: 10px; }
.dma-k-foot { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin-top: 17px; padding-top: 14px; border-top: 1px solid var(--dma-line); color: var(--dma-faint); font-size: 10.5px; line-height: 1.65; }
.dma-k-foot code { padding: 3px 7px; border-radius: 6px; background: rgba(0,0,0,.22); color: var(--dma-muted); font: 10px/1.5 "SFMono-Regular", Consolas, monospace; overflow-wrap: anywhere; }
.dma-sr { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; border: 0; }

@media (max-width: 1000px) {
  .dma-grid { grid-template-columns: 1fr; }
  .dma-side { position: static; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); align-items: start; }
  .dma-side-foot { grid-column: 1 / -1; }
  .dma-two { grid-template-columns: 1fr; gap: 17px; }
}
@media (max-width: 720px) {
  .dma-shell { gap: 14px; padding-top: 14px; }
  .dma-hero { grid-template-columns: 1fr; min-height: 0; }
  .dma-hero-copy { padding: 27px 22px 10px; }
  .dma-hero-art { min-height: 190px; margin-top: -12px; }
  .dma-hero-art .dma-orb { width: 122px; }
  .dma-orbit { width: 250px !important; }
  .dma-orbit.two { width: 320px !important; }
  .dma-art-label { right: 18px; bottom: 12px; }
  .dma-tab-art { display: none; }
  .dma-discipline-grid, .dma-k-grid, .dma-flow { grid-template-columns: 1fr; }
  .dma-two-inputs { grid-template-columns: 1fr; }
  .dma-tone-grid, .dma-tone-grid.pace { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .dma-side { display: flex; }
  .dma-prompt-stats { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (prefers-reduced-motion: reduce) {
  .dma-root *, .dma-root *::before, .dma-root *::after { animation-duration: .01ms !important; animation-iteration-count: 1 !important; scroll-behavior: auto !important; }
}
`

    function callFailedMessage(error) {
      const code = String(error?.code ?? '')
      if (code.includes('NO_CONNECTION')) return '还在等宿主把连接递过来，稍等一下再点一次。'
      if (code.includes('READ_ONLY')) return '这个宿主暂时不给保存设置。你还可以先看提示词和知识库。'
      return error?.message ? String(error.message) : '这次没读出来，再试一次。'
    }

    function createCall(ctx) {
      let connection = null
      ctx.inject(['connection'], (scope) => {
        connection = scope.connection
        scope.effect(() => () => {
          if (connection === scope.connection) connection = null
        })
      })
      return async (action, extra = {}) => {
        if (!connection || typeof connection.rpc?.call !== 'function') {
          const error = new Error('宿主连接还没准备好')
          error.code = 'NO_CONNECTION'
          throw error
        }
        const result = await connection.rpc.call('/api', ROUTE_METHOD, { action, ...extra })
        if (!result || result.ok !== true) {
          const error = new Error(result?.error?.message ?? '宿主没有返回结果')
          error.code = String(result?.error?.code ?? '')
          throw error
        }
        return result.value
      }
    }

    async function copyText(text) {
      try {
        await navigator.clipboard.writeText(text)
        return true
      } catch {
        try {
          const area = document.createElement('textarea')
          area.value = text
          area.setAttribute('readonly', '')
          area.style.position = 'fixed'
          area.style.opacity = '0'
          document.body.appendChild(area)
          area.select()
          const ok = document.execCommand('copy')
          area.remove()
          return ok
        } catch {
          return false
        }
      }
    }

    function NavMark() {
      return h('span', {
        'aria-hidden': 'true',
        style: {
          display: 'inline-block',
          width: 16,
          height: 16,
          borderRadius: 5,
          background: 'radial-gradient(circle at 35% 30%, #ecffc0 0, #c8ff66 28%, #3cbf92 68%, #102c25 100%)',
          boxShadow: '0 0 10px rgba(200,255,102,.24)',
        },
      })
    }

    const CREATIVE_ITEMS = [
      {
        id: 'ideas',
        icon: '✦',
        label: '创意点',
        hint: '给我 3 个不一样的新方向',
        prompt: '请用 DMA 视觉军师的方法，结合我上传的图片、文件或我刚写的内容，给我 3 个真正不一样的创意方向。每个方向都说清楚：具体改什么、改完观众会有什么感觉、代价是什么。别只给形容词，最后告诉我最值得先试哪一个。',
      },
      {
        id: 'what-now',
        icon: '?',
        label: '我该怎么办',
        hint: '帮我找出最要命的那一处',
        prompt: '请用 DMA 视觉军师的方法，结合我上传的图片、文件或我刚写的内容，先告诉我：现在最要命的问题是什么。再用大白话给我 2 到 3 个能直接动手改的方案，每个都说清改了之后观众会有什么感觉、代价是什么，最后只说一件我现在最该先做的事。',
      },
      {
        id: 'my-ideas',
        icon: '…',
        label: '我有一些想法',
        hint: '帮我把想法理顺、挑挑毛病',
        prompt: '请用 DMA 视觉军师的方法，结合我上传的内容和我写的想法来判断：哪些值得保留，哪些会拖后腿，为什么？用大白话讲，不要只夸也不要只说不行；最后给我一个具体能动手的下一步。',
      },
      {
        id: 'advice',
        icon: '↗',
        label: '建议',
        hint: '要一版直接、不绕弯的改法',
        prompt: '请用 DMA 视觉军师的方法，结合我上传的内容，直接给我一版不绕弯的建议：哪里保留、哪里先改、具体怎么改，按先后顺序说。每个建议都告诉我改了之后会怎样、代价是什么；最后只留一件最该先做的事。',
      },
      {
        id: 'prompt',
        icon: '</>',
        label: '提示词',
        hint: '整理成能直接用的生成提示词',
        prompt: '请用 DMA 视觉军师的方法，先读懂我上传的内容和我的想法，再帮我整理成一段可以直接使用的画面生成提示词。提示词里要具体写清主体、构图、光线、颜色、材质和风格，少用空泛形容词；最后用大白话告诉我怎么用，以及哪几处可以按需要替换。',
      },
    ]

    const CREATIVE_CSS = `
.dmc-root {
  --dmc-card: var(--dsw-alias-bg-layer-1, #ffffff);
  --dmc-ink: var(--dsw-alias-label-primary, #17211a);
  --dmc-muted: var(--dsw-alias-label-secondary, #637064);
  --dmc-line: var(--dsw-alias-border-l2, rgba(30, 50, 35, .16));
  position: relative;
  display: inline-flex;
  align-items: center;
  font-family: inherit;
}
.dmc-root, .dmc-root * { box-sizing: border-box; }
.dmc-trigger {
  -webkit-appearance: none;
  appearance: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 32px;
  padding: 0 11px;
  border: 1px solid color-mix(in srgb, #7fb63f 38%, transparent);
  border-radius: 999px;
  background: color-mix(in srgb, #b5f064 17%, var(--dmc-card));
  color: var(--dmc-ink);
  font-family: inherit;
  font-size: 12.5px;
  font-weight: 650;
  line-height: 1;
  white-space: nowrap;
  cursor: pointer;
  transition: background .16s ease, border-color .16s ease, transform .16s ease;
}
.dmc-trigger:hover:not(:disabled) {
  background: color-mix(in srgb, #b5f064 30%, var(--dmc-card));
  border-color: color-mix(in srgb, #7fb63f 66%, transparent);
}
.dmc-trigger:active:not(:disabled) { transform: scale(.97); }
.dmc-trigger:focus-visible {
  outline: 2px solid #7fb63f;
  outline-offset: 2px;
}
.dmc-trigger:disabled { opacity: .5; cursor: default; }
.dmc-star {
  display: inline-block;
  color: #5d961c;
  font-size: 14px;
  line-height: 1;
  transition: transform .22s ease;
}
.dmc-trigger:hover:not(:disabled) .dmc-star { transform: rotate(18deg) scale(1.08); }
.dmc-caret {
  margin-left: -1px;
  color: color-mix(in srgb, var(--dmc-ink) 58%, transparent);
  font-size: 10px;
  line-height: 1;
  transition: transform .18s ease;
}
.dmc-trigger[aria-expanded="true"] .dmc-caret { transform: rotate(180deg); }
.dmc-menu {
  position: absolute;
  left: 0;
  bottom: calc(100% + 12px);
  z-index: 1000;
  width: min(344px, calc(100vw - 36px));
  padding: 8px;
  border: 1px solid var(--dmc-line);
  border-radius: 18px;
  background: var(--dmc-card);
  color: var(--dmc-ink);
  box-shadow: 0 22px 60px rgba(9, 23, 15, .22), 0 4px 14px rgba(9, 23, 15, .09);
  transform-origin: 22px 100%;
  animation: dmc-pop .16s ease-out both;
}
@keyframes dmc-pop {
  from { opacity: 0; transform: translateY(6px) scale(.975); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}
.dmc-head { padding: 6px 9px 8px; }
.dmc-head-title { margin: 0; font-size: 13px; font-weight: 700; line-height: 1.4; color: var(--dmc-ink); }
.dmc-head-note { margin: 3px 0 0; font-size: 11.5px; line-height: 1.55; color: var(--dmc-muted); }
.dmc-list { display: flex; flex-direction: column; gap: 1px; }
.dmc-item {
  -webkit-appearance: none;
  appearance: none;
  display: grid;
  grid-template-columns: 28px minmax(0, 1fr);
  align-items: center;
  gap: 10px;
  width: 100%;
  margin: 0;
  padding: 8px 9px;
  border: 0;
  border-radius: 11px;
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
  transition: background .14s ease;
}
.dmc-item:hover:not(:disabled), .dmc-item:focus-visible {
  outline: none;
  background: color-mix(in srgb, var(--dmc-ink) 7%, transparent);
}
.dmc-item:focus-visible { box-shadow: inset 0 0 0 1.5px #7fb63f; }
.dmc-item:disabled { opacity: .55; cursor: default; }
.dmc-item-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: 9px;
  background: color-mix(in srgb, #b5f064 24%, var(--dmc-card));
  color: #477712;
  font-size: 12px;
  font-weight: 750;
  line-height: 1;
  white-space: nowrap;
}
.dmc-item-text { display: flex; flex-direction: column; min-width: 0; }
.dmc-item-label { font-size: 13px; font-weight: 650; line-height: 1.4; color: var(--dmc-ink); }
.dmc-item-hint { margin-top: 1px; font-size: 11.5px; line-height: 1.45; color: var(--dmc-muted); }
.dmc-foot {
  margin-top: 5px;
  padding: 8px 9px 3px;
  border-top: 1px solid var(--dmc-line);
  color: var(--dmc-muted);
  font-size: 11px;
  line-height: 1.55;
}
.dmc-error {
  margin: 4px 4px 2px;
  padding: 7px 9px;
  border-radius: 9px;
  background: rgba(196, 69, 54, .09);
  color: #b4382d;
  font-size: 11.5px;
  line-height: 1.55;
}
@media (prefers-reduced-motion: reduce) {
  .dmc-menu { animation: none; }
  .dmc-trigger, .dmc-star, .dmc-caret, .dmc-item { transition: none; }
}
@media (max-width: 560px) {
  .dmc-trigger-label { display: none; }
  .dmc-trigger { padding: 0 9px; }
}
`

    function CreativeMenu({ sessionId, useInput, inputActions }) {
      const [open, setOpen] = useState(false)
      const [busy, setBusy] = useState(false)
      const [note, setNote] = useState('')
      const rootRef = useRef(null)
      const triggerRef = useRef(null)
      const menuRef = useRef(null)
      const timersRef = useRef([])
      const busyRef = useRef(false)

      const phase = useInput((state) => state.phase)
      const draft = useInput((state) => state.draft)
      const attachmentIds = useInput((state) => state.attachmentIds)
      const attached = Array.isArray(attachmentIds) ? attachmentIds.length : 0
      const locked = busy || (phase !== undefined && phase !== 'plain')

      useEffect(() => {
        setOpen(false)
        setNote('')
      }, [sessionId])

      useEffect(() => () => {
        while (timersRef.current.length) clearTimeout(timersRef.current.pop())
      }, [])

      useEffect(() => {
        if (!open) return undefined
        function onPointerDown(event) {
          if (rootRef.current && !rootRef.current.contains(event.target)) setOpen(false)
        }
        function onKeyDown(event) {
          if (event.key !== 'Escape') return
          setOpen(false)
          if (triggerRef.current) triggerRef.current.focus()
        }
        document.addEventListener('pointerdown', onPointerDown, true)
        document.addEventListener('keydown', onKeyDown)
        const first = menuRef.current && menuRef.current.querySelector('button')
        if (first) window.setTimeout(() => first.focus(), 0)
        return () => {
          document.removeEventListener('pointerdown', onPointerDown, true)
          document.removeEventListener('keydown', onKeyDown)
        }
      }, [open])

      function schedule(fn, delay) {
        const timer = setTimeout(fn, delay)
        timersRef.current.push(timer)
      }

      function toggle() {
        if (busyRef.current) return
        setNote('')
        setOpen((before) => !before)
      }

      function choose(item) {
        if (busyRef.current) return
        if (!inputActions || typeof inputActions.setDraft !== 'function' || typeof inputActions.submit !== 'function') {
          setNote('这个输入框还没准备好，稍等一下再试。')
          setOpen(true)
          return
        }
        const typed = typeof draft === 'string' ? draft.trim() : ''
        const finalText = typed ? typed + '\n\n' + item.prompt : item.prompt
        const actions = inputActions
        setNote('')
        setOpen(false)
        busyRef.current = true
        setBusy(true)
        try {
          actions.setDraft(finalText)
        } catch (error) {
          busyRef.current = false
          setBusy(false)
          setNote('没把话放进输入框，可能是现在正忙。等这次回完再试一次。')
          setOpen(true)
          return
        }
        schedule(() => {
          try {
            actions.submit()
            schedule(() => {
              busyRef.current = false
              setBusy(false)
            }, 650)
          } catch (error) {
            busyRef.current = false
            setBusy(false)
            setNote('没发出去。话已经放进输入框了，你直接点发送就行。')
            setOpen(true)
          }
        }, 90)
      }

      return h(React.Fragment, null,
        h('style', { dangerouslySetInnerHTML: { __html: CREATIVE_CSS } }),
        h('div', { className: 'dmc-root', ref: rootRef },
          h('button', {
            type: 'button',
            ref: triggerRef,
            className: 'dmc-trigger',
            'aria-haspopup': 'menu',
            'aria-expanded': open,
            'aria-label': '打开军师创意菜单',
            title: locked ? '等这次回完再点' : '不知道怎么说？点开挑一个',
            disabled: locked,
            onClick: toggle,
          },
            h('span', { className: 'dmc-star', 'aria-hidden': 'true' }, '✦'),
            h('span', { className: 'dmc-trigger-label' }, '军师帮我想'),
            h('span', { className: 'dmc-caret', 'aria-hidden': 'true' }, '▾'),
          ),
          open ? h('div', { className: 'dmc-menu', role: 'menu', 'aria-label': '军师创意菜单', ref: menuRef },
            h('div', { className: 'dmc-head' },
              h('p', { className: 'dmc-head-title' }, '这次想让军师帮什么？'),
              h('p', { className: 'dmc-head-note' },
                attached > 0
                  ? '已经带上你上传的 ' + attached + ' 份内容，选一个就会直接问它。'
                  : '还没看到图片或文件。直接点也能聊；先传图或文件，回答会更准。',
              ),
            ),
            h('div', { className: 'dmc-list' },
              ...CREATIVE_ITEMS.map((item) => h('button', {
                key: item.id,
                type: 'button',
                role: 'menuitem',
                className: 'dmc-item',
                disabled: busy,
                onClick: () => choose(item),
              },
                h('span', { className: 'dmc-item-icon', 'aria-hidden': 'true' }, item.icon),
                h('span', { className: 'dmc-item-text' },
                  h('span', { className: 'dmc-item-label' }, item.label),
                  h('span', { className: 'dmc-item-hint' }, item.hint),
                ),
              )),
            ),
            note ? h('div', { className: 'dmc-error', role: 'alert' }, note) : null,
            h('div', { className: 'dmc-foot' }, '选完会直接发出去；你输入框里已经写的话也会一起带上。'),
          ) : null,
        ),
      )
    }

    function Studio({ call }) {
      const [tab, setTab] = useState('settings')
      const [data, setData] = useState(null)
      const [draft, setDraft] = useState(null)
      const [loading, setLoading] = useState(true)
      const [loadError, setLoadError] = useState('')
      const [saving, setSaving] = useState(false)
      const [notice, setNotice] = useState(null)
      const [confirmReset, setConfirmReset] = useState(false)
      const [copied, setCopied] = useState(false)
      const alive = useRef(true)

      useEffect(() => {
        alive.current = true
        return () => { alive.current = false }
      }, [])

      async function load() {
        setLoading(true)
        setLoadError('')
        try {
          const snapshot = await call('state')
          if (!alive.current) return
          setData(snapshot)
          setDraft(snapshot.config)
        } catch (error) {
          if (alive.current) setLoadError(callFailedMessage(error))
        } finally {
          if (alive.current) setLoading(false)
        }
      }

      useEffect(() => { load() }, [])
      useEffect(() => {
        if (!notice) return
        const timer = setTimeout(() => setNotice(null), 4200)
        return () => clearTimeout(timer)
      }, [notice])
      useEffect(() => {
        if (!copied) return
        const timer = setTimeout(() => setCopied(false), 1800)
        return () => clearTimeout(timer)
      }, [copied])

      function change(key, value) {
        setDraft((before) => ({ ...before, [key]: value }))
        setNotice(null)
      }

      async function save() {
        if (!draft || saving) return
        setSaving(true)
        setNotice(null)
        try {
          const snapshot = await call('save', { config: draft })
          setData(snapshot)
          setDraft(snapshot.config)
          setConfirmReset(false)
          setNotice({ kind: 'ok', text: '已保存并应用。下一轮对话就按这套来。' })
        } catch (error) {
          setNotice({ kind: 'bad', text: '没保存上：' + callFailedMessage(error) })
        } finally {
          setSaving(false)
        }
      }

      async function reset() {
        if (saving) return
        setSaving(true)
        setNotice(null)
        try {
          const snapshot = await call('reset')
          setData(snapshot)
          setDraft(snapshot.config)
          setConfirmReset(false)
          setNotice({ kind: 'ok', text: '已经恢复默认口味。开关状态还保留着。' })
        } catch (error) {
          setNotice({ kind: 'bad', text: '没恢复成：' + callFailedMessage(error) })
        } finally {
          setSaving(false)
        }
      }

      async function copyPrompt() {
        const ok = await copyText(data?.prompt ?? '')
        if (ok) setCopied(true)
        else setNotice({ kind: 'bad', text: '剪贴板没打开，你可以手动选中下面文字复制。' })
      }

      const tabs = [
        { id: 'settings', num: '01', label: '调教军师' },
        { id: 'prompt', num: '02', label: '实际提示词' },
        { id: 'knowledge', num: '03', label: '脑子里有什么' },
      ]

      const hero = h('section', { className: 'dma-hero' },
        h('div', { className: 'dma-hero-copy' },
          h('div', { className: 'dma-eyebrow' }, h('span', { className: 'dma-pulse' }), 'DMA-MASTER · VISUAL DIRECTOR'),
          h('h1', { className: 'dma-title' }, '画面哪里不对，', h('br'), '我陪你看', h('em', null, '出来'), '。'),
          h('p', { className: 'dma-sub' }, '用大白话讲清构图、色彩、光影和节奏。先听懂你真正想改什么，再给今天就能动手的改法。'),
          h('div', { className: 'dma-hero-tags' },
            h('span', { className: 'dma-hero-tag' }, '说人话'),
            h('span', { className: 'dma-hero-tag' }, '能落地'),
            h('span', { className: 'dma-hero-tag' }, '不端着'),
          ),
        ),
        h('div', { className: 'dma-hero-art', 'aria-hidden': 'true' },
          h('div', { className: 'dma-orbit' }),
          h('div', { className: 'dma-orbit two' }),
          h('div', { className: 'dma-orbit three' }),
          h('div', { className: 'dma-orb' }),
          h('div', { className: 'dma-art-label' }, h('b', null, 'JUDGEMENT'), 'NOT JUST A FILTER'),
        ),
      )

      const tabBar = h('nav', { className: 'dma-tabs', 'aria-label': 'DMA 视觉军师页面' },
        ...tabs.map((item) => h('button', {
          key: item.id,
          type: 'button',
          className: 'dma-tab' + (tab === item.id ? ' is-active' : ''),
          onClick: () => { setTab(item.id); setConfirmReset(false); setNotice(null) },
          'aria-current': tab === item.id ? 'page' : undefined,
        }, h('span', { className: 'dma-tab-num' }, item.num), item.label)),
        h('span', { className: 'dma-tab-art' }, '先判断，再开方'),
      )

      if (loading) {
        return h(React.Fragment, null, h('style', { dangerouslySetInnerHTML: { __html: CSS } }),
          h('div', { className: 'dma-root' }, h('div', { className: 'dma-shell' }, hero, tabBar,
            h('section', { className: 'dma-card dma-state' },
              h('div', { className: 'dma-loading' }, h('span', { className: 'dma-spinner' }), '正在把军师叫醒…'),
              h('p', { className: 'dma-state-text' }, '只读本机设置，不会把任何东西传出去。'),
            ),
          )),
        )
      }

      if (loadError || !data || !draft) {
        return h(React.Fragment, null, h('style', { dangerouslySetInnerHTML: { __html: CSS } }),
          h('div', { className: 'dma-root' }, h('div', { className: 'dma-shell' }, hero, tabBar,
            h('section', { className: 'dma-card dma-state' },
              h('h2', { className: 'dma-state-title' }, '哎呀，军师还没接上话。'),
              h('p', { className: 'dma-state-text' }, loadError || '拿到的设置是空的，读一下再试。'),
              h('button', { type: 'button', className: 'dma-btn primary', onClick: load }, '再叫一次'),
            ),
          )),
        )
      }

      const options = data.options ?? {}
      const disciplines = options.disciplines ?? []
      const tastes = options.tastes ?? []
      const tones = options.tones ?? []
      const paces = options.paces ?? []
      const findOption = (list, id) => list.find((item) => item.id === id) ?? list[0] ?? { id: '', label: '—', hint: '' }
      const activeDiscipline = findOption(disciplines, draft.discipline)
      const activeTaste = findOption(tastes, draft.taste)
      const activeTone = findOption(tones, draft.tone)
      const activePace = findOption(paces, draft.pace)
      const dirty = JSON.stringify(draft) !== JSON.stringify(data.config)
      const enabled = Boolean(draft.enabled)

      function radioChoices(list, selected, onSelect) {
        return h('div', { className: 'dma-discipline-grid' },
          ...list.map((item) => h('button', {
            key: item.id,
            type: 'button',
            className: 'dma-choice' + (selected === item.id ? ' is-active' : ''),
            'aria-pressed': selected === item.id,
            onClick: () => onSelect(item.id),
          },
            h('span', { className: 'dma-choice-top' },
              h('span', { className: 'dma-choice-name' }, item.label),
              h('span', { className: 'dma-choice-radio', 'aria-hidden': 'true' }),
            ),
            h('span', { className: 'dma-choice-hint' }, item.hint),
          )),
        )
      }

      const settingsPanel = h('div', { className: 'dma-grid' },
        h('div', { className: 'dma-col' },
          h('section', { className: 'dma-card' },
            h('div', { className: 'dma-sec-head' },
              h('span', { className: 'dma-step' }, '01'),
              h('div', null,
                h('h2', { className: 'dma-sec-title' }, '你常改哪一类画面？'),
                h('p', { className: 'dma-sec-note' }, '挑最常遇到的一种。军师会顺着这一行的底子去判断，而不是拿一套话糊弄所有问题。'),
              ),
            ),
            radioChoices(disciplines, draft.discipline, (id) => change('discipline', id)),
          ),
          h('section', { className: 'dma-card' },
            h('div', { className: 'dma-sec-head' },
              h('span', { className: 'dma-step' }, '02'),
              h('div', null,
                h('h2', { className: 'dma-sec-title' }, '你最想让观众有什么感觉？'),
                h('p', { className: 'dma-sec-note' }, '这一项决定军师优先守住什么：是让人一眼看清，还是让人慢慢回味。'),
              ),
            ),
            h('div', { className: 'dma-chips' },
              ...tastes.map((item) => h('button', {
                key: item.id,
                type: 'button',
                title: item.hint,
                className: 'dma-chip' + (draft.taste === item.id ? ' is-active' : ''),
                'aria-pressed': draft.taste === item.id,
                onClick: () => change('taste', item.id),
              }, item.label)),
            ),
            activeTaste.hint ? h('p', { className: 'dma-input-meta' }, '现在偏向：' + activeTaste.hint) : null,
          ),
          h('section', { className: 'dma-card' },
            h('div', { className: 'dma-sec-head' },
              h('span', { className: 'dma-step' }, '03'),
              h('div', null,
                h('h2', { className: 'dma-sec-title' }, '军师怎么跟你说话？'),
                h('p', { className: 'dma-sec-note' }, '同样一句判断，可以温柔说，也可以直接甩给你一个改法。选你愿意听下去的那种。'),
              ),
            ),
            h('div', { className: 'dma-two' },
              h('div', null,
                h('div', { className: 'dma-block-label' }, '说话语气 ', h('small', null, '顺耳也很重要')),
                h('div', { className: 'dma-tone-grid' },
                  ...tones.map((item) => h('button', {
                    key: item.id,
                    type: 'button',
                    title: item.hint,
                    className: 'dma-tone' + (draft.tone === item.id ? ' is-active' : ''),
                    'aria-pressed': draft.tone === item.id,
                    onClick: () => change('tone', item.id),
                  },
                    h('span', { className: 'dma-tone-name' }, item.label),
                    h('span', { className: 'dma-tone-hint' }, item.hint),
                  )),
                ),
              ),
              h('div', null,
                h('div', { className: 'dma-block-label' }, '方案力度 ', h('small', null, '急着交片就选直接改')),
                h('div', { className: 'dma-tone-grid pace' },
                  ...paces.map((item) => h('button', {
                    key: item.id,
                    type: 'button',
                    title: item.hint,
                    className: 'dma-tone' + (draft.pace === item.id ? ' is-active' : ''),
                    'aria-pressed': draft.pace === item.id,
                    onClick: () => change('pace', item.id),
                  },
                    h('span', { className: 'dma-tone-name' }, item.label),
                    h('span', { className: 'dma-tone-hint' }, item.hint),
                  )),
                ),
              ),
            ),
          ),
          h('section', { className: 'dma-card' },
            h('div', { className: 'dma-sec-head' },
              h('span', { className: 'dma-step' }, '04'),
              h('div', null,
                h('h2', { className: 'dma-sec-title' }, '这一轮主要给谁看？'),
                h('p', { className: 'dma-sec-note' }, '写身份或场景就行。军师会换到他们的眼睛去看，不会拿“所有人”当借口。'),
              ),
            ),
            h('label', { className: 'dma-field-label', htmlFor: 'dma-audience' }, '观众是谁 ', h('small', null, '选填，最多 80 个字')),
            h('input', {
              id: 'dma-audience',
              className: 'dma-input',
              type: 'text',
              maxLength: 80,
              value: draft.audience,
              placeholder: '比如：第一次进店买花的客人、刷到视频会停三秒的上班族',
              onChange: (event) => change('audience', event.target.value),
            }),
          ),
          h('section', { className: 'dma-card' },
            h('div', { className: 'dma-sec-head' },
              h('span', { className: 'dma-step' }, '05'),
              h('div', null,
                h('h2', { className: 'dma-sec-title' }, '越早知道越好的两件事'),
                h('p', { className: 'dma-sec-note' }, '不喜欢什么、非改不可什么，提前说一句，军师就不会给你推那种方案。'),
              ),
            ),
            h('div', { className: 'dma-two-inputs' },
              h('div', null,
                h('label', { className: 'dma-field-label', htmlFor: 'dma-taste-words' }, '特别吃这一套 ', h('small', null, '选填，最多 160 字')),
                h('textarea', {
                  id: 'dma-taste-words',
                  className: 'dma-textarea',
                  maxLength: 160,
                  value: draft.tasteWords,
                  placeholder: '比如：喜欢干净、克制、东西少一点，不要花里胡哨。',
                  onChange: (event) => change('tasteWords', event.target.value),
                }),
              ),
              h('div', null,
                h('label', { className: 'dma-field-label', htmlFor: 'dma-red-lines' }, '千万别踩的雷 ', h('small', null, '选填，最多 160 字')),
                h('textarea', {
                  id: 'dma-red-lines',
                  className: 'dma-textarea',
                  maxLength: 160,
                  value: draft.redLines,
                  placeholder: '比如：不要土味渐变，不要那种很假的发光字。',
                  onChange: (event) => change('redLines', event.target.value),
                }),
              ),
            ),
          ),
        ),
        h('aside', { className: 'dma-side' },
          h('section', { className: 'dma-card dma-status-card' },
            h('div', { className: 'dma-status-row' },
              h('div', { className: 'dma-status-copy' },
                h('div', { className: 'dma-status-kicker' }, h('span', { className: 'dma-live-dot' + (enabled ? '' : ' off') }), '自动随行'),
                h('h2', { className: 'dma-status-title' }, enabled ? '军师今晚上班' : '军师今晚休假'),
                h('p', { className: 'dma-status-note' }, enabled ? '下一轮对话起，你一说画面的事，它就会自己接话。' : '开关关掉后不再往对话里加提示词，知识还在这里，随时再开。'),
              ),
              h('button', {
                type: 'button',
                role: 'switch',
                'aria-checked': enabled,
                'aria-label': '自动随行',
                className: 'dma-switch',
                onClick: () => change('enabled', !enabled),
              }, h('span', { 'aria-hidden': 'true' })),
            ),
          ),
          h('section', { className: 'dma-card' },
            h('div', { className: 'dma-summary-head' },
              h('div', { className: 'dma-summary-kicker' }, h('span', { className: 'dma-pulse', style: { width: 5, height: 5 } }), '当前人设'),
              dirty ? h('span', { className: 'dma-unsaved' }, '有改动未保存') : null,
            ),
            h('h3', { className: 'dma-summary-title' }, activeDiscipline.label),
            h('p', { className: 'dma-summary-sub' }, '遇到画面问题，我先照这套底子判断，再给能直接动手改的方案。'),
            h('div', { className: 'dma-summary-list' },
              h('div', { className: 'dma-summary-item' }, h('span', { className: 'dma-summary-key' }, '要的感觉'), h('span', { className: 'dma-summary-val accent' }, activeTaste.label)),
              h('div', { className: 'dma-summary-item' }, h('span', { className: 'dma-summary-key' }, '说话方式'), h('span', { className: 'dma-summary-val' }, activeTone.label)),
              h('div', { className: 'dma-summary-item' }, h('span', { className: 'dma-summary-key' }, '给方案'), h('span', { className: 'dma-summary-val' }, activePace.label)),
              h('div', { className: 'dma-summary-item' }, h('span', { className: 'dma-summary-key' }, '对谁说话'), h('span', { className: 'dma-summary-val' + (draft.audience.trim() ? '' : ' muted') }, draft.audience.trim() || '普通观众')),
              h('div', { className: 'dma-summary-item' }, h('span', { className: 'dma-summary-key' }, '加分项'), h('span', { className: 'dma-summary-val' + (draft.tasteWords.trim() ? '' : ' muted') }, draft.tasteWords.trim() || '还没补充')),
              h('div', { className: 'dma-summary-item' }, h('span', { className: 'dma-summary-key' }, '别踩的雷'), h('span', { className: 'dma-summary-val' + (draft.redLines.trim() ? '' : ' muted') }, draft.redLines.trim() || '还没补充')),
            ),
            h('div', { className: 'dma-save-row' },
              h('button', { type: 'button', className: 'dma-btn primary', disabled: !dirty || saving, onClick: save }, saving ? '正在保存…' : '保存并应用'),
              h('button', { type: 'button', className: 'dma-btn ghost', disabled: saving, onClick: () => setConfirmReset(true) }, '恢复默认'),
            ),
            confirmReset ? h('div', { className: 'dma-confirm' },
              h('p', null, '恢复默认会清空你刚写的口味偏好，只保留“上班 / 休假”开关。确定吗？'),
              h('div', { className: 'dma-confirm-row' },
                h('button', { type: 'button', className: 'dma-btn small', disabled: saving, onClick: reset }, saving ? '恢复中…' : '确定恢复'),
                h('button', { type: 'button', className: 'dma-btn small ghost', disabled: saving, onClick: () => setConfirmReset(false) }, '先不'),
              ),
            ) : null,
            notice ? h('div', { className: 'dma-notice ' + notice.kind, role: notice.kind === 'bad' ? 'alert' : 'status' }, notice.text) : null,
            h('p', { className: 'dma-hint' }, '保存后下一轮对话就生效，不用重启，也不用背术语。'),
          ),
          h('div', { className: 'dma-side-foot' },
            h('span', null, '只读本机设置 · 不上传'),
            h('span', { className: 'dma-version' }, 'v' + (data.meta?.version ?? '1.0.0')),
          ),
        ),
      )

      const promptPanel = h('div', { className: 'dma-col' },
        h('section', { className: 'dma-card' },
          h('div', { className: 'dma-sec-head' },
            h('span', { className: 'dma-step' }, '02'),
            h('div', null,
              h('h2', { className: 'dma-sec-title' }, '你现在真正喂给军师的那段话'),
              h('p', { className: 'dma-sec-note' }, '不用猜它背后怎么想。这就是每一轮对话里附上的工作规则，改上面的口味，它也跟着变。'),
            ),
          ),
          h('div', { className: 'dma-prompt-stats' },
            h('div', { className: 'dma-stat' }, h('span', { className: 'dma-stat-label' }, '随行状态'), h('span', { className: 'dma-stat-value ' + (enabled ? 'accent' : '') }, enabled ? '已启用' : '已停用')),
            h('div', { className: 'dma-stat' }, h('span', { className: 'dma-stat-label' }, '注入位置'), h('span', { className: 'dma-stat-value' }, '系统提示 · 24')),
            h('div', { className: 'dma-stat' }, h('span', { className: 'dma-stat-label' }, '当前长度'), h('span', { className: 'dma-stat-value' }, String(data.prompt.length) + ' 字')),
            h('div', { className: 'dma-stat' }, h('span', { className: 'dma-stat-label' }, '知识库'), h('span', { className: 'dma-stat-value' }, '7 份随包资料')),
          ),
          h('div', { className: 'dma-prompt-toolbar' },
            h('div', { className: 'dma-prompt-title' }, 'dma-master / vision-advisor', h('span', { className: 'dma-lock' }, enabled ? '自动注入中' : '已停用，不会注入')),
            h('button', { type: 'button', className: 'dma-btn small', onClick: copyPrompt }, copied ? '已复制' : '复制提示词'),
          ),
          h('pre', { className: 'dma-prompt-view', tabIndex: 0, 'aria-label': '当前生效的提示词全文' }, data.prompt),
          notice ? h('div', { className: 'dma-notice ' + notice.kind, role: notice.kind === 'bad' ? 'alert' : 'status' }, notice.text) : null,
          h('div', { className: 'dma-prompt-foot' },
            h('span', { 'aria-hidden': 'true', style: { color: 'var(--dma-accent)', flex: '0 0 auto' } }, '◇'),
            h('div', null,
              h('b', null, '这段文字里有什么：'), '先听懂人话、按问题读对应的知识库、给 2–3 个能动手改的方案、说清代价，最后只留一件先做的事。还有一条硬规矩：术语要顺手翻成人话。',
            ),
          ),
        ),
      )

      const knowledgePanel = h('div', { className: 'dma-col' },
        h('section', { className: 'dma-card' },
          h('div', { className: 'dma-sec-head' },
            h('span', { className: 'dma-step' }, '03'),
            h('div', null,
              h('h2', { className: 'dma-sec-title' }, '军师脑子里装的，不是一句万能咒语'),
              h('p', { className: 'dma-sec-note' }, '是七本按问题分好的速查手册。你只说现象，它在后面自己找对那一页。'),
            ),
          ),
          h('div', { className: 'dma-flow' },
            h('div', { className: 'dma-flow-item' }, h('span', { className: 'dma-flow-no' }, 'STEP 01'), h('h3', { className: 'dma-flow-title' }, '先接住你的话'), h('p', { className: 'dma-flow-text' }, '“感觉不对”也行。先翻译成具体问题，不确定就追问一两句。')),
            h('div', { className: 'dma-flow-item' }, h('span', { className: 'dma-flow-no' }, 'STEP 02'), h('h3', { className: 'dma-flow-title' }, '找对那一本'), h('p', { className: 'dma-flow-text' }, '是构图、颜色，还是节奏？拿对应行业的尺子，不硬套模板。')),
            h('div', { className: 'dma-flow-item' }, h('span', { className: 'dma-flow-no' }, 'STEP 03'), h('h3', { className: 'dma-flow-title' }, '给能动手的改法'), h('p', { className: 'dma-flow-text' }, '改哪里、怎么改、观众会有什么感觉、代价是什么，一次说清。')),
          ),
          h('div', { className: 'dma-k-grid' },
            ...KNOWLEDGE.map((item) => h('article', { key: item.key, className: 'dma-k-card' },
              h('span', { className: 'dma-k-num' }, item.no),
              h('div', { className: 'dma-k-body' },
                h('h3', { className: 'dma-k-title' }, item.name, h('span', { className: 'dma-k-tag' }, item.tag)),
                h('p', { className: 'dma-k-desc' }, item.desc),
                h('div', { className: 'dma-k-samples' }, ...item.samples.map((sample) => h('span', { key: sample, className: 'dma-k-sample' }, sample))),
              ),
            )),
          ),
          h('div', { className: 'dma-k-foot' },
            h('span', null, '随包资料位置：'),
            h('code', null, data.meta?.knowledgeRoot ?? 'knowledge/references'),
          ),
        ),
      )

      const body = tab === 'settings' ? settingsPanel : tab === 'prompt' ? promptPanel : knowledgePanel

      return h(React.Fragment, null,
        h('style', { dangerouslySetInnerHTML: { __html: CSS } }),
        h('div', { className: 'dma-root' },
          h('div', { className: 'dma-shell' }, hero, tabBar, body),
        ),
      )
    }

    return {
      inject: ['slots'],
      apply(ctx) {
        const call = createCall(ctx)
        const PANEL_ID = 'dma-master'

        ctx.slots.inject('conversation.input.left', () => ctx.slots.register({
          name: 'conversation.input.left',
          id: 'dma-creative',
          order: 20,
        }, CreativeMenu))

        ctx.slots.inject('main', () => ctx.slots.register({
          name: 'main',
          key: PANEL_ID,
        }, () => h(Studio, { call })))

        ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
          name: 'sidebar.panellist',
          id: PANEL_ID,
          order: 1.4,
          label: () => 'DMA 视觉军师',
        }, NavMark))
      },
    }
  },
})
