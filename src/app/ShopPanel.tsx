'use client';
import {ArrowRight,Coins,ShoppingBag} from '@phosphor-icons/react';
import './shop.css';

export default function ShopPanel({coins,onLogin}:{coins:number|null;onLogin:()=>void}){
 return <div className="shop-panel">
  <div className="eyebrow">NUR MIT SPIELMÜNZEN</div>
  <h2>SHOP</h2>
  <div className="shop-wallet" aria-label="Münzstand">
   <span className="shop-wallet-icon" aria-hidden="true"><Coins weight="duotone"/></span>
   <div><small>DEIN MÜNZSTAND</small><strong>{coins===null?'Nicht angemeldet':coins.toLocaleString('de-DE')+' Münzen'}</strong></div>
  </div>
  <div className="shop-empty">
   <ShoppingBag weight="duotone" aria-hidden="true"/>
   <div><h3>Noch keine Items</h3><p>Du kannst schon Münzen sammeln. Für jeden Online-Sieg bekommst du 40 Münzen.</p></div>
  </div>
  {coins===null&&<button type="button" className="secondary shop-login" onClick={onLogin}>ZUM ACCOUNT <ArrowRight/></button>}
 </div>;
}
