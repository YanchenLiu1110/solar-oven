// Assignment content for Unit 2: Sound and Light.
// Written for CEFR A2 readers: short sentences, clear sections, and a simple
// but complete answer to the Criterion D (7–8) task.

export const MANUAL_CSS = `
.manual-head{margin:0 0 28px}
.theme-switch{position:fixed;top:18px;right:18px;z-index:200;display:flex;gap:2px;padding:4px;border:1px solid var(--anatomy-shade-2);border-radius:999px;background:var(--anatomy-card);box-shadow:0 4px 16px -8px #0007}
.theme-button{appearance:none;border:0;border-radius:999px;background:transparent;color:var(--anatomy-muted);font:600 10px/1 var(--anatomy-mono);letter-spacing:.08em;text-transform:uppercase;padding:7px 11px;cursor:pointer;transition:background .18s ease,color .18s ease}
.theme-button:hover{color:var(--anatomy-strong)}
.theme-button[aria-pressed="true"]{background:var(--anatomy-hi);color:var(--anatomy-card)}
.theme-button:focus-visible{outline:1px solid var(--anatomy-mid);outline-offset:2px}
@media(max-width:480px){.theme-switch{top:10px;right:10px}.theme-button{padding:6px 9px;font-size:9px}}
@media print{.theme-switch{display:none}}
.school-mark{display:flex;justify-content:center;margin:0 auto 16px}
.school-mark img{display:block;width:clamp(126px,15vw,156px);height:auto;background:#fff;padding:12px;border-radius:14px;box-shadow:0 0 0 1px var(--anatomy-shade-2)}
.manual-kicker{font:600 11px/1.2 var(--anatomy-mono);letter-spacing:.12em;text-transform:uppercase;color:var(--anatomy-mid);margin:20px 0 0}
.manual-title{font:700 clamp(46px,7vw,68px)/.92 ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif;letter-spacing:-.055em;color:var(--anatomy-strong);margin:8px 0 6px}
.manual-subtitle{font:500 clamp(18px,2.2vw,24px)/1.25 ui-sans-serif,system-ui,sans-serif;letter-spacing:-.02em;color:var(--anatomy-text);margin:0}
.manual-head .topline{justify-content:center}
.manual-meta{font:500 11px/1.6 var(--anatomy-mono);letter-spacing:.03em;color:var(--anatomy-muted);border-top:1px solid var(--anatomy-shade-2);border-bottom:1px solid var(--anatomy-shade-2);padding:11px 0;margin:20px 0 18px}
.compare-wrap{overflow-x:auto;margin:16px 0 0;border-top:1px solid var(--anatomy-shade-2)}
.compare{width:100%;border-collapse:collapse;min-width:560px;font-size:13px;line-height:1.55}
.compare th{text-align:left;font:600 12px/1.35 ui-sans-serif,system-ui,sans-serif;color:var(--anatomy-strong);padding:11px 14px;border-bottom:1px solid var(--anatomy-mid);vertical-align:bottom}
.compare th:first-child{padding-left:0}
.compare td{padding:10px 14px;border-bottom:1px solid var(--anatomy-shade-2);color:var(--anatomy-text);vertical-align:top}
.compare td:first-child{padding-left:0;color:var(--anatomy-hi)}
.compare tr:last-child td{border-bottom:0}
.data-grid{display:grid;grid-template-columns:1fr 1fr;gap:20px;margin:18px 0 16px}
.data-card{border-top:2px solid var(--anatomy-hi);padding:14px 0 0}
.data-label{display:block;font:600 10px/1.2 var(--anatomy-mono);letter-spacing:.1em;text-transform:uppercase;color:var(--anatomy-mid)}
.data-number{display:block;font:700 38px/1.05 ui-sans-serif,system-ui,sans-serif;letter-spacing:-.04em;color:var(--anatomy-strong);margin:9px 0 11px}
.data-card p{font-size:13px;line-height:1.6;color:var(--anatomy-text);margin:0}
.fact{display:flex;align-items:baseline;gap:12px 16px;flex-wrap:wrap;border-top:1px solid var(--anatomy-shade-2);border-bottom:1px solid var(--anatomy-shade-2);padding:15px 0;margin:18px 0}
.fact-number{font:700 40px/1 ui-sans-serif,system-ui,sans-serif;letter-spacing:-.04em;color:var(--anatomy-strong)}
.fact-label{font-size:14px;line-height:1.4;color:var(--anatomy-hi)}
.fact-cite{font:500 10px/1.3 var(--anatomy-mono);letter-spacing:.03em;color:var(--anatomy-muted)}
.switch-box{margin:18px 0 0;padding:15px 17px;border-left:3px solid var(--anatomy-hi);background:var(--anatomy-shade-1)}
.switch-box .switch-title{font:600 14px/1.3 ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif;color:var(--anatomy-strong);margin:0 0 6px}
.switch-box p{font-size:13px;line-height:1.65;color:var(--anatomy-text);margin:0}
.use-steps{counter-reset:use;list-style:none;padding:0;margin:0;border-top:1px solid var(--anatomy-shade-2)}
.use-steps li{counter-increment:use;position:relative;padding:14px 0 14px 38px;border-bottom:1px solid var(--anatomy-shade-2);font-size:13px;line-height:1.65;color:var(--anatomy-text)}
.use-steps li:last-child{border-bottom:0}
.use-steps li::before{content:counter(use);position:absolute;left:0;top:14px;font:600 11px/1.6 var(--anatomy-mono);color:var(--anatomy-mid)}
.use-steps strong{color:var(--anatomy-hi);font-weight:600}
.works-cited{border-top:1px solid var(--anatomy-shade-2);padding-top:6px}
.works-cited p{font-size:12.5px;line-height:1.6;color:var(--anatomy-text);margin:0 0 11px;padding-left:1.5em;text-indent:-1.5em;overflow-wrap:anywhere}
.works-cited em{color:var(--anatomy-hi)}
.appendix{margin:54px 0 0;border:1px solid var(--anatomy-mid);border-radius:2px;padding:0;background:var(--anatomy-shade-1);overflow:hidden}
.appendix>summary{display:flex;align-items:center;flex-wrap:wrap;gap:10px 18px;padding:20px 22px;cursor:pointer;list-style:none;color:var(--anatomy-strong);transition:background .18s ease}
.appendix>summary::-webkit-details-marker{display:none}
.appendix>summary::after{content:"OPEN  →";margin-left:auto;font:700 11px/1.2 var(--anatomy-mono);letter-spacing:.1em;color:var(--anatomy-hi);white-space:nowrap}
.appendix[open]>summary::after{content:"CLOSE  −"}
.appendix>summary:hover{background:var(--anatomy-shade-2)}
.appendix-kicker{font:700 10px/1.2 var(--anatomy-mono);letter-spacing:.14em;text-transform:uppercase;color:var(--anatomy-mid)}
.appendix-title{font:600 17px/1.3 ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif;letter-spacing:-.015em;color:var(--anatomy-strong)}
.appendix-body{padding:2px 22px 20px}
.appendix .section{margin-top:36px}
.appendix .spec-strip{margin-top:20px}
@media(max-width:760px){.data-grid{grid-template-columns:1fr}.manual-title{font-size:54px}}
@media(max-width:600px){.compare{min-width:0;font-size:11.5px}.compare th,.compare td{padding-left:8px;padding-right:8px}.compare-wrap{overflow-x:visible}.appendix>summary{padding:16px;gap:6px 12px}.appendix-title{font-size:14px}.appendix-body{padding:2px 14px 16px}}
@media(max-width:480px){.compare{font-size:12px}.fact-number{font-size:34px}.manual-title{font-size:44px}}
`;

