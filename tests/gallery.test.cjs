const {test}=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
test('gallery uses actual links, preserves modified clicks, wraps and restores focus',()=>{
 const node=()=>({events:{},addEventListener(k,f){this.events[k]=f},focus(){this.focused=true}});
 const photos=[1,4,7].map(n=>Object.assign(node(),{href:'https://example.test/'+n+'.jpg',querySelector:()=>({alt:'Photo '+n})}));
 const ids=Object.fromEntries(['large','full','counter','prev','next','close'].map(k=>[k,node()]));
 const dialog=Object.assign(node(),{showModal(){this.open=true},close(){this.open=false;this.events.close()}});
 const document={querySelector:s=>s==='#lightbox'?dialog:null,querySelectorAll:()=>photos,getElementById:k=>ids[k]};
 vm.runInNewContext(fs.readFileSync(require('node:path').join(__dirname,'../js/main.js'),'utf8'),{document});
 const click=(p,extra={})=>{let prevented=false;p.events.click({button:0,preventDefault(){prevented=true},...extra});return prevented};
 assert.equal(click(photos[1],{ctrlKey:true}),false);
 assert.equal(click(photos[2]),true);assert.equal(ids.counter.textContent,'3 / 3');assert.equal(ids.large.alt,'Photo 7');assert(ids.close.focused);
 ids.next.onclick();assert.equal(ids.large.src,photos[0].href);ids.prev.onclick();assert.equal(ids.counter.textContent,'3 / 3');
 ids.close.onclick();assert(photos[2].focused);
});
