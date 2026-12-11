const DAY=86400000;
export function activeShopEvent(now=Date.now()){
 const d=new Date(now),y=d.getUTCFullYear(),m=d.getUTCMonth(),day=d.getUTCDate();let event;
 if(m===11||m===0&&day<=6)event={id:'winter-lights',name:m===11&&day>=18?'Christmas Starlight Sale':'Winter Lights Holiday Sale',theme:'winter',startsAt:Date.UTC(m===0?y-1:y,11,1),endsAt:Date.UTC(m===11?y+1:y,0,7)};
 else if(m===1)event={id:'kindred-hearts',name:'Kindred Hearts Sale',theme:'rose',startsAt:Date.UTC(y,1,1),endsAt:Date.UTC(y,2,1)};
 else if(m>=2&&m<=3)event={id:'spring-bloom',name:'Spring Blossom Sale',theme:'spring',startsAt:Date.UTC(y,2,1),endsAt:Date.UTC(y,4,1)};
 else if(m>=5&&m<=7)event={id:'summer-voyage',name:m===6?'Midsummer Meteor Sale':'Summer Voyage Sale',theme:'summer',startsAt:Date.UTC(y,m===6?6:5,1),endsAt:Date.UTC(y,m===6?7:8,1)};
 else if(m===9)event={id:'moonlit-masquerade',name:'Moonlit Masquerade Sale',theme:'eclipse',startsAt:Date.UTC(y,9,1),endsAt:Date.UTC(y,10,1)};
 else if(m===10)event={id:'harvest-stars',name:'Harvest of Stars Sale',theme:'gold',startsAt:Date.UTC(y,10,1),endsAt:Date.UTC(y,11,1)};
 else event={id:'showcase',name:'The Celestial Showcase',theme:'azure',startsAt:Math.floor(now/(2*DAY))*2*DAY,endsAt:(Math.floor(now/(2*DAY))+1)*2*DAY,promotional:false};
 const promo=event.promotional!==false;return{...event,promotional:promo,maxDiscount:promo?60:20,momentIndex:Math.floor(now/(2*DAY))%3,signatureDiscount:promo?40:20,collectionDiscount:promo?50:15,momentDiscount:promo?60:15,gemDiscount:promo?20:0};
}

const saleNotices=new Set();
export function claimSaleNotice(event,account,storage){
 if(!event?.promotional||!(event.maxDiscount>0))return false;
 const key='starlight-sale:'+account+':'+event.id+':'+event.startsAt;
 try{if(storage?.getItem(key))return false;}catch{}
 if(saleNotices.has(key))return false;
 try{storage?.setItem(key,'seen');}catch{if(saleNotices.has(key))return false;}
 saleNotices.add(key);return true;
}