export const manualHead = `
<header class="manual-head">
  <div class="theme-switch" role="group" aria-label="Page theme">
    <button type="button" class="theme-button" data-theme-choice="light" aria-pressed="true">Light</button>
    <button type="button" class="theme-button" data-theme-choice="dark" aria-pressed="false">Dark</button>
  </div>
  <div class="school-mark"><img src="__SCHOOL_LOGO__" alt="Huijia School logo"></div>
  <div class="topline"><span class="topline-note">Unit 2: Sound and Light</span></div>
  <p class="manual-kicker">A User's Manual for Tibet</p>
  <h1 class="manual-title">THE SOLAR OVEN</h1>
  <p class="manual-subtitle">A simple way to cook with sunlight</p>
  <p class="manual-meta">Group members: Richard Liu Yanchen (刘衍辰) and Tyrone Zhao Youze (赵友泽) &nbsp;&nbsp; Class: 8.4 &nbsp;&nbsp; Date: 12/24/2026</p>
  <p class="intro">This manual is for families in remote areas of Tibet. It shows how a solar oven can replace a wood stove. A solar oven uses the Sun, not wood. It can cook food and boil water.</p>
</header>`;

export const manualProblem = `
<section class="section" id="problem" aria-labelledby="problem-title">
  <div class="section-head"><span class="eyebrow">1 · The problem</span><h2 id="problem-title">Wood smoke and cut trees</h2></div>
  <p>In many homes in Tibet, people cook with a wood stove. They cut trees for firewood. The fire makes smoke. Smoke is bad for the eyes and lungs. Cutting many trees is bad for the land. Tibet has a special gift: strong sunlight. We can use it for cooking.</p>
  <p>This manual shows a better way. It explains how a solar oven works and how it can replace a wood stove.</p>
</section>`;

