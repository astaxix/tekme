'use client';
import {ArrowRight,GameController,SignIn,UserPlus} from '@phosphor-icons/react';
type Props={brand:React.ReactNode;onGuest:()=>void;onRegister:()=>void;onLogin:()=>void};
export default function GameEntry({brand,onGuest,onRegister,onLogin}:Props){
 return <section className="game-entry" aria-label="Willkommen bei TekMe">
  <div className="entry-scene"/><div className="entry-vignette"/>
  <header className="entry-header">{brand}<span>DEINE CREW. DEINE ARENA.</span></header>
  <div className="entry-body"><div className="entry-copy"><span className="eyebrow">BEREIT FÜR DEIN ERSTES DUELL?</span><h1>DEIN NAME.<br/><em>DEINE ARENA.</em></h1><p>Sieben Fighter. Vierzehn Specials.<br/>Und ein Platz für dich.</p></div>
   <div className="entry-options"><button className="primary entry-guest" onClick={onGuest}><GameController weight="duotone"/><span>ALS GAST SPIELEN<small>Direkt loslegen, ohne Anmeldung</small></span><ArrowRight/></button><button className="secondary" onClick={onRegister}><UserPlus/><span>ACCOUNT ERSTELLEN</span><ArrowRight/></button><button className="entry-login" onClick={onLogin}><SignIn/>Schon dabei? <strong>Anmelden</strong><ArrowRight/></button><p className="entry-benefit">Mit Account sammelst du bei Online-Siegen XP und Münzen. Skins folgen später.</p></div>
  </div><div className="entry-footer"><span>1 VS 1 · SPIELE MIT DEINEN FREUNDEN</span><span>IM QUERFORMAT KÄMPFEN</span></div>
 </section>;
}
