// 게임 설명 애니메이션. SHOW[게임](초)는 그 순간의 장면을 SVG로 돌려준다. 게임 화면과 초안 페이지가 함께 쓴다.
const SHOW = (() => {
const W='#f5f5f5',D='#1f2421',Y='#e6f56a',BL='#e89841',GR='#2d663d',SK='#ffd9b0',H1='#4b2a1a',H2='#1f2421';
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),lerp=(a,b,k)=>a+(b-a)*k,ease=k=>k<.5?2*k*k:1-2*(1-k)*(1-k),st=(t,a,d=.25)=>ease(cl((t-a)/d));
const txt=(x,y,s,str,f=W,a='middle')=>`<text x="${x}" y="${y}" font-size="${s}" fill="${f}" text-anchor="${a}">${str}</text>`;
const ln=(p,w,c)=>`<path d="${p}" fill="none" stroke="${D}" stroke-width="${w+13}" stroke-linecap="round" stroke-linejoin="round"/><path d="${p}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const X=(x,y,r)=>`<path d="M${x-r} ${y-r}L${x+r} ${y+r}M${x+r} ${y-r}L${x-r} ${y+r}" stroke="${D}" stroke-width="38" stroke-linecap="round"/><path d="M${x-r} ${y-r}L${x+r} ${y+r}M${x+r} ${y-r}L${x-r} ${y+r}" stroke="#ff5a3c" stroke-width="24" stroke-linecap="round"/>`;
// 사람. 발끝이 (0,0). hands: [화면 왼쪽 손, 화면 오른쪽 손], look: -1 왼쪽을 봄 ~ 1 오른쪽을 봄
function guy({x,y,s=1.25,shirt=BL,hair=H1,long=false,look=0,mouth='smile',hands=[[-92,-115],[92,-115]],o=1,front='',sq=0}){
  const e=look*42,arm=(k,h)=>{const sx=k*62,sy=-222,mx=(sx+h[0])/2+k*22,my=(sy+h[1])/2+(h[1]>-200?6:34);return ln(`M${sx} ${sy}Q${mx} ${my} ${h[0]} ${h[1]}`,38,shirt)+`<circle cx="${h[0]}" cy="${h[1]}" r="27" fill="${SK}" stroke="${D}" stroke-width="6"/>`};
  const m={smile:`<path d="M${e-13} -292q13 14 26 0" fill="none" stroke="${D}" stroke-width="6" stroke-linecap="round"/>`,flat:`<path d="M${e-10} -286h20" stroke="${D}" stroke-width="6" stroke-linecap="round"/>`,sad:`<path d="M${e-13} -280q13 -14 26 0" fill="none" stroke="${D}" stroke-width="6" stroke-linecap="round"/>`,open:`<ellipse cx="${e}" cy="-284" rx="17" ry="${20+sq}" fill="#8f2a1c" stroke="${D}" stroke-width="6"/>`}[mouth];
  return `<g opacity="${o}" transform="translate(${x} ${y}) scale(${s})">${long?`<path d="M-82 -350Q-98 -215 -70 -196H70Q98 -215 82 -350Z" fill="${hair}" stroke="${D}" stroke-width="6"/>`:''}${ln('M-28 -92L-32 -12',36,'#3a4a63')}${ln('M28 -92L32 -12',36,'#3a4a63')}<path d="M-62 2q0 -26 30 -26q24 0 24 26ZM8 2q0 -26 24 -26q30 0 30 26Z" fill="${W}" stroke="${D}" stroke-width="6" stroke-linejoin="round"/>
  <path d="M-74 -80Q-84 -250 0 -252Q84 -250 74 -80Z" fill="${shirt}" stroke="${D}" stroke-width="6"/><circle cy="-330" r="80" fill="${SK}" stroke="${D}" stroke-width="6"/>
  <circle cx="${e-26}" cy="-322" r="8" fill="${D}"/><circle cx="${e+26}" cy="-322" r="8" fill="${D}"/><circle cx="${e*.8-44}" cy="-300" r="10" fill="#ff9d7a99"/><circle cx="${e*.8+44}" cy="-300" r="10" fill="#ff9d7a99"/>${m}
  <path d="M-81 -334Q-84 -418 0 -418Q84 -418 81 -334Q${50+look*22} -376 ${-10+look*28} -368Q${-55+look*18} -364 -81 -334Z" fill="${hair}" stroke="${D}" stroke-width="6" stroke-linejoin="round"/>${front}${arm(-1,hands[0])}${arm(1,hands[1])}</g>`;
}
const bubble=(x,y,s,str,k=1,f=W,c=D,tail=0)=>{const w=[...str].length*s*.92+70,h=s*1.55;return k<=0?'':`<g transform="translate(${x} ${y}) scale(${k})"><path d="M${tail-22} ${-6}L${tail} 44L${tail+26} -6Z" fill="${f}" stroke="${D}" stroke-width="7" stroke-linejoin="round"/><rect x="${-w/2}" y="${-h}" width="${w}" height="${h}" rx="${h*.42}" fill="${f}" stroke="${D}" stroke-width="7"/><path d="M${tail-18} -4h40" stroke="${f}" stroke-width="12"/>${txt(0,-h/2+s*.34,s,str,c)}</g>`};
const tv=(x,y,w,h,str,f=D,c=Y,s=130)=>`<path d="M${x+w/2-70} ${y+h}h140l30 60h-200Z" fill="#363c39" stroke="${D}" stroke-width="7"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="24" fill="#1f2421" stroke="${D}" stroke-width="7"/><rect x="${x+20}" y="${y+20}" width="${w-40}" height="${h-40}" rx="12" fill="${f}"/>${txt(x+w/2,y+h/2+s*.35,s,str,c)}`;
const pill=(s,w=360)=>`<rect x="${960-w/2}" y="78" width="${w}" height="118" rx="59" fill="${D}"/>${txt(960,168,104,s,Y)}`;
const cap=(t,s0,str)=>`<g transform="translate(960 150) scale(${.85+.15*st(t,s0)})">${txt(0,30,90,str,Y)}</g>`;
const dots=(i,n)=>Array.from({length:n},(_,k)=>`<circle cx="${960+(k-(n-1)/2)*42}" cy="226" r="${k===i?12:8}" fill="${k===i?Y:'#f5f5f566'}"/>`).join('');
const foot=s=>txt(960,1003,46,s);
const FLOOR=`<path d="M108 800H1812V955H108Z" fill="#4a4d4f" stroke="${D}" stroke-width="7"/>`;
const rest=()=>[[-92,-115],[92,-115]];
// 권투 흉내: d 방향으로 번갈아 주먹 뻗기
const box=(t,d)=>{const p=Math.sin(t*11),a=Math.max(0,p),b=Math.max(0,-p);return d>0?[[20+a*150,-215],[100+b*85,-205]]:[[-100-b*85,-205],[-20-a*150,-215]]};

/* ===== 젓가락 콩 옮기기 ===== */
const bean=(x,y,s=1,r=0)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><ellipse rx="27" ry="21" fill="#f0c04a" stroke="${D}" stroke-width="5"/><ellipse cx="-8" cy="-7" rx="8" ry="5" fill="#fff3c4"/></g>`;
// 콩이 접시에 놓이는 자리: 아래층부터 쌓인다
const TOP=[[0,0],[-48,-28],[46,-34],[-44,34],[48,30],[0,-62],[0,62],[-88,0],[88,-2],[-80,-56],[80,-58],[-78,58],[80,56]];
// 한 번 옮기는 동작. u: 0~1. 집기 → 옮기기 → 놓기 → 돌아오기
const GRAB=.16,DROP=.62;
function tip(u,a,b,h){
  let x,y,held=u>=GRAB&&u<DROP,open;
  if(u<GRAB){const k=u/GRAB;x=a.x;y=a.y-(1-ease(k))*70;open=1-cl((k-.6)/.4)}
  else if(u<DROP){const k=ease((u-GRAB)/(DROP-GRAB));x=lerp(a.x,b.x,k);y=lerp(a.y,b.y,k)-Math.sin(k*Math.PI)*h-(k>.9?0:0);open=0}
  else{const k=ease((u-DROP)/(1-DROP));x=lerp(b.x,a.x,k);y=lerp(b.y,a.y-70,k)-Math.sin(k*Math.PI)*h*.5;open=cl((u-DROP)/.06)}
  return{x,y,held,open};
}
// n번 반복: 출발 접시에서 나간 수, 도착 접시에 들어온 수
function run(t,P,n){const c=Math.floor(t/P),on=t>=0&&c<n,u=on?t/P-c:0;return{on,u,out:t<0?0:Math.min(n,c+(on&&u>=GRAB?1:0)),inn:t<0?0:Math.min(n,c+(on&&u>=DROP?1:0))}}

function lane(y,col,ink,name,a,b,start,win,end){
  const X=[520,900,1280],n=[start-a.out,1+a.inn-b.out,b.inn];
  const pl=X.map((x,i)=>`<circle cx="${x}" cy="${y+8}" r="136" fill="#0a0c0b55"/><circle cx="${x}" cy="${y}" r="134" fill="${i===2?Y:W}" stroke="${D}" stroke-width="7"/><circle cx="${x}" cy="${y}" r="104" fill="${i===2?'#c5dd2c':'#dcdedd'}"/>${TOP.slice(0,n[i]).map(([p,q],k)=>bean(x+p*.9,y+q*.9,.92,k*53%90)).join('')}<circle cx="${x-112}" cy="${y-104}" r="36" fill="${D}"/>${txt(x-112,y-86,48,i+1)}`).join('');
  const hand=(r,i,side)=>{const T=r.on?tip(r.u,{x:X[i],y},{x:X[i+1],y},46):{x:X[i]+150,y,held:false,open:.7};const hx=T.x+side*30,hy=T.y+90,g=7+T.open*20,s=k=>`<line x1="${hx+k*8+side*8}" y1="${hy+30}" x2="${T.x+k*g}" y2="${T.y}" stroke="${D}" stroke-width="19" stroke-linecap="round"/><line x1="${hx+k*8+side*8}" y1="${hy+30}" x2="${T.x+k*g}" y2="${T.y}" stroke="#e2a765" stroke-width="10" stroke-linecap="round"/>`;
    return (T.held?bean(T.x,T.y,1.05,15):'')+s(-1)+s(1)+`<circle cx="${hx+side*4}" cy="${hy+14}" r="38" fill="#ffd9b0" stroke="${D}" stroke-width="7"/><rect x="${hx-34+side*8}" y="${hy+38}" width="76" height="42" rx="18" fill="${col}" stroke="${D}" stroke-width="7"/>`};
  return [`<rect x="108" y="${y-176}" width="1704" height="352" rx="34" fill="#4a4d4f" stroke="${D}" stroke-width="7"/><rect x="140" y="${y-62}" width="200" height="124" rx="20" fill="${col}" stroke="${D}" stroke-width="6"/>${txt(240,y+17,48,name,ink)}${pl}<g>${win?`<rect x="1470" y="${y-150}" width="320" height="300" rx="30" fill="${D}" stroke="${Y}" stroke-width="9"/>`:''}${txt(1630,y+(end&&win?20:46),150,n[2]+'개',win?Y:W)}${end&&win?txt(1630,y+110,72,'승리!',W):''}</g>`,end?'':hand(a,0,-1)+hand(b,1,1)];
}
// 이기는 팀(win)은 반복할 때마다 바뀐다
function beanShow(time){
  const LOOP=12.2,win=Math.floor(time/LOOP)%2,t=time%LOOP,g=t-.6,T=8.2,end=t>9.1,fast=[run(g,.86,9),run(g-.55,.9,8)],slow=[run(g,1.14,7),run(g-.7,1.25,5)];
  const sec=Math.round(60*(1-cl(g/T)));
  const L=lane(396,BL,D,'오렌지팀',...(win?slow:fast),10,end&&!win,end),R=lane(776,GR,'#fff','그린팀',...(win?fast:slow),10,end&&!!win,end);
  return `<rect x="780" y="78" width="360" height="118" rx="59" fill="${D}"/>${txt(960,168,104,end?'끝!':sec+'초',Y)}${txt(118,160,66,'젓가락 콩 옮기기',W,'start')}${txt(1800,160,60,'3번 접시만 점수!',Y,'end')}`+L[0]+R[0]+L[1]+R[1]+txt(960,1002,46,'첫 번째 사람 1번 → 2번 · 두 번째 사람 2번 → 3번 · 손으로 잡으면 무효',W);
}

/* ===== 몸으로 말해요 ===== */
const P4=[{x:790,hair:H1},{x:1080,hair:H2,long:true},{x:1370,hair:'#6b6460'},{x:1660,hair:'#7a3b1c',long:true}];
function mimeShow(T){
  const L=14.6,t=T%L,S=[3.2,6.6,8.9],E=[6.6,8.9,11.2],fin=11.2;
  const step=t<3.2?0:t<fin?1:2;
  let o=cap(t,[0,3.2,fin][step],['첫 사람만 5초 보기!','어깨 톡톡, 몸짓으로만!','마지막 사람이 외치기!'][step])+dots(step,3)+FLOOR;
  const see=t>.5&&t<3.1,n=Math.max(1,5-Math.floor((t-.6)/.5));
  o+=tv(130,400,450,310,step===2?'딩동댕!':see?'권투':'쉿!',step===2?Y:see?W:'#1f2421',step===2||see?D:'#f5f5f599',step===2?96:130);
  if(see)o+=`<circle cx="566" cy="404" r="58" fill="${Y}" stroke="${D}" stroke-width="7"/>${txt(566,429,72,n,D)}`;
  P4.forEach((p,i)=>{
    let look=1,hands=rest(),mouth='flat',y=890,sq=0;
    if(i===0&&t<3.2){const k=st(t,.4);look=1-2*k;mouth=k>.5?'smile':'flat'}
    if(i<3&&t>=S[i]&&t<E[i]){const u=t-S[i];mouth='smile';look=1;hands=u<.8?[[-92,-115],[150+Math.sin(u*24)*12,-232]]:box(u,1);if(i===0&&u<.25)look=-1+2*u/.25}
    if(i>0&&t>=S[i-1]&&t<E[i-1]){const u=t-S[i-1];look=1-2*st(u,.6);mouth=u>E[i-1]-S[i-1]-.6?'smile':'flat'}
    if(i===3&&t>=fin){const u=t-fin;look=0;mouth='open';sq=Math.abs(Math.sin(u*9))*5;y-=Math.abs(Math.sin(u*6))*(u<2?46:0);hands=[[-120,-385],[120,-385]]}
    else if(t>=fin+.5){look=1;hands=[[-60,-215],[60,-215]].map(([a,b])=>[a*(.35+.5*Math.abs(Math.sin(t*10))),b]);mouth='smile'}
    o+=guy({...p,y,look,hands,mouth,sq,s:1.2});
    o+=`<g><circle cx="${p.x}" cy="${926}" r="24" fill="${i===3?Y:D}"/>${txt(p.x,939,36,i+1,i===3?D:W)}</g>`;
  });
  for(let i=1;i<4;i++){const u=t-S[i-1],d=E[i-1]-S[i-1];if(u>.9&&u<d)o+=u<d-.6?bubble(P4[i].x,372,66,'?',st(u,.9)):bubble(P4[i].x,372,66,'!',st(u,d-.6,.15),Y)}
  if(t>=fin)o+=bubble(1610,330,92,'권투!',st(t,fin,.2),Y,D,40);
  return o+foot('나머지는 TV를 등지고 서기 · 소리 내면 무효 · 2분 동안 많이 맞히기');
}

/* ----- 라켓 ----- */
// 사람이 우리를 보고 있으므로 왼손은 화면 오른쪽이다
const racket=(hx,hy,tilt=0)=>`<g transform="translate(${hx} ${hy}) rotate(${tilt})"><path d="M-22 0H70" stroke="${D}" stroke-width="30" stroke-linecap="round"/><path d="M-22 0H70" stroke="#3b3f4a" stroke-width="18" stroke-linecap="round"/><ellipse cx="160" cy="-4" rx="100" ry="30" fill="#ffffff55" stroke="${D}" stroke-width="22"/><ellipse cx="160" cy="-4" rx="100" ry="30" fill="none" stroke="#ff5a3c" stroke-width="11"/><path d="M110 -26V18M143 -31V24M177 -31V24M210 -26V18M66 -4H254" stroke="${W}" stroke-width="4"/></g>`;
const ball=(x,y,r=30)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${Y}" stroke="${D}" stroke-width="6"/><path d="M${x-r*.75} ${y-r*.6}Q${x-r*.1} ${y} ${x-r*.75} ${y+r*.6}M${x+r*.75} ${y-r*.6}Q${x+r*.1} ${y} ${x+r*.75} ${y+r*.6}" fill="none" stroke="${W}" stroke-width="5"/>`;
// n번 튕기고 (drop이면) 떨어뜨린다. 반환: 횟수, 떨어졌는지, 그림
function juggle({x,y,s,t,P,n,drop,h=250,shirt,hair,long,happy,extra=''}){
  const c=Math.floor(t/P),fell=drop&&t>n*P,cnt=t<0?0:Math.min(n,c),u=t<0?.5:t/P-c,idle=!drop&&c>=n;
  const hit=fell||t<0||idle?0:Math.max(0,1-Math.min(u,1-u)*7),hx=118,hy=-150-hit*16;
  let bx=hx+160,by=hy-52;
  if(!fell&&!idle&&t>=0)by=-150-52-4*u*(1-u)*h;
  if(t<0)by=-202-h*.0;
  let sad=false;
  if(fell){const v=t-n*P;sad=v>.5;const up=Math.min(v/.75,1);bx=hx+160+up*80;by=v<.75?-202+(-4*up*(1-up)*150)+up*172:-30-Math.abs(Math.sin((v-.75)*6))*70*Math.max(0,1-(v-.75)/1.3)}
  const hands=happy?[[-98,-425],[hx,hy]]:sad?[[-60,-300],[hx,-110]]:[[-92,-115],[hx,hy]];
  const g=guy({x,y,s,shirt,hair,long,look:fell?.7:happy?0:.6,mouth:happy?'open':sad?'sad':'smile',hands});
  return{cnt,fell,svg:`<g transform="translate(${x} ${y}) scale(${s})">${racket(hx,sad?-110:hy,sad?18:0)}</g>`+g+`<g transform="translate(${x} ${y}) scale(${s})">${idle&&happy?'':ball(bx,by)}${extra}</g>`};
}
/* ===== 라켓 공 튕기기 ===== */
function racketShow(T){
  const S=[0,3.6,7.2,11],L=14.8,t=T%L,win=Math.floor(T/L)%2,k=S.filter(a=>t>=a).length-1,u=t-S[k],cx=860,by=930,s=1.55;
  let o=cap(t,S[k],['왼손으로 튕기기!','공은 눈높이보다 높게!','떨어뜨리면 거기까지!','많이 튕긴 사람이 승리!'][k])+dots(k,4);
  if(k===3){const hi=Math.floor(12*cl(u/1.6)),lo=Math.min(5,hi),e=u>1.8;
    [[108,BL,D,'오렌지팀',H1,false,win?lo:hi,!win],[975,GR,'#fff','그린팀',H2,true,win?hi:lo,!!win]].forEach(([x,c,ink,n,h,l,v,w])=>{o+=`<rect x="${x}" y="270" width="837" height="680" rx="34" fill="#4a4d4f" stroke="${w&&e?Y:D}" stroke-width="${w&&e?14:7}"/><rect x="${x+400}" y="330" width="380" height="120" rx="24" fill="${c}" stroke="${D}" stroke-width="6"/>${txt(x+590,416,80,n,ink)}${txt(x+590,650,210,v,w?Y:W)}${txt(x+590,740,60,w&&e?'승리!':'번',W)}`+guy({x:x+215,y:915-(w&&e?Math.abs(Math.sin(u*6))*30:0),s:1.3,shirt:c,hair:h,long:l,mouth:e?(w?'open':'sad'):'flat',hands:w&&e?[[-120,-385],[120,-385]]:rest()})});
    return o+foot('3판 2선승 · 배점 2배 · 점수는 예시')}
  o+=FLOOR;
  const j=juggle({x:cx,y:by,s,t:u-.2,P:.66,n:k===2?3:99,drop:k===2,h:190,shirt:BL,hair:H1});
  if(k===1)o+=`<path d="M560 ${by-322*s}H1560" stroke="${Y}" stroke-width="9" stroke-dasharray="26 20"/>${txt(1580,by-322*s+18,54,'눈높이',Y,'start')}`;
  o+=j.svg;
  if(k===0)o+=X(cx-92*s,by-115*s,34)+txt(cx-92*s-90,by-115*s+18,56,'오른손',W,'end')+bubble(cx+118*s+18,by-235*s,60,'왼손',st(u,.2),Y,D,-20)+txt(1610,560,54,'왼손잡이는',W)+txt(1610,630,54,'오른손으로!',W);
  if(k>0){o+=`<rect x="190" y="430" width="300" height="230" rx="30" fill="${D}" stroke="${j.fell?'#ff5a3c':W}" stroke-width="8"/>${txt(340,600,170,j.cnt,Y)}${txt(340,740,54,j.fell?'기록 끝!':'번',W)}`}
  return o+foot('한 명씩 차례로 30초 동안 많이 튕기기');
}

/* ===== 이구동성 ===== */
// 예시 단어 '무지개떡'은 실제 문제 목록에 없는 단어여야 한다
const WD=[...'무지개떡'],RP=[{hair:H1},{hair:H2,long:true},{hair:'#6b6460'},{hair:'#7a3b1c',long:true}];
const tile=(x,y,c,s=1,f=W,k=D)=>`<g transform="translate(${x} ${y}) scale(${s})"><rect x="-75" y="-82" width="150" height="164" rx="22" fill="#0a0c0b66" transform="translate(0 10)"/><rect x="-75" y="-82" width="150" height="164" rx="22" fill="${f}" stroke="${D}" stroke-width="7"/>${txt(0,42,118,c,k)}</g>`;
const cup=[[-66,-262],[66,-262]],near=[[-62,-150],[62,-150]];
// 앉아서 오른쪽(TV 반대쪽)을 보는 팀원
const seat=(x,y,s,p)=>guy({x,y,s,...p})+`<rect x="${x-98*s}" y="${y-104*s}" width="${196*s}" height="${112*s}" rx="${18*s}" fill="#e2a765" stroke="${D}" stroke-width="7"/>`;
const SEATP=[{hair:'#1f2421'},{hair:'#8a4a22',long:true},{hair:H1}];

function unisonShow(T){
  const L=11.4,t=T%L,cnt=t>1.6&&t<3.4,sh=t>=3.4&&t<6,v=t-3.4,ans=t>=7.2,peek=t>=9.2;
  const n=Math.min(2,Math.floor((t-1.6)/.6)),RX=[1190,1370,1550,1730];
  let o=txt(118,160,66,'이구동성',W,'start')+txt(1800,160,60,'60초 동안 많이 맞히기!',Y,'end')+FLOOR;
  o+=tv(128,430,340,250,t>.4?'무지개떡':'',t>.4?(ans&&!peek?Y:W):'#1f2421',D,74);
  SEATP.forEach((p,i)=>{const pk=peek&&i===0,me=ans&&!peek&&i===2;o+=seat(590+i*195,905,.9,{...p,look:pk?1-2*st(t,9.4,.3):1,mouth:me?'open':pk?'flat':ans?'smile':'flat',hands:me?[[-62,-150],[84,-400]]:near})});
  RP.forEach((p,i)=>{const j=sh?Math.abs(Math.sin(v*7))*Math.max(0,1-v/2)*22:0;o+=guy({...p,x:RX[i],y:905-j,s:.9,look:-1,mouth:sh?'open':'smile',hands:sh?cup:near});
    if(t>1&&!ans&&!sh)o+=tile(RX[i],440,WD[i],.82*st(t,1+i*.1,.2));
    if(sh&&v<=.2)o+=tile(RX[i],428,WD[i],.95+.1*Math.max(0,1-v*2),Y)});
  if(cnt)o+=`<g transform="translate(1460 300)"><rect x="-150" y="-72" width="300" height="126" rx="63" fill="${D}" stroke="${W}" stroke-width="7"/>${txt(0,28,92,['하나','둘','셋!'][n],Y)}</g>`;
  if(sh||t>=6&&!ans){for(let i=0;i<4;i++){const q=ease(cl((v-.2)/1)),x=lerp(RX[i],[640,770,900,1010][i],q),y=lerp(428,[392,330,400,322][i],q);if(v>.2)o+=`<g transform="rotate(${[-14,12,9,-10][i]*q} ${x} ${y})">${tile(x,y,WD[i],.95-.4*q,Y)}</g>`}
    if(v>1.6)o+=txt(560,440,80,'?',W)}
  if(ans&&!peek)o+=bubble(960,400,76,'무지개떡!',st(t,7.2,.2),Y,D,30);
  if(peek)o+=`<g transform="translate(590 410) scale(${st(t,9.7,.2)})">${X(0,0,46)}</g>`+(t>9.7?txt(960,300,84,'돌아보면 무효!',"#ffb09c"):'');
  const lab=(x,w,s,hot)=>`<rect x="${x-w/2}" y="${884}" width="${w}" height="62" rx="31" fill="${hot?Y:D}"/>${txt(x,930,42,s,hot?D:W)}`;
  return o+lab(785,470,'팀원: TV를 등지고 앉기',(t>=6&&t<9.2)||peek)+lab(1460,560,'대표 4명: 한 글자씩 동시에',t>1&&t<6)+foot('통과는 2번까지');
}

/* ===== 앞뒤 두 글자 ===== */
// 아래 세 게임의 예시(단어, 인물, 노래)는 실제 문제 목록에 없는 것만 쓴다
const RED='#ffb09c';
const qt=(x,y,c,o={})=>{const q=c==='?';return `<g transform="translate(${x} ${y}) scale(${(o.s??1)*(o.fx??1)} ${o.s??1})"><rect x="-112" y="-124" width="224" height="260" rx="26" fill="${D}"/><rect x="-112" y="-134" width="224" height="256" rx="26" fill="${q?'#3a3f3c':o.f||W}" stroke="${D}" stroke-width="7"/>${txt(0,58,q?170:176,c,q?Y:D)}</g>`};
// 문제 카드. ans(0~1): 물음표가 뒤집히며 답이 나온다
const quiz4=(x,y,w,back,ans,f=Y,s=1)=>[...w].map((c,i)=>{const hid=back?i<2:i>1,k=hid?ans:1;return qt(x+(i-1.5)*252*s,y,hid&&k<.5?'?':c,{s,fx:hid?Math.max(.04,Math.abs(1-2*k)):1,f:hid?f:W})}).join('');
const cheer=[[-120,-385],[120,-385]],think=[[-92,-115],[50,-262]];
function pairShow(T){
  const Q=[['역지사지',0],['동분서주',1],['다다익선',0],['주객전도',1],['일취월장',0,1],['막상막하',1]],P=1.75,L=P*6+1.6,t=T%L,i=Math.min(5,Math.floor(t/P)),u=t-i*P,end=t>P*6,[w,back,bad]=Q[i],said=u>.65;
  const cnt=Q.slice(0,i+(said||end?1:0)).filter(q=>!q[2]).length,sec=Math.max(0,Math.round(120*(1-t/(P*6))));
  let o=txt(118,160,66,'앞 두 글자, 뒤 두 글자',W,'start')+pill(end?'끝!':Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0'))+txt(1800,160,66,'최대 40문제!',Y,'end')+FLOOR;
  const inn=end?1:st(u,0,.2);
  o+=`<g transform="translate(${(1-inn)*260} 0)" opacity="${inn}">`+quiz4(660,500,w,back,end?1:st(u,.8,.3),bad?RED:Y)+`<g>${txt(660+(back?252:-252),330,64,back?'뒤 두 글자!':'앞 두 글자!',W)}</g></g>`;
  o+=guy({x:1500,y:912-(said&&!bad?Math.abs(Math.sin((u-.65)*6))*20:0),s:1.2,look:said?0:-1,mouth:end?'smile':said?(bad?'sad':'open'):'flat',hands:end?cheer:said&&!bad?[[-92,-115],[105,-395]]:think});
  if(said&&!end)o+=bubble(1500,345,80,bad?'어…':(back?w.slice(0,2):w.slice(2))+'!',st(u,.65,.1),bad?W:Y);
  if(said)o+=txt(660,752,84,bad?'땡! 바로 다음':'딩동댕!',bad?RED:Y);
  o+=`<rect x="1662" y="560" width="150" height="170" rx="24" fill="${D}" stroke="${W}" stroke-width="7"/>${txt(1737,680,110,cnt,Y)}${txt(1737,780,44,'맞힌 수',W)}`;
  return o+foot('앞이 나올지 뒤가 나올지는 아무도 모름 · 틀리면 바로 다음 문제');
}

/* ===== 인물 퀴즈 ===== */
// 실제 문제에 없는 예시 인물
const PIC={
 산타클로스:`<rect x="-150" y="-190" width="300" height="380" fill="#9fd0e8"/><path d="M-130 190Q-120 80 0 80Q120 80 130 190Z" fill="#d8352a" stroke="${D}" stroke-width="7"/><circle cy="-10" r="82" fill="${SK}" stroke="${D}" stroke-width="7"/><path d="M-84 0Q-96 128 0 132Q96 128 84 0Q44 34 0 26Q-44 34 -84 0Z" fill="#fff" stroke="${D}" stroke-width="7"/><path d="M-84 -48Q-60 -160 60 -150Q120 -130 118 -66Q90 -96 74 -50Z" fill="#d8352a" stroke="${D}" stroke-width="7"/><circle cx="118" cy="-58" r="22" fill="#fff" stroke="${D}" stroke-width="7"/><rect x="-96" y="-68" width="190" height="38" rx="19" fill="#fff" stroke="${D}" stroke-width="7"/><circle cx="-26" cy="-8" r="8" fill="${D}"/><circle cx="26" cy="-8" r="8" fill="${D}"/><circle cy="14" r="13" fill="#ff9d7a" stroke="${D}" stroke-width="5"/><path d="M-14 50q14 14 28 0" fill="none" stroke="${D}" stroke-width="7" stroke-linecap="round"/>`,
 눈사람:`<rect x="-150" y="-190" width="300" height="380" fill="#6f8fc9"/><circle cy="110" r="100" fill="#fff" stroke="${D}" stroke-width="7"/><circle cy="-36" r="74" fill="#fff" stroke="${D}" stroke-width="7"/><path d="M-56 -92H56M-38 -96V-158H38V-96Z" fill="${D}" stroke="${D}" stroke-width="16" stroke-linejoin="round"/><circle cx="-24" cy="-48" r="8" fill="${D}"/><circle cx="24" cy="-48" r="8" fill="${D}"/><path d="M0 -34L46 -20L0 -14Z" fill="#ff8a3c" stroke="${D}" stroke-width="5"/><path d="M-66 28Q0 58 66 28" fill="none" stroke="#d8352a" stroke-width="24"/><circle cy="90" r="8" fill="${D}"/><circle cy="126" r="8" fill="${D}"/>`,
 로빈후드:`<rect x="-150" y="-190" width="300" height="380" fill="#ffd76a"/><path d="M-110 190Q-100 90 0 90Q100 90 110 190Z" fill="#3a8f4a" stroke="${D}" stroke-width="7"/><circle cy="6" r="86" fill="#ffd9b0" stroke="${D}" stroke-width="7"/><path d="M-92 -34Q-60 -150 40 -148Q86 -90 92 -34Z" fill="#3a8f4a" stroke="${D}" stroke-width="7"/><path d="M-104 -34H104" stroke="${D}" stroke-width="22" stroke-linecap="round"/><path d="M30 -128Q80 -170 100 -168Q80 -130 44 -108Z" fill="#fff" stroke="${D}" stroke-width="6"/><circle cx="-30" cy="0" r="9" fill="${D}"/><circle cx="26" cy="0" r="9" fill="${D}"/><path d="M-4 30H8" stroke="${D}" stroke-width="28" stroke-linecap="round"/><path d="M-4 30H8" stroke="#ffd9b0" stroke-width="15" stroke-linecap="round"/><path d="M-22 58q20 16 40 0" fill="none" stroke="${D}" stroke-width="7" stroke-linecap="round"/>`};
const pic=(x,y,n,s=1,rot=0)=>`<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><rect x="-172" y="-212" width="344" height="424" rx="14" fill="${D}" transform="translate(0 12)"/><rect x="-172" y="-212" width="344" height="424" rx="14" fill="${W}" stroke="${D}" stroke-width="7"/><svg x="-150" y="-190" width="300" height="380" viewBox="-150 -190 300 380">${PIC[n]}</svg></g>`;
function faceShow(T){
  const L=12.6,t=T%L,win=Math.floor(T/L)%2,Q=['산타클로스','눈사람','로빈후드'],lane=(x,c,ink,nm,p,a,ok,w)=>{const u=t-a,on=u>=0&&u<4.8,P=.8,i=Math.min(5,Math.max(0,Math.floor(u/P))),v=u-i*P,cn=u<0?0:ok.slice(0,Math.min(6,i+(v>.4?1:0))).filter(Boolean).length,end=t>10.6,sec=Math.max(0,Math.round(90*(1-cl(u/4.8)))),n=Q[(i+(x>900?1:0))%3];
    return `<rect x="${x}" y="222" width="837" height="728" rx="34" fill="#4a4d4f" stroke="${end&&w?Y:on?W:D}" stroke-width="${end&&w?14:on?10:7}"/><g opacity="${on||end||u<0&&x===108?1:.6}"><rect x="${x+30}" y="250" width="200" height="110" rx="20" fill="${c}" stroke="${D}" stroke-width="6"/>${txt(x+130,322,48,nm,ink)}<rect x="${x+607}" y="250" width="200" height="110" rx="24" fill="${D}"/>${txt(x+707,331,80,sec+'초',Y)}${on?pic(x+230,620,n,1,-3):`<g transform="translate(${x+230} 620) rotate(-3)"><rect x="-172" y="-212" width="344" height="424" rx="14" fill="${D}" stroke="${W}" stroke-width="7"/>${txt(0,70,200,u<0?'?':cn,Y)}${u>=0?txt(0,150,56,'명',W):''}</g>`}${guy({...p,x:x+620,y:925-(on&&v>.4&&ok[i]||end&&w?Math.abs(Math.sin(t*8))*18:0),s:1.12,look:on&&v<.4?-1:0,mouth:on&&v>.4?(ok[i]?'open':'sad'):end?(w?'open':'sad'):'smile',hands:end&&w?cheer:rest()})}${on&&v>.4?bubble(x+590,458,54,ok[i]?n+'!':'땡!',1,ok[i]?Y:RED):''}</g>`};
  const A=[1,1,0,1,1,1],B=[1,0,1,0,1,0];
  return txt(118,160,66,'이 사람 누구?',W,'start')+txt(1800,160,60,'한 명씩 90초!',Y,'end')+lane(108,BL,D,'오렌지팀',{hair:H1},.6,win?B:A,!win)+lane(975,GR,'#fff','그린팀',{shirt:GR,hair:H2,long:true},5.6,win?A:B,!!win)+foot('가위바위보로 이긴 사람이 한국 인물과 해외 인물 중 고르기 · 틀리면 바로 다음');
}

/* ===== 노래 맞히기 ===== */
const note=(x,y,s,c=Y)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M14 0V-88L66 -102V-16" fill="none" stroke="${D}" stroke-width="22" stroke-linejoin="round"/><path d="M14 0V-88L66 -102V-16" fill="none" stroke="${c}" stroke-width="11" stroke-linejoin="round"/><ellipse cx="0" cy="2" rx="22" ry="17" fill="${c}" stroke="${D}" stroke-width="6"/><ellipse cx="52" cy="-14" rx="22" ry="17" fill="${c}" stroke="${D}" stroke-width="6"/></g>`;
const speaker=(x,y,on,t)=>{const b=on?1+Math.abs(Math.sin(t*9))*.07:1;return `<g transform="translate(${x} ${y}) scale(${b})"><rect x="-115" y="-300" width="230" height="300" rx="28" fill="#1f2421" stroke="${D}" stroke-width="7"/><circle cy="-108" r="78" fill="#3d4340" stroke="${on?Y:W}" stroke-width="9"/><circle cy="-108" r="30" fill="${on?Y:'#1f2421'}"/><circle cy="-236" r="36" fill="#3d4340" stroke="${on?Y:W}" stroke-width="7"/></g>`+(on?[0,1,2,3].map(i=>{const q=(t*.7+i*.25)%1,d=i%2?1:-1;return `<g opacity="${1-q}">${note(x-20+d*(90+q*170),y-290-q*170+Math.sin(q*9+i)*14,.95,i%2?Y:W)}</g>`}).join(''):'')};
const crowd=(t,f)=>[[230,0],[430,0],[630,0],[1290,1],[1490,1],[1690,1]].map(([x,w],i)=>{const hair=[H1,H2,'#6b6460','#7a3b1c',H2,H1][i],long=[0,1,0,1,0,0][i],o=f(i)||{};return guy({x,y:905-(o.j||0),s:1,shirt:w?GR:BL,hair,long:!!long,look:w?-.8:.8,mouth:'smile',hands:rest(),...o})}).join('');
const UP=[[-92,-115],[84,-420]];
function songShow(T){
  const S=[0,3.6,6.6,9.8],L=13.4,t=T%L,k=S.filter(a=>t>=a).length-1,u=t-S[k],win=Math.floor(T/L)%2,me=win?3:2,bx=win?1290:630,ot=win?1:4,ox=win?430:1490;
  let o=cap(t,S[k],['전원 참여! 전주 듣기','알면 바로 손 들기!','제목을 맞히면 1점!','틀리면 상대 팀 기회!'][k])+dots(k,4)+FLOOR+speaker(960,860,k===0,t);
  o+=crowd(t,i=>k===0?{j:Math.abs(Math.sin(t*5+i*.4))*12,look:i<3?.8:-.8}:k===1?(i===me?{hands:UP,mouth:'open',look:0,j:u<1?Math.abs(Math.sin(u*8))*22:0}:u>.7&&i===ot?{hands:UP,mouth:'flat'}:{}):k===2?(i===me?{mouth:'open',look:0}:(i<3)===(me<3)&&u>1?{hands:[[-105,-385],[105,-385]],mouth:'open',look:0,j:Math.abs(Math.sin(u*7+i))*16}:{}):(i===me?{mouth:u>.9?'sad':'open',look:0}:i===ot&&u>1.5?{hands:UP,mouth:'open',look:0}:{}));
  if(k===1&&u>.4)o+=bubble(bx+(win?10:-10),420,60,'저요!',st(u,.4,.12),Y);
  if(k===1&&u>1.2)o+=txt(960,420,72,'먼저 든 사람!',W);
  if(k===2){o+=bubble(bx+(win?60:-60),425,62,'곰 세 마리!',st(u,.2,.12),Y);if(u>1)o+=`<g transform="translate(960 430) scale(${st(u,1,.2)})">${txt(0,30,150,'+1',Y)}</g>`}
  if(k===3){o+=bubble(bx+(win?40:-40),425,62,'학교종?',st(u,.2,.12),u>.9?RED:W);if(u>.9)o+=txt(960,420,120,'땡!',RED);if(u>1.5)o+=bubble(ox,425,62,'저요!',st(u,1.5,.12),Y)}
  return o+foot('노래 8곡 · 사회자가 지목한 사람만 답하기');
}

const wrap=f=>t=>`<svg viewBox="0 0 1920 1080" style="position:absolute;inset:0;width:100%;height:100%">${f(t)}</svg>`;
return {pair:wrap(pairShow),face:wrap(faceShow),song:wrap(songShow),unison:wrap(unisonShow),bean:wrap(beanShow),mime:wrap(mimeShow),racket:wrap(racketShow)};
})();
// 설명 화면이 떠 있는 동안 여러 화면(노트북, TV)을 같은 순간으로 움직인다
let showAt = 0;
const playShow = docs => {
  const e = docs.flatMap(d => [...d.querySelectorAll('[data-show]')]);
  if (!e.length) { showAt = 0; return; }
  showAt ||= Date.now(); const t = (Date.now() - showAt) / 1000; e.forEach(x => x.innerHTML = SHOW[x.dataset.show](t));
};