export const manualWhat = `
<section class="section" id="what" aria-labelledby="what-title">
  <div class="section-head"><span class="eyebrow">2 · What is it?</span><h2 id="what-title">A cooker that uses the Sun</h2></div>
  <p>A solar oven is a cooker. It uses <strong>solar energy</strong> — energy from the Sun. It has a big <strong>concave mirror</strong>. A concave mirror is a mirror that curves in. The mirror collects the light. The bottom of the pot sits at the <strong>focal point</strong>. A solar oven has no fire. It makes no smoke.</p>
  <p>Look at Figure 1. The big dish is the concave mirror. The pot is at the focal point F. The frame holds the dish. The wheels let you move it. Click the cooker to see its parts.</p>
</section>`;

export const manualHow = `
<section class="section" id="how" aria-labelledby="how-title">
  <div class="section-head"><span class="eyebrow">3 · How does it work?</span><h2 id="how-title">Light from the Sun to the pot</h2></div>
  <p>The Sun is the <strong>light source</strong>. It sends light to the oven. The light that comes to the dish is a set of <strong>incident rays</strong>. The rays are parallel. They go in the same direction, like train tracks. The Sun is very far away, so the rays come in almost parallel lines.</p>
  <p>The dish is a concave mirror. When the incident rays hit the mirror, they bounce back. These are the <strong>reflected rays</strong>. The mirror is shaped so that the reflected rays <strong>converge</strong> — meet — at one point. This point is the <strong>focal point</strong>, F. This is a rule of concave mirrors (The Physics Classroom).</p>
  <p>The pot sits at F. The pot takes in the solar energy from the light. The pot gets hot. Then it cooks the food or boils water. The light bounces off the mirror. It does not pass through a lens.</p>
  <p>The distance from the mirror to F is the <strong>focal length</strong>. In this oven, f = 0.60 m.</p>
</section>`;

export const manualHowSteps = `
<section class="section" aria-labelledby="steps-title">
  <div class="section-head"><span class="eyebrow">In three steps</span><h2 id="steps-title">The idea in three sentences</h2></div>
  <div class="steps">
    <article class="step"><span class="step-num">01</span><h3>The Sun sends light.</h3><p>The Sun is the light source. The incident rays come to the mirror.</p></article>
    <article class="step"><span class="step-num">02</span><h3>The mirror sends the light to F.</h3><p>The reflected rays converge at the focal point.</p></article>
    <article class="step"><span class="step-num">03</span><h3>The pot at F gets hot.</h3><p>The pot takes in solar energy. It cooks the food.</p></article>
  </div>
</section>`;

