const Draw=(()=>{
  const {range,gcd,rootOrder,lattice}=Algebra;
  const colors=['#d42d39','#1565bd','#098447','#8539a6','#cd6400','#885034','#007e86','#b72b78','#5653ba','#77770c','#87604e','#33748e'];
  const ink='#1b333e',red=colors[0],teal='#096b60',tau=Math.PI*2;
  const color=i=>['#e33441','#2079df','#109a54','#a149c7','#e47812','#ad5a3a','#0098a3','#d53889','#6962d3','#94910b','#a8755b','#398da8'][i]||'hsl('+(i*137.508%360)+' 70% 44%)';
  const polar=(a,r)=>[r*Math.cos(tau*a),-r*Math.sin(tau*a)];
  const move=(p,q,t)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t];
  const at=([x,y])=>'translate('+x+' '+y+')';
  const circle=(p,r,fill,stroke='none',sw=1.5,other='')=>`<circle cx="${p[0]}" cy="${p[1]}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" ${other}/>`;
  const path=(d,c,w,attr='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" ${attr}/>`;
  const text=(p,txt,fs=18,c=ink,attr='')=>`<text x="${p[0]}" y="${p[1]+.31*fs}" text-anchor="middle" font-size="${fs}" font-family="Book,serif" fill="${c}" ${attr}>${txt}</text>`;
  const svg=(body,label,w=500,h=416,attr='')=>`<svg viewBox="${-w/2} ${-h/2} ${w} ${h}" role="group" aria-label="${label}" ${attr}>${body}</svg>`;
  const exp=(base,e)=>e===0?'1':`<tspan font-family="Letter,serif">${base}</tspan>`+(e===1?'':`<tspan dy="-.49em" font-size="70%">${e}</tspan>`);
  const nodeAttrs=(action,x,title)=>`data-act="${action}" data-val="${x}" role="button" tabindex="0" aria-label="${title}"><title>${title}</title>`;
  function tip(p,angle,c,l) {
    return `<path transform="${at(p)} rotate(${angle*360/tau})" d="M0 0L${-l} ${-l*.43}L${-.79*l} 0L${-l} ${l*.43}Z" fill="${c}"/>`;
  }
  // Trim the line to the two node disks. A quadratic bend separates inverse arrows.
  function edge(p,q,r,c,w,directed=true,bend=0,head=.5) {
    const dx=q[0]-p[0],dy=q[1]-p[1],len=Math.hypot(dx,dy);
    if(len<2*r+.01) return '';
    const a=move(p,q,r/len),b=move(q,p,r/len),m=move(a,b,.5);
    const h=[m[0]-dy*bend/len,m[1]+dx*bend/len];
    let out=path('M'+a+'Q'+h+' '+b,c,w);
    if(directed) {
      const s=move(a,h,head),t=move(h,b,head);
      // tip() anchors the nose. Center the entire head on the visible chord.
      const length=Math.min(w*4.4,(len-2*r)*.62);
      const angle=Math.atan2(t[1]-s[1],t[0]-s[0]);
      const [x,y]=move(s,t,head);
      const offset=Math.min(length/2,(1-head)*(len-2*r)*.8);
      out+=tip([x+offset*Math.cos(angle),y+offset*Math.sin(angle)],angle,c,length);
    }
    return out;
  }
  function loop(p,r,c,w) {
    const angle=Math.atan2(p[1],p[0]);
    return `<g transform="${at(p)} rotate(${angle*360/tau})">`+
     path(`M0 0 C${r*3} ${-r*3} ${r*3} ${r*3} 0 0`,c,w)+tip([2.21*r,.38*r],1.96,c,Math.min(r,w*4))+'</g>';
  }
  const decimal=x=>Math.abs(x)<1e-8?'0':String(+x.toFixed(3)).replace('-','−');
  function cartesian(n,k) {
    const x=Math.cos(tau*k/n),y=Math.sin(tau*k/n);
    const known=[[1,'1'],[.5,'1/2'],[Math.sqrt(2)/2,'√2/2'],[Math.sqrt(3)/2,'√3/2'],[0,'0']];
    const part=v=>known.find(a=>Math.abs(a[0]-Math.abs(v))<1e-8)?.[1];
    const exact=!!(part(x)&&part(y));
    const f=v=>exact?part(v):decimal(Math.abs(v));
    let out=f(x)==='0'?'':(x<0?'−':'')+f(x);
    if(f(y)!=='0') out+=(y<0?'−':out?'+':'')+(f(y)==='1'?'':f(y))+'i';
    return {exact,out};
  }
  function roots(n,rows,prefs) {
    const {arrows,labels,axes}=prefs;
    const col=Object.fromEntries(rows.map(({d},i)=>[d,color(i)]));
    const rad=151;
    let back=axes?path('M-221 0H221 M0 -188V188','#b4c4c8',1.15)+text([211,-14],'Re',14,'#627781')+text([36,-184],'Im',14,'#627781'):'';
    back+=circle([0,0],rad,'none','#9aafb2',1.4,'stroke-dasharray="5 5"');
    let lines='',dots='';
    const fs=labels==='power'?Math.min(25,750/n):Math.min(17,240/n);
    const skip=Math.max(1,Math.ceil((labels==='power'?n/32:n/12)));
    for(let k=0;k<n;k++) {
      const d=rootOrder(n,k),c=col[d],t=k/n,p=polar(t,rad);
      const r=Math.min(7.2,370/n),width=Math.min(2.8,135/n);
      const angle=-tau*t;
      if(arrows) lines+=`<g data-d="${d}">`+path('M0 0L'+polar(t,rad-r-4),c,width)+tip(polar(t,rad-r-1),angle,c,Math.min(13,430/n))+'</g>';
      let label='';
      if(labels!=='off'&&k%skip===0&&(k===0||k<=n-skip)) {
        let str=exp('ζ',k),size=Math.max(14,fs),radius=rad+28;
        if(labels==='exp') {
          str=k===0?'1':exp('e',2*k+'πi/'+n);
          size=20;
        }
        if(labels==='cart') {
          const {exact,out}=cartesian(n,k);
          str=(exact?'':'≈')+out;
          size=n>12?13.5:16;
        }
        const pos=polar(t,radius);
        if(labels!=='power') pos[0]+=Math.cos(angle)*(labels==='cart'?Math.max(0,str.length*4.1-9):17);
        label=text(pos,str,size,c,'class="rootlabel"');
      }
      dots+=`<g data-k="${k}" data-d="${d}" class="root" ${nodeAttrs('root',k,'Exponent '+k+', order '+d)}`+
        circle(p,Math.min(15,420/n),'transparent')+circle(p,r+5,'none',c,2,'class="halo"')+circle(p,r,c,'white',Math.min(1.6,r*.26))+label+'</g>';
    }
    if(arrows&&n<19&&n>2) {
      back+=path('M35 0A35 35 0 0 0 '+polar(1/n,35),ink,1.5)+tip(polar(1/n,35),-tau/n-Math.PI/2,ink,6)+text(polar(.5/n,55),'θ',17,ink,'class="mi"');
    }
    return svg(back+lines+circle([0,0],2.7,ink)+dots,'The '+n+' roots on the unit circle');
  }
  function groupPositions(G) {
    const {els,basis,powers,span,op,orders,units}=G;
    const pos={},size=els.length;
    if(!units || basis.length<=1) {
      const cycle=units&&size>1?powers(basis[0]):els;
      cycle.forEach((a,i)=>pos[a]=polar(i/size,size===1?0:size===2?115:158));
    } else {
      const [x,...rest]=basis, m=orders[x],rows=span(rest);
      if(m===2&&rows.length===2) {
        [G.id,x,op(x,rest[0]),rest[0]].forEach((a,i)=>pos[a]=polar(3/8-i/4,159));
      } else if(rows.length===2||size===8&&m===2) {
        const outer=size===8&&m===2?[G.id,x,op(x,rest[0]),rest[0]]:powers(x);
        outer.forEach((a,i)=>{
          const angle=i/outer.length+(outer.length===4?1/8:0);
          pos[a]=polar(angle,174);
          pos[op(a,rest.at(-1))]=polar(angle,m<12?91:118);
        });
      } else {
        // Parallel copies of the longest cycle, with a separate center for each coset.
        // Four cosets form a square, with the C4 quotient in perimeter order.
        const cols=Math.ceil(Math.sqrt(rows.length)),count=Math.ceil(rows.length/cols);
        if(rows.length===4&&rest.length===1)[rows[2],rows[3]]=[rows[3],rows[2]];
        const pitch=Math.min(462/cols,383/count);
        rows.forEach((a,i)=>powers(x).forEach((b,j)=>{
          const [dx,dy]=polar((j+.25)/m,pitch*.397);
          pos[op(a,b)]=[dx+pitch*(i%cols-(cols-1)/2),dy+pitch*(Math.floor(i/cols)-(count-1)/2)];
        }));
      }
    }
    let spacing=100;
    const pts=Object.values(pos);
    for(let i=0;i<size;i++)for(let j=0;j<i;j++)
      spacing=Math.min(spacing,Math.hypot(pts[i][0]-pts[j][0],pts[i][1]-pts[j][1]));
    return G.layout={pos,r:Math.min(21,spacing*(size>16?.277:.315))};
  }
  function edgeLayer(body,i,count){
    const opacity=i>0&&count>16?.64:1;
    return `<g data-layer="${i}" opacity="${opacity}">${body}</g>`;
  }
  function graph(G,opts) {
    const {gens,focus,cosets,notation,subset}=opts;
    const {n,els,op,orders,units,id}=G;
    const {pos,r}=G.layout||groupPositions(G);
    const H=subset||new Set(G.span(gens));
    const w=Math.min(3.1,r*.25);
    let body='';
    const layers=[];
    gens.forEach((g,i)=>{
      let layer='';
      const c=units?autoColor(i):color(i),inv=gens.some(b=>op(b,g)===id)&&orders[g]>2;
      for(const a of els) {
        const b=op(a,g);
        if((!cosets && !H.has(a))||(orders[g]===2 && a>b)) continue;
        const width=els.length>16?w*(i?.57:1.32):w;
        const line=a===b?loop(pos[a],r,c,width):edge(pos[a],pos[b],r,c,width,orders[g]!==2,inv?r*.95:0);
        layer+=H.has(a)&&H.has(b)?line:`<g opacity="${subset?.14:.55}">${line}</g>`;
      }
      layers.unshift(edgeLayer(layer,i,els.length));
    });
    body+=layers.join('');
    for(const a of els) {
      const on=H.has(a),selected=a===focus&&!units;
      const fill=a===id&&!units?'#ffed9f':selected?'#ffe2de':on?'#f4f8f8':'#fff';
      const label=units||notation==='add'?a:exp('ζ',a);
      const fs=Math.min(20,r*(String(a).length>2?.74:.94));
      body+=`<g class="vertex" data-member="${a}" opacity="${on||cosets&&!subset?1:.38}" ${nodeAttrs('member',a,'Element '+a+', order '+orders[a])}`+
        circle(pos[a],r,fill,selected?red:'#344950',Math.min(r*.14,selected?2.6:1.6))+
        text(pos[a],label,fs)+'</g>';
    }
    return svg(body,'Cayley graph modulo '+n,500,gens.includes(id)?450:G.els.length===4&&G.basis.length===2?330:405);
  }
  // A step s sends r^j to r^(sj). Only the image of the original cycle
  // survives when s is a nonunit. Fractional frames move either tips or vertices.
  function wiring(n,s,from=s,t=1,mode='arrows',mini=false,notation='r',trace=null) {
    const rad=153,r=Math.min(19,287/n),w=Math.min(mini?7.5:3.2,155/n);
    const P=j=>polar(j/n,rad);
    if(t===0)s=from;
    const moving=from!==s&&t<1;
    // Relabel in the original positions, then sort the new labels around
    // the circle with the incident edges still attached.
    const travel=mode==='vertices'?Math.max(0,(t-.42)/.58):t;
    const slide=(a,b)=>{
      let d=(b-a)%n;
      if(d>n/2)d-=n;
      if(d< -n/2)d+=n;
      return polar((a+d*travel)/n,rad*(1-.23*Math.sin(Math.PI*travel)*Math.abs(d)/(n/2)));
    };
    const count=n/gcd(n,s),prev=n/gcd(n,from);
    const both=moving&&mode==='vertices';
    let body=circle([0,0],rad,'none','#d4dede',mini?2:1.35,'stroke-dasharray="5 5"');
    let nodes='';
    const points=[];
    for(let j=0;j<(moving?prev:count);j++) {
      const a=j*from%n,b=j*s%n;
      const p=both?slide(a,b):P(moving?a:b);
      const q=both?slide(a+from,b+s):moving?slide(a+from,a+s):P(b+s);
      points.push(p);
      if(!moving&&s===0) body+=loop(p,r,red,w);
      else if(!moving&&count===2) {
        if(!j) body+=edge(p,q,r,red,w,true,0,.72)+edge(q,p,r,red,w,true,0,.72);
      } else {
        // On star polygons put the arrow in the last clear stretch before
        // the destination. The middle of a long chord is often a crossing.
        const gap=Math.hypot(q[0]-p[0],q[1]-p[1])-2*r;
        const star=Math.min(s,n-s)>1;
        const head=star&&gap>0?Math.max(.5,1-(2.2*w+2)/gap):.5;
        body+=edge(p,q,r,red,w,true,0,head);
      }
    }
    // Follow k old edges from the identity before drawing their shortcut.
    // The trace uses the current generator, even on later powers of the map.
    let lit=-1;
    if(trace){
      const {k,phase}=trace,clamp=x=>Math.max(0,Math.min(x,1));
      const progress=k*clamp((phase-.04)/.5),done=Math.floor(progress);
      const shortcut=clamp((phase-.62)/.17),finish=clamp((phase-.86)/.14);
      const start=P(0),end=P(k*from%n),weight=w*1.75;
      const segment=(p,q,f)=>{
        const d=Math.hypot(q[0]-p[0],q[1]-p[1]);
        if(!f||d<2*r)return '';
        const a=move(p,q,r/d),b=move(q,p,r/d),nose=move(a,b,f);
        return path('M'+a+'L'+nose,red,weight)+tip(nose,Math.atan2(q[1]-p[1],q[0]-p[0]),red,Math.min(weight*3.6,(d-2*r)*f*.45));
      };
      let trail='';
      const period=n/gcd(n,from);
      for(let j=0;j<Math.min(period,Math.ceil(progress));j++){
        trail+=segment(P(j*from%n),P((j+1)*from%n),clamp(progress-j));
      }
      lit=done*from%n;
      const halo=circle(P(lit),r*1.36,'#ffdb58','#e69511',Math.min(2,r*.15));
      const chord=k*from%n===0?'<g opacity="'+shortcut+'">'+loop(start,r,red,weight)+'</g>':segment(start,end,shortcut);
      body='<g opacity="'+(.14*(1-finish))+'">'+body+'</g>'+
        '<g data-trace="'+done+'" opacity="'+((1-shortcut*.75)*(1-finish))+'">'+trail+'</g>'+
        '<g data-shortcut="" opacity="'+(1-finish)+'">'+chord+'</g>'+halo;
      if(finish)body+='<g opacity="'+finish+'">'+wiring(n,k*from%n,k*from%n,1,'arrows',false,notation)+'</g>';
    }
    for(let j=0;j<n;j++){
      const p=P(j),hit=j%gcd(n,s)===0;
      if(both&&(j%gcd(n,from)===0||hit))continue;
      const special=j===0||j===(trace?lit:moving&&t<.5?from:s);
      const label=notation==='add'?j:exp('r',j);
      if(!mini||n<28) nodes+=circle(p,mini?r*.87:r,special?'#ffe272':hit?'#eef2f3':'white',hit?ink:'#bbc8ca',mini?3:Math.min(r*.17,1.6));
      if(!mini) nodes+=text(p,label,Math.min(19,r*(j>=100?.72:1)),hit?ink:'#9aaeb1');
    }
    if(both) {
      points.forEach((p,j)=>{
        const image=j*s%n;
        nodes+=circle(p,r,j<2?'#ffe272':'#ddf5f0',teal,1.6);
        nodes+=text(p,notation==='add'?image:exp('r',image),Math.min(19,r*(image>=100?.72:1)));
      });
    }
    if(moving&&!both) nodes+=circle(slide(from,s),r*.45*Math.sin(t*Math.PI),'#ffcb33',ink,1.2);
    return body+nodes;
  }
  // Replace each residue in the unit graph by the image of the standard cycle
  // under that automorphism. Labels sit outside the stars so tips stay legible.
  function automorphisms(G,gens,selected,miniatures=true) {
    const {els,n,orders,op,id}=G;
    const {pos,r}=G.layout||groupPositions(G);
    const spacing=els.length<2?310:Math.min(...els.map(a=>Math.min(...els.filter(b=>a!==b).map(b=>Math.hypot(pos[a][0]-pos[b][0],pos[a][1]-pos[b][1])))));
    const rad=miniatures?Math.min(99,spacing*.351):Math.min(39,spacing*.29);
    const font=Math.min(27,rad*(miniatures?.49:.88));
    const bound=Math.max(70,...els.map(a=>Math.hypot(...pos[a])))+rad*1.12+font;
    const weight=Math.min(3.5,rad*.14);
    let body='';
    gens.forEach((k,i)=>{
      let layer='';
      for(const a of els) {
        const b=op(a,k);
        if(orders[k]===2&&a>b)continue;
        const col=autoColor(i);
        const bend=gens.some(x=>op(k,x)===id)&&orders[k]>2?rad*.6:0;
        if(a===b)layer+=loop(pos[a],rad*.81,col,weight);
        else layer+=edge(pos[a],pos[b],rad*1.05,col,weight,orders[k]!==2,bend);
      }
      body=edgeLayer(layer,i,els.length)+body;
    });
    for(const a of els) {
      const active=selected===a;
      const p=pos[a];
      const label='<tspan font-family="Letter,serif">σ</tspan><tspan font-size="72%" dy=".3em">'+a+'</tspan>';
      const angle=els.length===1?-.25:Math.atan2(-p[1],p[0])/tau;
      // For the small cyclic case, use the space outside the cycle for labels.
      const offset=miniatures?polar(angle,rad+font*.73):[0,0];
      body+=`<g class="mini" data-residue="${a}" transform="${at(p)}" ${nodeAttrs('image',a,'Automorphism sending r to r to the power '+a)}`+
        circle([0,0],rad,active?'#e0f4ec':'white',active?teal:miniatures?'#d1dedf':ink,active?weight:weight*.48,'class="ring"')+
        (miniatures?`<g transform="scale(${rad/193})">${wiring(n,a,a,1,'arrows',true)}</g>`:'')+
        text(offset,label,font,ink,'paint-order="stroke" stroke="white" stroke-width="3"')+'</g>';
    }
    if(els.length>=4&&G.basis.length===1&&gens.length===1&&orders[gens[0]]===els.length){
      body+=text([0,-10],'× '+gens[0],25,autoColor(0))+text([0,18],'mod '+n,17);
    }
    return svg(body,'Cayley graph of the automorphism group of C'+n,2*bound+10,2*bound+10);
  }
  function autoColor(i){return ['#e32c32','#1379df','#22aa56','#ad59d2','#ed920d','#009eaa'][i];}
  // On primitive roots, j ↦ ζ^j identifies the regular action with
  // multiplication on the units. Interpolate to the very same Cayley layout.
  function rootAction(G,gens,t=0,all=false,chosen=1){
    const {els,n,op}=G,{pos,r}=G.layout||groupPositions(G);
    const size=Math.min(21,298/n),R=size+(r-size)*t;
    const primitive=new Set(els),P=a=>polar(a/n,148);
    const locations=range(n).map(a=>{
      const p=P(a);
      if(!primitive.has(a))return p;
      const b=pos[a],q=move(p,b,t);
      const arc=.21*Math.sin(Math.PI*t);
      return [q[0]+(b[1]-p[1])*arc,q[1]-(b[0]-p[0])*arc];
    });
    let muted=path('M-178 0H178M0 -178V178','#b5c3c5',1.15)+circle([0,0],148,'none','#99b0b1',1.3,'stroke-dasharray="4 4"');
    const layers=gens.map(()=> '');
    let nodes='',faint='';
    const joins=new Map();
    for(const [i,g] of gens.entries())for(const a of range(n)){
      const b=op(g,a);
      const both=op(g,b)===a;
      if(both&&b<a)continue;
      const key=Math.min(a,b)+'/'+Math.max(a,b);
      if(!joins.has(key))joins.set(key,[]);
      joins.get(key).push({a,b,i,both});
    }
    for(const group of joins.values())group.forEach(({a,b,i,both},j)=>{
      const prim=primitive.has(a),p=locations[a],q=locations[b],radius=prim?R:size;
      const w=Math.min(3.5,radius*.245)*(els.length>16?(i?.57:1.32):1),delta=j-(group.length-1)/2;
      const out=a===b?
        `<g transform="${at(p)} rotate(${delta*54}) translate(${-p[0]} ${-p[1]})">${loop(p,radius*.95,autoColor(i),w)}</g>`:
        edge(p,q,radius,autoColor(i),w,!both,delta*radius*1.5*(a<b?1:-1));
      if(prim)layers[i]+=out;else faint+=out;
    });
    for(const a of range(n)){
      const prim=primitive.has(a),p=locations[a],rad=prim?R:size;
      const label=t<.8?exp('ζ',a):a;
      const selected=prim&&a===chosen;
      const node=circle(p,rad,selected?'#ffed9f':prim?'#f7fbfa':'#f0f4f4',selected?teal:ink,Math.min(rad*.15,selected?2.5:1.5))+
        text(p,label,Math.min(20,rad*(a>99?.72:.96)));
      if(prim)nodes+=`<g class="vertex" data-power="${a}" ${nodeAttrs('member',a,'Primitive root with exponent '+a)}${node}</g>`;
      else faint+=node;
    }
    const lines=layers.map((layer,i)=>edgeLayer(layer,i,els.length)).reverse().join('');
    return svg(`<g opacity="${1-t}">${muted}<g opacity="${all?1:.21}">${faint}</g></g>`+lines+nodes,'Action of the units on the roots of unity',405,405);
  }
  function hasse(G,chosen,notation,availableWidth=560,availableHeight=310) {
    const data=lattice(G),edges=data.edges;
    const orders=[...new Set(data.Hs.map(h=>h.xs.length))].sort((a,b)=>a-b);
    const Hs=data.Hs;
    const layers=[],neighbors=Hs.map(()=>[]);
    for(const H of Hs) (layers[H.level]??=[]).push(H);
    for(const [i,j] of edges){ neighbors[i].push(j);neighbors[j].push(i); }
    // Alternate sweep directions to reduce crossings while retaining a stable order.
    const x=[];
    const position=row=>row.forEach((H,i)=>x[H.i]=(i+.5)/row.length);
    layers.forEach(position);
    for(let pass=0;pass<6;pass++) {
      const dir=pass%2?1:-1;
      for(const row of dir===1?layers:layers.slice().reverse()){
        const avg=H=>{
          const ns=neighbors[H.i].filter(j=>(H.level-Hs[j].level)*dir>0);
          return ns.reduce((s,j)=>s+x[j],0)/(ns.length||1);
        };
        row.sort((a,b)=>avg(a)-avg(b));
        position(row);
      }
    }
    const label=H=>{
      if(H.xs.length===1)return G.units?'1':notation==='add'?'0':'1';
      if(H.xs.length===G.els.length)return (G.units?'<tspan font-family="Letter,serif">U</tspan>':notation==='add'?'ℤ':'C')+'<tspan dy=".28em" font-size="75%">'+G.n+'</tspan>';
      if(!G.units&&notation!=='add') return '⟨'+exp('ζ',H.gens[0])+'<tspan dy=".343em">⟩</tspan>';
      return '⟨'+H.gens.join(',')+'⟩';
    };
    // Allocate each label only the width it needs. The two axes are laid
    // out independently so wide ranks do not collapse the vertical spacing.
    const em=H=>H.xs.length===1?1:H.xs.length===G.els.length?2.3:
      1.02+H.gens.join('').length*.51+(H.gens.length-1)*.29;
    // Adjacent labels on different order lines can share horizontal space.
    const cellWidth=(row,i)=>em(row[i])+.44-([row[i-1],row[i+1]].filter(h=>h&&h.xs.length!==row[i].xs.length).length*.45);
    const totals=layers.map(row=>row.reduce((s,H,i)=>s+cellWidth(row,i),0));
    const demand=Math.max(...totals);
    const rail=availableWidth<360?36:demand>42?40:46;
    const width=Math.max(220,availableWidth,demand*8+2*rail)-2*rail;
    // Keep incomparable subgroups side by side. Offset orders within a rank
    // just enough to give each one a separate reading on the side scales.
    const ranks=layers.map(row=>[...new Set(row.map(h=>h.xs.length))].sort((a,b)=>a-b));
    const step=ranks.map(row=>12*(row.length-1));
    const centers=[0];
    for(let i=1;i<layers.length;i++)centers.push(centers[i-1]+36+step[i-1]+step[i]);
    const height=Math.max(170,availableHeight,centers.at(-1)+66);
    const font=Math.min(25,(height-24)/(layers.length*1.8),(width-8)/demand);
    const point=[];
    const ys=new Map();
    ranks.forEach((row,i)=>row.forEach((order,j)=>{
      const center=layers.length===1?10:12+(.5-centers[i]/centers.at(-1))*(height-66);
      ys.set(order,center+step[i]-24*j);
    }));
    const side=width/2+rail/2;
    const railFont=rail===36?13:15;
    layers.forEach((row,level)=>{
      const span=Math.min(width-8,Math.max(width*.82,totals[level]*font));
      const gap=(span-totals[level]*font)/row.length;

      let left=-span/2;
      for(const [i,H] of row.entries()){
        const cell=cellWidth(row,i)*font+gap;
        point[H.i]=[left+cell/2,ys.get(H.xs.length)];
        left+=cell;
      }
    });
    const end=(i,j)=>{
      const [x,y]=point[i],[u,v]=point[j],dy=Math.sign(v-y)*(Hs[i].level===0||Hs[i].level===layers.length-1?Math.max(17,font):font)*.73;
      const limit=font*em(Hs[i])*.4;
      return [x+Math.max(-limit,Math.min(limit,dy*(u-x)/(v-y))),y+dy];
    };
    let body='';
    body+='<g class="axis">'+text([-side,18-height/2],'Index',railFont,teal)+text([side,18-height/2],'Order',railFont,teal)+'</g>';
    orders.forEach(order=>{
      const size=Math.min(20,Math.max(railFont,font*.8));
      body+=text([-side,ys.get(order)],G.els.length/order,size,teal)+text([side,ys.get(order)],order,size,teal);
    });
    const dense=demand>42;
    for(const [i,j] of edges) {
      const near=i===chosen||j===chosen;
      body+=path('M'+end(i,j)+'L'+end(j,i),near?teal:dense?'#829597':'#536971',near?2.2:dense?.85:1.25,chosen!=null&&!near?'opacity=".25"':'');
    }
    for(const H of Hs) {
      const rowEnd=H.level===0||H.level===layers.length-1;
      const active=H.i===chosen,w=font*(em(H)+.4);
      body+=`<g class="subgroup" transform="${at(point[H.i])}" aria-pressed="${active}" ${nodeAttrs('subgroup',H.i,'Order '+H.xs.length+', generated by '+H.gens.join(', '))}`+
        `<rect x="${-w/2}" y="${-.68*font}" width="${w}" height="${1.36*font}" fill="transparent"/>`+
        text([0,0],label(H),rowEnd?Math.max(17,font):font,active?teal:ink)+'</g>';
    }
    return svg(body,'Subgroup lattice of U'+G.n,width+2*rail,height);
  }
  return {color,rootAction,roots,cartesian,graph,hasse,wiring,automorphisms,autoColor,text,svg,exp};
})();
