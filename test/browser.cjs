const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const assert=require('node:assert/strict');
const fs=require('node:fs');
(async()=>{
  const b=await chromium.launch({channel:'chrome',headless:true});
  try{
    const p=await b.newPage({viewport:{width:1320,height:880}});
    p.setDefaultTimeout(5500);
    const errors=[];
    p.on('pageerror',e=>{console.error(e);errors.push(e.message)});
    p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,160))});
    const loc=s=>p.locator(s),act=(a,v)=>loc('[data-act="'+a+'"]'+(v!==undefined?'[data-val="'+v+'"]':'')).first().click();
    const go=async(hash='')=>{await p.goto(pathToFileURL(process.argv[2]||'dist/Group of units modulo n.html').href+'#'+hash);await p.waitForTimeout(150)};
    async function tikz(id) {
      await act('tikz',id);
      const dialog=loc('#tikz-view');
      for(const format of ['generic','va']){
      await dialog.locator('select').selectOption(format);
      assert.ok((await dialog.locator('textarea').inputValue()).startsWith('\\begin{tikzpicture}'));
      assert.equal(await dialog.locator('a[download]').isVisible(),format==='va');
      // Space out bulk exports to avoid Chrome's burst download limit.
      await p.waitForTimeout(650);
      if(id==='graph'&&format==='va'){
        await dialog.locator('.primary').click();
        await dialog.getByText('Copied!').waitFor();
        const [sty]=await Promise.all([p.waitForEvent('download'),dialog.locator('a[download]').click()]);
        assert.deepEqual(fs.readFileSync(await sty.path()),fs.readFileSync('visualalgebra.sty'));
      }
      const [dl]=await Promise.all([p.waitForEvent('download'),dialog.locator('.outlink').click()]);
      const file=await dl.path();
      const src=fs.readFileSync(file,'utf8');
      assert.ok(src.includes('\\begin{tikzpicture}')&&src.includes('\\end{document}'));
      assert.doesNotMatch(src,/NaN|undefined|Infinity/);
      if(process.env.TEX_FOLDER)await dl.saveAs(process.env.TEX_FOLDER+'/'+dl.suggestedFilename());
      }
      await dialog.locator('.choose').click();
    }
    await go();
    assert.equal(await loc('.sample').count(),9);
    assert.equal(await loc('.directory-list tbody tr').count(),25);
    assert.doesNotMatch(await loc('.directory-list').textContent(),/…/);
    await act('groups-page',1);
    assert.equal((await loc('.directory-list tbody td').first().textContent()).trim(),'U27');
    await loc('[data-input=perPage]').selectOption('50');
    assert.equal(await loc('.directory-list tbody tr').count(),50);
    await loc('.directory-list td:nth-child(4)').nth(41).getByText(/⋯/).first().waitFor();    assert.doesNotMatch(await loc('.directory-list td:nth-child(4)').nth(3).textContent(),/⋯/);
    await loc('#order').fill('4');
    assert.equal(await loc('.directory-list tbody tr').count(),4);
    await loc('#start button').click();
    await loc('#graph').waitFor();
    assert.equal(await loc('.units .panel').count(),6);
    assert.equal(await loc('#primitive .vertex').count(),6);
    assert.equal(await loc('.action-equation sup i').count(),2);
    assert.equal(await loc('.mini').count(),6);
    await loc('#graph [data-member="3"]').hover();
    assert.equal(await loc('.linked').count(),3);
    for(const id of ['graph','primitive','action','automorphisms','table','lattice'])await tikz(id);
    await act('untangle');
    await p.waitForTimeout(2150);
    assert.match(await loc('[data-act=untangle]').innerText(),/Return/);
    await loc('[data-input=speed]').selectOption('4');
    await act('step',1);await p.waitForTimeout(650);
    assert.match(await loc('#calculation').innerText(),/≡ 3/);
    await act('jump',3);
    assert.match(await loc('#calculation').innerText(),/≡ 6/);
    await loc('[data-input=motion]').selectOption('vertices');
    await act('play');
    await p.waitForTimeout(1650);
    assert.match(await loc('#calculation').innerText(),/≡ 1/);
    await act('enlarge','automorphisms');
    await loc('.expanded [data-act=zoom][data-val="1"]').click();
    await p.keyboard.press('Escape');
    await loc('#modulus').fill('64');await loc('#modulus').press('Enter');
    assert.equal(await loc('#graph .vertex').count(),32);
    assert.equal(await loc('.subgroup').count(),14);
    await act('edit');await act('choice',63);await act('apply');
    assert.equal(await loc('#panel-graph .gen').count(),1);
    await act('default');
    await act('subgroup',1);
    assert.ok(await loc('.lattice-info .set').isVisible());
    await go('n=6&mult=2');
    await act('jump',1);
    assert.match(await loc('#image-count').innerText(),/3 of 6/);
    await act('examples');await loc('#dialog .sample').first().click();
    await loc('#primitive-other').waitFor();
    assert.equal(await loc('.root-action').count(),2);
    await act('untangle');await p.waitForTimeout(2150);
    assert.equal(await loc('.root-action .vertex').count(),8);
    await go('n=6&mode=roots');
    assert.equal(await loc('#workspace g.root').count(),6);
    await loc('#workspace g.root[data-k="2"]').click();
    assert.equal(await loc('#workspace g.root.lit').count(),2);
    assert.match(await loc('#readout').innerText(),/Order 3/);
    for(const id of ['roots','cosets','table'])await tikz(id);
    await loc('[data-input=notation]').selectOption('add');
    await loc('[data-a="3"][data-b="5"]').hover();
    assert.match(await loc('.table-info').innerText(),/≡ 2/);
    await go('n=105&mode=roots');await act('family',105);
    assert.equal(await loc('.members button').count(),48);
    await loc('.members button').first().click();
    assert.equal(await loc('#workspace g.root.lit').count(),48);
    for(const width of [375,834,1240]){
      await p.setViewportSize({width,height:860});
      for(const hash of ['','n=12','n=105&mode=roots','n=512','n=7&compare=9','n=2','n=24']){
        await go(hash);
        assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),hash+' '+width);
        assert.ok(await p.evaluate(()=>[...document.querySelectorAll('.board svg')].every(el=>el.getBoundingClientRect().height>150)),hash);
      }
    }
    await go('n=105&compare=65&untangle=1');
    const offsets=await loc('#graph [data-layer="0"] path[transform]').evaluateAll(heads=>heads.map(head=>{
      const shaft=head.previousElementSibling,box=head.getBBox();
      const center=new DOMPoint(box.x+box.width/2,0).matrixTransform(head.getCTM());
      const mid=shaft.getPointAtLength(shaft.getTotalLength()/2).matrixTransform(shaft.getCTM());
      return Math.hypot(center.x-mid.x,center.y-mid.y);
    }));
    assert.equal(offsets.length,48);
    assert.ok(Math.max(...offsets)<.1);
    assert.match(await loc('#panel-lattice h2').textContent(),/Subgroup lattice of U105/);
    assert.match(await loc('#panel-table-other h2').textContent(),/Cayley table of U65/);
    assert.match(await loc('.group-heading').first().textContent(),/C12 × C22/);
    assert.equal(await loc('#lattice .subgroup').count(),54);
    assert.ok(await loc('#lattice').evaluate(box=>box.scrollWidth<=box.clientWidth+1&&box.querySelector('svg').getBBox().height>box.clientHeight*.8));
    await act('browse','modulus');
    await loc('#iso').selectOption('C₁₂ × C₂²');
    assert.equal(await loc('.directory-list tbody tr').count(),8);
    await loc('[data-input=sort]').selectOption('Group');
    await act('pick-group',105);
    await act('browse','second');
    await loc('#order').fill('8');
    await loc('#iso').selectOption('C₄ × C₂');
    assert.deepEqual((await loc('.directory-list tbody td:first-child').allTextContents()).map(s=>s.trim()),['U15','U16','U20','U30']);
    await act('reset-search');
    await loc('#iso').selectOption('V₄');
    assert.equal(await loc('.directory-list tbody tr').count(),2);
    await loc('.directory-list [data-act=same-group]').first().click();
    assert.equal(await loc('.directory-list tbody tr').count(),2);
    await act('reset-search');
    await loc('#group-n').fill('65');
    await act('pick-group',65);
    await act('spotlight',0);
    assert.equal(await loc('#primitive [data-layer="1"]').evaluate(el=>getComputedStyle(el).opacity),'0.055');
    await act('spotlight',0);
    await go('n=105&gens=71,76,67');
    assert.match(await loc('#panel-graph .gen').first().innerText(),/67/);
    assert.equal(await loc('#graph [data-layer="0"] path').first().getAttribute('stroke'),'#e32c32');
    assert.deepEqual(errors,[]);
    console.log('Browser checks passed');
  }finally{await b.close()}
})();
