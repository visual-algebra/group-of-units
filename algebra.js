// All cyclic groups use exponents internally. Unit groups use actual residues.
const Algebra = (() => {
  const range = n => Array.from({length:n}, (_,i)=>i);
  const gcd = (a,b) => b ? gcd(b,a%b) : a;
  const numeric = (a,b)=>a-b;
  const divisors = n => range(n).map(i=>i+1).filter(i=>n%i===0);
  function factors(n) {
    const result=[];
    for(let p=2;p<=n;p++) {
      if(n%p) continue;
      let e=0;
      while(n%p===0){ e++; n/=p; }
      result.push({p,e,q:p**e});
    }
    return result;
  }
  const degree = n => factors(n).reduce((s,f)=>s+f.e,0);
  function power(x,k,n) {
    let y=1;
    while(k>0) {
      if(k%2) y=y*x%n;
      k=Math.floor(k/2);
      x=x*x%n;
    }
    return y;
  }
  // Exact monic division in Z[x], coefficients in increasing degree.
  const polys=new Map();
  function phi(d) {
    if(polys.has(d)) return polys.get(d);
    let a=Array(d+1).fill(0);
    a[0]=-1; a[d]=1;
    for(const b of divisors(d).slice(0,-1).map(phi)) {
      const c=Array(a.length-b.length+1);
      for(let i=c.length-1;i>=0;i--) {
        const m=c[i]=a[i+b.length-1];
        for(let j=0;j<b.length;j++) a[i+j]-=m*b[j];
      }
      a=c;
    }
    polys.set(d,a);
    return a;
  }
  const rootOrder=(n,k)=>n/gcd(n,k);
  function roots(n) {
    const ds=divisors(n).reverse();
    return ds.map(d=>({d,ks:range(n).filter(k=>rootOrder(n,k)===d),poly:phi(d)}));
  }
  // Split CRT generators into their p-primary components. Align like primes
  // by decreasing order, then multiply down each column to get invariant factors.
  function decompose(n,els,orders) {
    const pieces=factors(n).map(({p,q})=>{
      const size=q-q/p;
      let gens=[];
      if(p!==2) gens=[range(q).find(a=>gcd(a,q)===1 &&
        factors(size).every(({p})=>power(a,size/p,q)!==1))];
      else if(q>=8) gens=[5,q-1];
      else if(q===4) gens=[3];
      const lifted=gens.map(g=>els.find(x=>x%q===g && (x-1)%(n/q)===0));
      return {q,gens,lifted,orders:lifted.map(g=>orders[g])};
    });
    const primary=new Map();
    for(const g of pieces.flatMap(item=>item.lifted)) {
      const m=orders[g];
      for(const {p,q} of factors(m)) {
        // Projection exponent is 1 mod q and 0 mod m/q.
        let t=m/q;
        while(t%q!==1) t+=m/q;
        if(!primary.has(p)) primary.set(p,[]);
        primary.get(p).push({g:power(g,t,n),q});
      }
    }
    const basis=[], elementary=[];
    for(const row of primary.values()) {
      row.sort((a,b)=>b.q-a.q).forEach(({g,q},i)=>{
        elementary.push(q);
        basis[i]=(basis[i]??1)*g%n;
      });
    }
    basis.sort((a,b)=>orders[b]-orders[a]||a-b);
    return {pieces,basis,elementary:elementary.sort(numeric)};
  }
  function group(n,units=true) {
    const id=units?1:0;
    const op=units?(x,y)=>x*y%n:(x,y)=>(x+y)%n;
    const els=range(n).filter(x=>!units || gcd(x,n)===1);
    const orders={};
    function powers(x) {
      if(!els.includes(x))throw new RangeError('Expected a group element');
      const cycle=[id];
      for(let a=x;a!==id;a=op(a,x)) cycle.push(a);
      return cycle;
    }
    for(const x of els) orders[x]=units?powers(x).length:rootOrder(n,x);
    const parts=units?decompose(n,els,orders):{basis:[1],elementary:factors(n).map(f=>f.q)};
    // Keep conjugation as a generator in the two biquadratic examples.
    if(units&&n===12)parts.basis=[5,11];
    function span(gens) {
      let H=[id];
      for(const x of gens) {
        if(H.includes(x)) continue;
        const old=new Set(H);
        const cosets=[];
        for(let y=x;!old.has(y);y=op(y,x)) cosets.push(...H.map(a=>op(a,y)));
        H=H.concat(cosets);
      }
      return H;
    }
    return {n,units,id,op,els,orders,powers,span,...parts};
  }
  // Index-p extensions are exactly the covers in a finite abelian group.
  function lattice(G) {
    if(G.lattice) return G.lattice;
    const {els,id,op,orders}=G;
    const Hs=[], seen=new Map(), edges=[];
    function add(xs,gens) {
      xs.sort(numeric);
      const key=xs.join(',');
      if(!seen.has(key)) {
        const gen=xs.find(x=>orders[x]===xs.length);
        // A new generator can make earlier ones redundant, e.g. in U_64.
        if(gen!==undefined) gens=[gen];
        else if(xs.length===els.length) gens=G.basis.slice();
        else for(let i=gens.length-1;i>=0;i--){
          const rest=gens.filter((_,j)=>j!==i);
          if(G.span(rest).length===xs.length) gens=rest;
        }
        const H={xs,set:new Set(xs),gens,i:Hs.length,level:degree(xs.length)};
        seen.set(key,H);
        Hs.push(H);
      }
      return seen.get(key);
    }
    add([id],[]);
    const primes=factors(els.length).map(f=>f.p);
    for(const H of Hs) {
      const visited=new Set(H.xs);
      for(const x of els) {
        if(visited.has(x)) continue;
        const candidates=primes.filter(p=>orders[x]%p===0 && (els.length/H.xs.length)%p===0);
        let p=2,y=op(x,x);
        while(p<=candidates.at(-1) && !H.set.has(y)) { y=op(x,y); p++; }
        if(!candidates.includes(p) || !H.set.has(y)) continue;
        const xs=H.xs.slice();
        y=x;
        for(let j=1;j<p;j++,y=op(y,x)) {
          for(const a of H.xs) {const b=op(a,y);xs.push(b);visited.add(b);}
        }
        const K=add(xs,[...H.gens,x]);
        edges.push([H.i,K.i]);
      }
    }
    return G.lattice={Hs,edges};
  }
  function orbit(n,k) {
    const xs=[],seen=new Map();
    let x=1;
    while(!seen.has(x)) {
      seen.set(x,x);
      xs.push(x);
      x=x*k%n;
    }
    return [...xs,x];
  }
  function cycles(n,a,primitive=true) {
    if(gcd(a,n)!==1)throw new RangeError('Expected a unit');
    const done=new Set(),result=[];
    for(let i=0;i<n;i++){
      if(done.has(i)||primitive&&gcd(i,n)!==1)continue;
      const xs=[];
      for(let x=i;!done.has(x);x=x*a%n){xs.push(x);done.add(x);}
      result.push(xs);
    }
    return result;
  }
  return {cycles,range,gcd,divisors,factors,power,phi,rootOrder,roots,group,lattice,orbit};
})();
if(typeof module!=='undefined') module.exports=Algebra;
