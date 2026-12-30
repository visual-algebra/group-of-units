const test=require('node:test');
const assert=require('node:assert/strict');
const A=require('../algebra');
test('cyclotomic factors, degrees, and orders for every supported n',()=>{
  for(let n=2;n<=512;n++){
    let p=[1];
    const exps=[];
    for(const row of A.roots(n)){
      const {poly,ks,d}=row;
      assert.equal(poly.length-1,ks.length);
      assert.ok(poly.every(Number.isSafeInteger));
      exps.push(...ks);
      for(const k of ks)assert.equal(d*k%n,0);
      const a=Array(p.length+poly.length-1).fill(0);
      p.forEach((x,i)=>poly.forEach((y,j)=>a[i+j]+=x*y));
      p=a;
    }
    assert.equal(new Set(exps).size,n);
    assert.deepEqual(p,[-1,...Array(n-1).fill(0),1]);
  }
  assert.deepEqual(A.phi(6),[1,-1,1]);
  assert.deepEqual(A.phi(12),[1,0,-1,0,1]);
  assert.equal(A.phi(105)[7],-2);
  assert.equal(A.phi(105)[41],-2);
});
test('invariant factors and elementary divisors give the residue group',()=>{
  for(let n=2;n<=512;n++){
    const g=A.group(n);
    const ds=g.basis.map(x=>g.orders[x]);
    assert.deepEqual(g.span(g.basis).sort((a,b)=>a-b),g.els);
    assert.equal(ds.reduce((a,b)=>a*b,1),g.els.length);
    assert.deepEqual(ds.flatMap(d=>A.factors(d).map(f=>f.q)).sort((a,b)=>a-b),g.elementary);
    assert.ok(ds.every((d,i)=>!i||ds[i-1]%d===0));
    for(const x of g.els) {
      const cycle=A.orbit(n,x);
      assert.equal(cycle.length,g.orders[x]+1);
      assert.equal(cycle.at(-1),1);
      assert.equal((ds[0]??1)%g.orders[x],0);
    }
  }
  assert.deepEqual(A.group(64).basis,[5,63]);
  assert.deepEqual(A.orbit(7,3),[1,3,2,6,4,5,1]);
  assert.deepEqual(A.orbit(6,2),[1,2,4,2]);
  assert.deepEqual(A.orbit(8,2),[1,2,4,0,0]);
});
test('lattice completeness by adjoining all possible generators',()=>{
  for(const n of [...A.range(79).map(i=>i+2),105,120,128,210,240,256,480,504,512]) {
    const g=A.group(n);
    const {Hs,edges}=A.lattice(g);
    const keys=new Set(Hs.map(h=>h.xs.join(',')));
    assert.equal(keys.size,Hs.length);
    const covers=new Set(edges.map(e=>e.join(',')));
    for(const H of Hs){
      assert.deepEqual(g.span(H.gens).sort((a,b)=>a-b),H.xs);
      if(H.xs.length<g.els.length)for(const a of g.els){
        if(!H.set.has(a))assert.ok(keys.has(g.span([...H.gens,a]).sort((a,b)=>a-b).join(',')));
      }
      for(const K of Hs) {
        const ratio=K.xs.length/H.xs.length;
        const cover=ratio>1&&Number.isInteger(ratio)&&A.divisors(ratio).length===2&&H.xs.every(a=>K.set.has(a));
        assert.equal(cover,covers.has([H.i,K.i].join(',')));
      }
    }
    assert.equal(A.lattice(A.group(n,false)).Hs.length,A.divisors(n).length);
  }
});
test('power maps permute roots and give the regular action on primitive exponents',()=>{
  for(let n=2;n<=512;n++){
    const g=A.group(n);
    for(const k of g.basis){
      const cycles=A.cycles(n,k);
      assert.deepEqual(cycles.flat().sort((a,b)=>a-b),g.els);
      assert.ok(cycles.every(xs=>xs.length===g.orders[k]));
      assert.equal(A.cycles(n,k,false).flat().length,n);
    }
  }
  assert.deepEqual(A.cycles(7,3),[[1,3,2,6,4,5]]);
  assert.deepEqual(A.cycles(8,5),[[1,5],[3,7]]);
  assert.deepEqual(A.cycles(12,5),[[1,5],[7,11]]);
  assert.deepEqual(A.cycles(12,11),[[1,11],[5,7]]);
  assert.throws(()=>A.cycles(6,2));
});