export const mirrorCompare = `
<section class="section" id="compare" aria-labelledby="compare-title">
  <div class="section-head"><span class="eyebrow">4 · The structure</span><h2 id="compare-title">The solar oven and a concave mirror</h2></div>
  <p>The solar oven works like a concave mirror. The table shows the match.</p>
  <div class="compare-wrap"><table class="compare"><thead><tr><th>A concave mirror</th><th>The Solar Oven</th></tr></thead><tbody>
    <tr><td>It is a mirror that curves in.</td><td>The big dish is a concave mirror.</td></tr>
    <tr><td>A light source sends light to it.</td><td>The Sun is the light source.</td></tr>
    <tr><td>Incident rays hit the mirror.</td><td>Sunlight hits the dish.</td></tr>
    <tr><td>Reflected rays leave the mirror.</td><td>The light bounces off the dish.</td></tr>
    <tr><td>The reflected rays converge at the focal point F.</td><td>The pot sits at F.</td></tr>
    <tr><td>The focal length is the distance from the mirror to F.</td><td>The focal length f is 0.60 m.</td></tr>
    <tr><td>It is not a lens. The light reflects.</td><td>The oven uses reflection, not refraction.</td></tr>
  </tbody></table></div>
  <p>A lens uses refraction: light bends as it passes through glass or water. A mirror uses reflection: light bounces back. The Solar Oven uses a mirror, not a lens.</p>
</section>`;

export const stoveCompare = `
<section class="section" id="stove" aria-labelledby="stove-title">
  <div class="section-head"><span class="eyebrow">5 · The change</span><h2 id="stove-title">Old stove or Solar Oven?</h2></div>
  <p>A solar oven can replace a wood stove for cooking and boiling water. The table shows the change.</p>
  <div class="compare-wrap"><table class="compare"><thead><tr><th>Wood stove</th><th>The Solar Oven</th></tr></thead><tbody>
    <tr><td>Burns wood.</td><td>Uses solar energy from the Sun.</td></tr>
    <tr><td>Makes smoke.</td><td>Makes no smoke.</td></tr>
    <tr><td>Needs firewood.</td><td>Needs no wood.</td></tr>
    <tr><td>Cuts trees if wood is collected.</td><td>No trees are cut for fuel.</td></tr>
    <tr><td>Needs a fire.</td><td>Needs direct sunlight.</td></tr>
    <tr><td>Works at night and on cloudy days.</td><td>Works only in daylight and clear weather.</td></tr>
  </tbody></table></div>
  <div class="switch-box">
    <p class="switch-title">Why switch to the Solar Oven?</p>
    <p>The main reason is the environment. A wood stove burns wood and makes smoke. The smoke makes the air dirty. Cutting wood also takes away trees. The Solar Oven uses sunlight. It needs no wood and makes no smoke. So it protects the trees and the air.</p>
  </div>
</section>`;

export const tibet = `
<section class="section" id="tibet" aria-labelledby="tibet-title">
  <div class="section-head"><span class="eyebrow">6 · Why Tibet?</span><h2 id="tibet-title">Strong sunlight, high mountains — environment</h2></div>
  <p>Tibet is high above sea level. Many places are more than 3,000 m high. The air is thin and dry. More sunlight reaches the ground. There are many clear days.</p>
  <div class="fact"><span class="fact-number">3,500</span><span class="fact-label">hours of sunshine in Lhasa every year</span><span class="fact-cite">State Council Information Office</span></div>
  <p>This is a lot of sunlight. A solar oven needs strong, direct sunlight. Tibet has a lot of it. This is why the Solar Oven is suitable for Tibet. This is also the environmental reason: the Sun is clean energy, and using it can replace wood and reduce smoke.</p>
  <p>The Solar Oven works best when the Sun is high. It needs a clear sky. It does not work at night. It does not work well on very cloudy days.</p>
</section>`;

