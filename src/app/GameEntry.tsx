'use client';

import {ArrowRight,GameController,SignIn,UserPlus} from '@phosphor-icons/react';

type Props={brand:React.ReactNode;onGuest:()=>void;onRegister:()=>void;onLogin:()=>void};

export default function GameEntry({brand,onGuest,onRegister,onLogin}:Props){
 return <section className="launch-screen" aria-labelledby="launch-title">
  <div className="launch-art" aria-hidden="true"/>
  <header className="launch-header">
   {brand}
   <span className="launch-edition"><i aria-hidden="true"/> 1 GEGEN 1</span>
  </header>
  <div className="launch-body">
   <div className="launch-copy">
    <div className="launch-kicker"><span aria-hidden="true"/> TEKME ARCADE</div>
    <h1 id="launch-title">Ab in die<br/><em>Arena.</em></h1>
    <p>Acht Fighter. Vierundzwanzig Specials. Wer holt sich den dritten Rundensieg?</p>
   </div>
   <div className="launch-panel">
    <div className="launch-panel-label"><GameController weight="duotone" aria-hidden="true"/> SPIEL STARTEN</div>
    <button className="launch-action launch-guest" type="button" onClick={onGuest}>
     <span><strong>Als Gast spielen</strong><small>Direkt loslegen, ohne Anmeldung</small></span><ArrowRight weight="bold" aria-hidden="true"/>
    </button>
    <div className="launch-account">
     <button className="launch-action" type="button" onClick={onLogin}><SignIn weight="bold" aria-hidden="true"/> Anmelden</button>
     <button className="launch-action" type="button" onClick={onRegister}><UserPlus weight="bold" aria-hidden="true"/> Account erstellen</button>
    </div>
    <p>Online-Siege bringen dir mit einem Account XP und Münzen.</p>
   </div>
  </div>
  <footer className="launch-footer"><span>TRAINING & ONLINE-DUELLE</span><span>IM QUERFORMAT SPIELEN</span></footer>
 </section>;
}
