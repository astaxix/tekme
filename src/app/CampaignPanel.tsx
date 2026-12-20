'use client';
import {ArrowRight, Check, Coins, Lightning, LockSimple} from '@phosphor-icons/react';
import {FIGHTERS} from '@/lib/fighters';
import './campaign-panel.css';

const chapters=[
 ['Live am Hafen','Deno hat den ersten Kampf schon angekündigt. Die Kamera läuft, bevor du den Ring betrittst.'],
 ['Zugriff verweigert','Robin wartet am Kontrollpult. Seit er die Tür hinter dir verriegelt hat, zählt nur noch der Kampf.'],
 ['Keine letzte Runde','Florian räumt den Tresen frei. Für ihn ist der Abend erst vorbei, wenn einer von euch liegen bleibt.'],
 ['Die letzte Lektion','Backennecker kennt deine bisherigen Kämpfe. Heute zeigt er dir, welche Fehler du noch immer machst.'],
 ['Hinter der Bühne','Laura hat das Licht gelöscht. Noch ehe du sie siehst, hörst du ihre Schritte hinter dem Vorhang.'],
 ['Die ganze Crew','Karin blockiert den Ausgang. Ihre Leute sehen zu und keiner rührt sich, bis sie das Zeichen gibt.'],
 ['Nach der Sprechstunde','Bettina hängt das Schild auf „Geschlossen“. Für dich macht sie heute eine letzte Ausnahme.'],
 ['Unter Beobachtung','Haraldo hat jeden deiner Kämpfe gesehen. Jetzt tritt er selbst aus dem Schatten.'],
 ['Klein heißt nicht harmlos','Die Arena wird still. Mila sieht dich an und lächelt, als hätte sie schon gewonnen.'],
] as const;

export default function CampaignPanel({nextStage,signedIn,onStart,onSignIn,busy=false}:{
 nextStage:number;signedIn:boolean;onStart:()=>void;onSignIn?:()=>void;busy?:boolean;
}){
 const total=chapters.length, cleared=Math.min(total,Math.max(0,Number.isFinite(nextStage)?Math.trunc(nextStage):0)), done=cleared===total;
 const rival=FIGHTERS[cleared], chapter=chapters[cleared];
 return <section className="tek-campaign" aria-labelledby="tek-campaign-title">
  <header className="tek-campaign-heading">
   <div><p>TEKME / SOLO-STORY</p><h2 id="tek-campaign-title">Kampagne</h2></div>
   <span className="tek-campaign-mode">9 KAPITEL</span>
  </header>
  <div className="tek-campaign-lead">
   <span className="tek-campaign-chapter-art" aria-hidden="true">{String(done?total:cleared+1).padStart(2,'0')}</span>
   <div className="tek-campaign-lead-copy">
   <div className="tek-campaign-kicker">{done?'STORY ABGESCHLOSSEN':`KAPITEL ${String(cleared+1).padStart(2,'0')} / ${String(total).padStart(2,'0')}`}</div>
   <h3>{done?'Du hast den Ring erobert':chapter?.[0]}</h3>
   <p>{done?'Alle neun Kämpfe gewonnen. Du hast die Kampagne abgeschlossen.':chapter?.[1]}</p>
   <div className="tek-campaign-progress"><progress value={cleared} max={total} aria-label="Abgeschlossene Kampagnenkämpfe"/><span>{cleared}/{total} Siege</span></div>
   {!done&&<button type="button" className="tek-campaign-start" disabled={busy} onClick={onStart}><span>{cleared?'Kampagne fortsetzen':'Kampagne starten'} <small>gegen {rival?.name}</small></span><ArrowRight aria-hidden="true"/></button>}
   </div>
  </div>
  {signedIn?<div className="tek-campaign-rewards" aria-label="Kampagnenbelohnungen"><span><Lightning aria-hidden="true"/>80 XP</span><span><Coins aria-hidden="true"/>35 Münzen</span><small>Pro Erstsieg · Finale zusätzlich 200 XP + 185 Münzen</small></div>:<div className="tek-campaign-guest"><span>Als Gast spielbar, aber ohne XP und Münzen.</span>{onSignIn&&<button type="button" onClick={onSignIn}>Anmelden</button>}</div>}
  <section className="tek-campaign-chapters" aria-label="Alle Kapitel">
   <div className="tek-campaign-route-label"><h3>Alle Kapitel</h3><span>STORY-ROUTE / {total} STATIONEN</span></div>
   <ol>{FIGHTERS.slice(0,total).map((fighter,i)=>{
    const state=i<cleared?'cleared':i===cleared?'current':'locked';
    return <li key={fighter.id} data-state={state} aria-current={state==='current'?'step':undefined}>
     <span className="tek-campaign-number">{String(i+1).padStart(2,'0')}</span>
     <div><strong>{chapters[i][0]}</strong><small>{fighter.name}</small></div>
     <span className="tek-campaign-state">{state==='cleared'?<><Check aria-hidden="true"/> Gewonnen</>:state==='current'?'Spielbar':<><LockSimple aria-hidden="true"/> Gesperrt</>}</span>
    </li>;
   })}</ol>
  </section>
 </section>;
}