export const environment = `
<section class="section" id="environment" aria-labelledby="env-title">
  <div class="section-head"><span class="eyebrow">7 · The environment</span><h2 id="env-title">Two good reasons for the environment</h2></div>
  <p>For this manual, we choose the environment. The environment is the air, land, and trees around us. A solar oven is good for the environment in two ways.</p>
  <div class="data-grid">
    <article class="data-card"><span class="data-label">Less wood</span><strong class="data-number">36%</strong><p>In a one-year test in South Africa, families with a solar cooker saved 36% of their wood (GTZ). This means fewer trees are cut. Trees keep the soil on the hills. This is good for the land.</p></article>
    <article class="data-card"><span class="data-label">Cleaner air</span><strong class="data-number">3.2 million</strong><p>The World Health Organization says smoke in the home — household air pollution — caused about 3.2 million deaths in 2020. More than 237,000 of them were children under 5 (World Health Organization). Much of this smoke comes from cooking with wood, animal dung, coal, and other fuels. A solar oven burns no wood. It makes no smoke. This is good for the air at home.</p></article>
  </div>
  <p>For these two reasons, the Solar Oven can help protect the land and the air.</p>
</section>`;

export const useOven = `
<section class="section" id="use" aria-labelledby="use-title">
  <div class="section-head"><span class="eyebrow">8 · How to use it</span><h2 id="use-title">Cooking with the Sun</h2></div>
  <ol class="use-steps">
    <li><strong>Pick a sunny place.</strong> Put the oven on flat ground. There should be no trees or houses in the way. Use it in the middle of the day, when the Sun is high.</li>
    <li><strong>Turn the dish to the Sun.</strong> Use the small aiming tube on the rim. When the sunlight goes down the tube, the dish points at the Sun. Never look at the Sun.</li>
    <li><strong>Put the pot at F.</strong> Use a black pot. A black pot takes in more solar energy. Put it on the pot stand. The bottom of the pot must be at the focal point F. Close the lid.</li>
    <li><strong>Follow the Sun.</strong> Turn the dish a little every 20 to 30 minutes. The Sun moves in the sky. Keep the pot at F.</li>
    <li><strong>Take the pot safely.</strong> Use a cloth or gloves. The pot is very hot.</li>
  </ol>
</section>`;

export const safetySimple = `<p class="safety"><strong>Be safe:</strong> The focal point is very hot. Never look at it. Never put your hand or face at F. Use a cloth to move the pot. Keep children away. Do not leave the Solar Oven alone. If you see smoke or fire, move away and call for help.</p>`;

export const worksCited = `
<section class="section" id="references" aria-labelledby="ref-title">
  <div class="section-head"><span class="eyebrow">References</span><h2 id="ref-title">Works Cited</h2></div>
  <div class="works-cited">
    <p>GTZ. <em>Moving Ahead with Solar Cookers: Acceptance and Dissemination</em>. GTZ, 1999, www.gtz.de/de/dokumente/en-moving-ahead-with-solar-cookers-1999.pdf. Accessed 21 Dec. 2026.</p>
    <p>The Physics Classroom. “Ray Diagrams - Concave Mirrors.” <em>The Physics Classroom</em>, www.physicsclassroom.com/Class/refln/U13L3d.cfm. Accessed 21 Dec. 2026.</p>
    <p>State Council Information Office of the People’s Republic of China. “SCIO Press Conference on Promoting Long-Term Stability and High-Quality Development in Xizang in the New Era.” <em>English.scio.gov.cn</em>, 4 July 2024, english.scio.gov.cn/pressroom/2024-07/04/content_117291319_10.htm. Accessed 21 Dec. 2026.</p>
    <p>World Health Organization. “Household Air Pollution and Health.” <em>World Health Organization</em>, 2024, www.who.int/news-room/fact-sheets/detail/household-air-pollution-and-health. Accessed 21 Dec. 2026.</p>
  </div>
</section>`;

export default {
  MANUAL_CSS,
  manualHead,
  manualProblem,
  manualWhat,
  manualHow,
  manualHowSteps,
  mirrorCompare,
  stoveCompare,
  tibet,
  environment,
  useOven,
  safetySimple,
  worksCited,
};
