'use strict'
const icon=n=>'<i data-lucide="'+n+'"></i>',icons=()=>lucide.createIcons(),fmt=n=>n.toLocaleString('en-US'),esc=s=>String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x])),clean=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase(),link=(href,label,cls='')=>'<a target="_blank" rel="noopener noreferrer" class="'+cls+'" href="'+esc(href)+'">'+label+'</a>'
const names=new Intl.DisplayNames('en',{type:'region'}),country=c=>{try{return c?names.of(c):''}catch{return ''}}
const br='https://imagem.sian.an.gov.br/acervo/derivadas/br_dfanbsb_arx/0/0/0710/br_dfanbsb_arx_0_0_0710_d0001de0001.pdf',ar='https://www.argentina.gob.ar/sites/default/files/informe_cefae_2018.pdf'
const sources={
 K:['Sky Canada','Canada · Office of the Chief Science Advisor','https://ised-isde.canada.ca/site/science/en/office-chief-science-advisor/sky-canada-project/management-public-reporting-unidentified-aerial-phenomena-canada','Five historical accounts from the Sky Canada Project report. Entries describe claims summarized by the government, with no independent determination here.'],
 B:['Project Blue Book','U.S. Air Force · National Archives','https://catalog.archives.gov/id/597821','Sanitized case folders from the Air Force investigations, including predecessor projects. Dates normally come from folder titles. The Air Force counted 12,618 reports, 701 unidentified. Folder counts differ from report counts. No case outcome is inferred from a title.'],
 F:['GEIPAN','France · CNES','https://www.cnes-geipan.fr/fr/recherche/cas','One case per GEIPAN identifier, including overseas territories. May include observations reported many years later. A means identified, B likely identified, C insufficient information, D and D1 unidentified. Date precision follows the case title where possible.'],
 U:['UK Ministry of Defence','United Kingdom · Ministry of Defence','https://www.gov.uk/government/publications/ufo-reports-in-the-uk','Annual tables for 1997 through November 2009. Each entry links to its PDF page. Reports from different observers may refer to one event. Places are linked by town name and can be ambiguous.'],
 R:['Brazilian Air Force','Brazil · COMDABRA',''+br,'Selected legible rows from a 2001 statistical register of 662 occurrences. Optical text recognition can introduce errors. Most dates are shown to year only. Each entry links to its register page.'],
 A:['FAA','United States · Federal Aviation Administration','https://catalog.archives.gov/id/493468575','Skywatch and operations records, including non-sighting advisories. A point denotes a coordinate pair in the report or a named reporting area in the catalog. It can be far from the observed object.'],
 C:['SEFAA','Chile · Dirección General de Aeronáutica Civil','https://sefaa.dgac.gob.cl/category/casos-resueltos/','A selection of released case sheets with dates extracted from the account. The reported observation, filing and ruling can be years apart. A closed case can lack the evidence needed for analysis.'],
 T:['CEFAe','Argentina · Fuerza Aérea Argentina',ar,'The 21 regular cases in the 2018 report. Explanations reflect the commission’s analysis of the evidence. Cases are dated by observation, including reports from earlier years.'],
 M:['AARO','United States · All-domain Anomaly Resolution Office','https://www.aaro.mil/UAP-Cases/Case-Resolution-Reports/','Selected public resolutions. Assessment of motion and identification of an object are different findings. Confidence belongs to the issuing office.'],
 O:['Australian Archives','National Archives of Australia','https://www.naa.gov.au/blog/flying-saucers-fact-or-fiction','Two accounts from an archival essay about government records. Markers identify a reference station or a broad flight corridor.'],
 N:['U.S. historical cases','U.S. Congress and Air Force','https://www.af.mil/The-Roswell-Report/','Selected military accounts, testimony and investigations. Testimony describes what a witness said. Its presence in a hearing does not establish a finding.'],
 P:['PURSUE','United States · Interagency disclosures','https://www.war.gov/UFO/','Selected incident accounts from the 2026 releases. All 602 entries in the December 11 index are available separately in Releases, including imagery, interviews, studies and policy files.']
}
const statuses={A:'Identified',B:'Likely identified',C:'Insufficient data',D:'Unidentified',D1:'Unidentified',D2:'Unidentified',NC:'Unclassified'}
const status=r=>r.k?(statuses[r.k]||r.k):r.s==='B'?'Folder index':'Report only'
const precision=r=>!r.p?'Not mapped':r.q||'Approximate locality'
const months=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
function dateOf(r){if(!r.d)return 'Date uncertain';let [y,m,d]=r.d.split('-');return (d?Number(d)+' ':'')+(m?months[m-1]+' ':'')+y}
function loc(r){return [...new Set([r.a,country(r.c)].filter(a=>a&&a!==r.t))].join(', ')}
function url(r){if(r.l)return r.l;let id=r.i.slice(1);return ({U:uk[id.slice(0,4)]+'#page='+r.z,F:'https://www.cnes-geipan.fr/fr/cas/'+id,B:'https://catalog.archives.gov/id/'+id,R:br+'#page='+r.z,T:ar+'#page='+r.z})[r.s]}
function summary(r){
 if(r.b)return r.b
 let place=r.t==='Location unspecified'?'an unspecified location':r.t
 let terms=r.g?' The text mentions '+r.g.split(' · ').join(', ')+'.':''
 if(r.s==='B')return 'The Air Force catalog lists '+(r.z?'a '+r.z+'-page':'a')+' case folder for '+(r.t==='Coordinate report'?'this position':place)+'. The title gives no verified explanation. Open the scanned file for the account.'
 if(r.s==='F')return ({A:'GEIPAN identified the reported phenomenon.',B:'GEIPAN found a likely explanation for this report.',C:'GEIPAN found too little evidence to reach an identification.',D:'GEIPAN left this case unidentified after investigation.',D1:'GEIPAN classified this report as unidentified.'}[r.k]||'GEIPAN recorded this observation.')+terms+' The case file is in French.'
 if(r.s==='U')return 'The Ministry of Defence logged a report for '+place+'.'+terms+' The original description appears on page '+r.z+' of the annual register.'
 if(r.s==='R')return 'Brazil’s air defense command listed this observation in its register.'+terms+' The source opens to page '+r.z+'.'
 if(r.s==='A')return 'The FAA recorded this entry in an operations log.'+terms+(r.p?' The marker locates the reporting area or the position in the log.':' The entry has no verified location on this map.')
 if(r.s==='C')return 'Chile’s aviation authority '+({Explained:'recorded an explanation for',Closed:'closed its review of','Likely explained':'proposed an explanation for'}[r.k]||'reviewed')+' this report.'+terms+' Open the Spanish case sheet for its analysis.'
 return 'See the original record for details.'
}
let rows=[],files=[],uk={},lookup={},filtered=[],base=[],lo=1937,hi=2026,filters={s:'',c:'',k:''},timer,loaded=false
const dlg=$('dialog'),content=$('inside')
function modal(title,html){stop();$('tip').hidden=true;content.innerHTML='<div class="topbar"><h2 id="dt">'+esc(title)+'</h2><button class="close" aria-label="Close" id="close">'+icon('x')+'</button></div><div class="body" id="db">'+html+'</div>';dlg.setAttribute('aria-labelledby','dt');$('close').onclick=()=>dlg.close();icons();if(!dlg.open)dlg.showModal();$('db').scrollTop=0}
dlg.onclick=e=>{if(e.target===dlg)dlg.close()}
dlg.onclose=()=>{content.innerHTML=''}
function putHash(r){try{history.replaceState(null,'',location.pathname+location.search+(r?'#'+r.i:''))}catch{}}
function pick(r,fly=true){
 stop();if(dlg.open)dlg.close();$('stage').classList.remove('wide');$('expand').innerHTML=icon('maximize');selected=r;putHash(r);showCard();if(fly&&r.p)center(r);else render()
}
function mirrorLink(r){
 let u=r.l3,desc='Archive index'
 if(r.s==='F'){u='https://ondisclosure.org/en/official-uap-cases/fr-geipan-'+r.i.slice(1);desc='Alternate index'}
 return u?link(u,desc,'link quiet'):''
}
function detail(r,media=false){
 let note=r.n?'<h3>'+(r.s==='B'?'Catalog title':'Source note')+'</h3><p>'+esc(r.n)+'</p>':''
 const ref=r.i.slice(1),term=r.g?'<p class="tag">Index terms · '+esc(r.g)+'</p>':''
 let video=r.v?'<video controls playsinline '+(media?'autoplay muted':'preload="none"')+' class="media" poster="'+(r.v==='0'?'flir':'go')+'.jpg" src="'+r.v+'.mp4"></video>':''
 modal(r.h||r.t,video+'<span class="badge">'+esc(status(r))+'</span><p>'+esc(summary(r))+'</p>'+term+'<div class="infoGrid">'+
 [['Report date',dateOf(r)],['Location',[r.t,loc(r)].filter(Boolean).join(' · ')],['Source',sources[r.s][1]],['Map precision',precision(r)],...(r.p?[['Map coordinates',r.p[1].toFixed(2)+', '+r.p[0].toFixed(2)]]:[]),['Reference',({B:'NARA ',F:'GEIPAN ',A:'NARA ',U:'MOD ',C:'SEFAA '})[r.s]?({B:'NARA ',F:'GEIPAN ',A:'NARA ',U:'MOD ',C:'SEFAA '})[r.s]+ref:r.i]].map(([k,v])=>'<span><small>'+k+'</small>'+esc(v)+'</span>').join('')+'</div>'+note+
 '<div class="actions">'+link(url(r),icon('file-text')+'Open source','link primary')+mirrorLink(r)+(r.image?link('https://catalog.archives.gov/'+r.image,'First scan','link quiet'):'')+(r.l2?link(r.l2,'Supporting record','link quiet'):'')+(r.p?'<button class="quiet" id="focus">'+icon('locate')+'Locate</button>':'')+'</div>')
 if($('focus'))$('focus').onclick=()=>{pick(r);center(r,3)}
}
function showCard(){
 let el=$('card'),r=selected;el.scrollTop=0
 if(!r){el.innerHTML='<div class="empty"><h2>No reports in view</h2><p>Try a broader date range or a different collection.</p><button class="primary" id="emptyReset">Reset filters</button></div>';$('emptyReset').onclick=resetAll;return}
 let list=filtered.filter(x=>x.f).sort((a,b)=>a.f-b.f)
 if(!r.f||list.length<2)list=filtered
 let at=list.indexOf(r),flight=r.i==='N1'?'Off Baja California':(r.h?[r.t,loc(r)].filter(Boolean).join(' · '):loc(r))||sources[r.s][0]
 let media=r.v?'<button class="poster" id="watch" aria-label="Play Navy video"><img alt="U.S. Navy infrared video frame" src="'+(r.v==='0'?'flir':'go')+'.jpg"><span>'+icon('play')+(r.v==='0'?'FLIR1':'GOFAST')+' · U.S. Navy<small>'+(r.v==='0'?'1:16':'0:34')+'</small></span></button>':''
 el.innerHTML='<div class="cardTop between"><span class="micro flex">'+icon(r.f?'scan-line':'file-text')+(r.f?'Featured case':'Case record')+'</span><div class="sideNav"><button class="square" id="prev" aria-label="Previous case">'+icon('chevron-left')+'</button><button class="square" id="next" aria-label="Next case">'+icon('chevron-right')+'</button></div></div><div class="copy"><div class="identity"><h1>'+esc(r.h||r.t)+'</h1><div class="meta">'+esc(dateOf(r))+' <span>·</span> '+esc(flight)+'</div></div>'+media+'<p>'+esc(summary(r))+'</p>'+(r.n&&!r.b&&!r.g?'<span class="tag">'+esc(r.n.slice(0,125))+'</span>':'')+'<div class="origin"><span>'+esc(sources[r.s][0])+'</span><span class="badge">'+esc(r.p?status(r):'Not mapped')+'</span></div><div class="actions"><button class="primary" id="details">'+icon('file-text')+'Case details</button>'+link(url(r),'Source '+icon('external-link'),'link quiet')+'</div></div>'
 $('prev').disabled=$('next').disabled=list.length<2
 $('prev').onclick=()=>pick(list[(at-1+list.length)%list.length]);$('next').onclick=()=>pick(list[(at+1)%list.length]);$('details').onclick=()=>detail(r);if(media)$('watch').onclick=()=>detail(r,true)
 icons()
}
const pct=y=>100*(y-1937)/89
function timeline(){
 let counts=d3.rollup(base.filter(r=>r.p),a=>a.length,r=>r.y),max=Math.max(1,...counts.values())
 $('bars').innerHTML=d3.range(1937,2027).map(y=>'<b data-year="'+y+'" data-num="'+(counts.get(y)||0)+'" style="height:'+((counts.get(y)||0)?Math.max(8,Math.sqrt(counts.get(y)/max)*100):2)+'%"></b>').join('')
 $('ticks').innerHTML=[1937,1950,1960,1970,1980,1990,2000,2010,2026].map(y=>'<button style="left:'+pct(y)+'%" data-y="'+y+'" title="Explore years from '+y+'">'+y+'</button>').join('')
}
function update(resetView=false){
 filtered=base.filter(r=>r.y?r.y>=lo&&r.y<=hi:lo===1937&&hi===2026)
 visible=filtered.filter(r=>r.p)
 if(!filtered.includes(selected)||(!selected?.p&&visible.length)){
 selected=visible.filter(r=>r.f).sort((a,b)=>a.f-b.f)[0]||visible[0]||filtered[0];putHash(selected);resetView=true
 }
 $('lo').value=lo;$('hi').value=hi;$('lo').style.zIndex=hi===2026&&lo>=2025?'2':'0'
 $('band').style.left=pct(lo)+'%';$('band').style.right=100-pct(hi)+'%'
 $('years').textContent=lo===hi?lo:lo+' – '+hi
 for(let b of $('bars').children)b.classList.toggle('live',+b.dataset.year>=lo&&+b.dataset.year<=hi)
 $('count').textContent=fmt(visible.length)+(visible.length===1?' mapped record':' mapped records')
 let n=new Set(visible.map(t=>t.c).filter(Boolean)).size
 $('countries').textContent=filters.c?country(filters.c):n+(n===1?' country or territory':' countries & territories')
 let f=Object.values(filters).filter(Boolean).length;$('ft').textContent=f?'Filters ('+f+')':'Filters';$('clear').hidden=!f&&lo===1937&&hi===2026
 showCard();if(resetView&&selected?.p&&!timer)center(selected,1);render()
}
function apply(resetView=false){base=rows.filter(r=>(!filters.s||filters.s===r.s)&&(!filters.c||filters.c===r.c)&&(!filters.k||filters.k===status(r)));timeline();update(resetView)}
function stop(){if(timer){clearInterval(timer);timer=null;$('play').innerHTML=icon('play');$('play').ariaLabel=$('play').title='Play timeline';icons()}}
function resetAll(){stop();if(dlg.open)dlg.close();filters={c:'',s:'',k:''};lo=1937;hi=2026;selected=lookup.N1;putHash(null);apply();homePosition()}
$('lo').oninput=e=>{stop();lo=Math.min(+e.target.value,hi);update()}
$('hi').oninput=e=>{stop();hi=Math.max(+e.target.value,lo);update()}
$('timeReset').onclick=()=>{stop();lo=1937;hi=2026;update()}
$('clear').onclick=resetAll;$('home').onclick=resetAll;$('globe').onclick=()=>{if(dlg.open)dlg.close();homePosition()}
$('bars').onmousemove=e=>{let b=e.target.dataset,t=$('yearTip');if(!b.year)return;t.textContent=b.year+' · '+fmt(+b.num)+' mapped';t.style.left=clamp(pct(+b.year),15,85)+'%';t.hidden=false}
$('bars').onmouseleave=()=>$('yearTip').hidden=true
$('bars').onclick=e=>{if(e.target.dataset.year){stop();lo=hi=+e.target.dataset.year;update();$('yearTip').hidden=true}}
$('ticks').onclick=e=>{if(e.target.dataset.y){stop();lo=+e.target.dataset.y;if(lo===2026)lo=2020;hi=lo===1937?1949:lo===2010?2019:Math.min(2026,lo+9);update()}}
$('play').onclick=()=>{if(timer){stop();return}if(!base.length)return
 let list=[...new Set(base.filter(r=>r.p).map(r=>r.y))].sort((a,b)=>a-b)
 if(!list.length)return
 let start=hi===2026?0:list.findIndex(y=>y>hi);if(start<0)start=0
 function tick(){hi=list[start++];lo=Math.max(1937,hi-4);update();if(start>=list.length)stop()}
 $('play').innerHTML=icon('pause');$('play').ariaLabel=$('play').title='Pause timeline';icons();timer=setInterval(tick,950);tick()
}
function options(items,sel){return items.map(([v,n])=>'<option value="'+esc(v)+'" '+(v===sel?'selected':'')+'>'+esc(n)+'</option>').join('')}
function settings(){
 let countries=[...new Set(rows.map(t=>t.c).filter(c=>c&&country(c)))].map(c=>[c,country(c)]).sort((a,b)=>a[1].localeCompare(b[1]))
 modal('Filter the globe','<div class="fields"><label>Country or territory<select id="fc">'+options([['','All locations'],...countries],filters.c)+'</select></label><label>Collection<select id="fs">'+options([['','All collections'],...Object.entries(sources).map(([k,v])=>[k,v[0]])],filters.s)+'</select></label><label>First year<input class="input" type="number" min="1937" max="2026" id="fl" value="'+lo+'"></label><label>Last year<input class="input" type="number" min="1937" max="2026" id="fh" value="'+hi+'"></label><label>Record status<select id="fk">'+options([['','Any status'],...[...new Set(rows.map(status))].sort().map(v=>[v,v])],filters.k)+'</select></label></div><p class="desc">Agencies use different classifications. “Report only” and “Folder index” mean the atlas has no finding for that entry.</p><div class="actions"><button id="apply" class="primary">Apply filters</button><button class="quiet" id="all">Reset all</button></div>')
 $('all').onclick=resetAll;$('apply').onclick=()=>{stop();filters={c:$('fc').value,s:$('fs').value,k:$('fk').value};let a=clamp(Math.round(+$('fl').value||1937),1937,2026),b=clamp(Math.round(+$('fh').value||2026),1937,2026);lo=Math.min(a,b);hi=Math.max(a,b);dlg.close();apply(true)}
}
$('filter').onclick=settings
function exportRows(list,archive){
 const data=archive?list.map(r=>[r.d,r.t,r.g,r.k,r.n,r.a,r.l]):list.map(r=>[r.i,r.d||'',r.t,r.a,country(r.c),r.p?.[1],r.p?.[0],precision(r),sources[r.s][0],status(r),r.n,r.g,summary(r),url(r)])
 data.unshift(archive?['Release date','Title','Agency','Type','Listed date','Listed location','Source']:['Atlas reference','Date','Place','Area','Country or territory','Latitude','Longitude','Map precision','Collection','Status','Source note','Index terms','Summary','Source'])
 const csv=data.map(r=>r.map(c=>{let x=String(c??'');if(typeof c==='string'&&/^\s*[=+@-]/.test(x))x="'"+x;return '"'+x.replace(/"/g,'""')+'"'}).join(',')).join('\r\n')
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}));a.download=archive?'Disclosure-releases.csv':'Disclosure-records.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
let terms,termRequest
function release(r){
 const page=r.matches?.[0]
 let alternate='https://pursueindex.com/card/'+r.card+(page?'#page-'+page:'')

 modal('Release record','<div class="micro">'+esc(r.k)+' · Released '+dateOf(r)+'</div><h3>'+esc(r.t)+'</h3><p>'+esc(r.g)+'</p><div class="infoGrid"><span><small>Date listed by agency</small>'+esc(r.n||'Not supplied')+'</span><span><small>Location listed</small>'+esc(r.a||'Not supplied')+'</span></div><h3>Agency description</h3><p>'+esc(r.b||'No description supplied.')+'</p>'+(page?'<p class="tag">Possible text matches on '+(r.matches.length===1?'page ':'pages ')+r.matches.join(', ')+'. Check the original for context.</p>':'')+'<div class="actions">'+link(r.l,'Open file '+icon('external-link'),'link primary')+(r.k!=='VID'?link(alternate,page?'View indexed page':'Alternate index','link quiet'):'')+(r.i==='D16'?'<button id="groupww" class="quiet">View 4 linked cases</button>':r.case?'<button id="case" class="quiet">View case</button>':'')+'<button id="back" class="quiet">All releases</button></div>')
 if(r.case)$('case').onclick=()=>{if(!filtered.includes(lookup[r.case]))resetAll();pick(lookup[r.case])};$('back').onclick=()=>browse(null,'files')
}
function browse(group=null,kind='',focus=false){
 const archive=kind==='files',narrow=!!group
 let page=0,pageSize=40,list=[],show=archive?'Releases':kind==='wartime'?'Night fighter reports':narrow?'Records near this point':'Records'
 let types=archive?[['','All media'],['VID','Video'],['PDF','PDF'],['IMG','Images'],['AUD','Audio']]:[['','All records'],['map','Mapped'],['none','Not mapped'],['featured','Featured cases']]
 let second=archive?[['','All releases'],...[...new Set(files.map(r=>r.d))].sort().reverse().map(d=>[d,dateOf({d})])]:[['','Featured first'],['new','Newest first'],['old','Oldest first']]
 modal(show,'<div class="tools"><input type="search" class="input" aria-label="Search" id="query" placeholder="'+(archive?'Search releases and page keywords':'Search place, year, case or keyword')+'"><select aria-label="Record type" id="type">'+options(types,kind)+'</select><select aria-label="'+(archive?'Release date':'Sort records')+'" id="sort">'+options(second,'')+'</select></div><div class="results between"><span id="tot" class="desc"></span><button id="export" class="quiet">'+icon('download')+'CSV</button></div><div class="desc" id="lead"></div><div id="results"></div><div class="foot between"><button id="left" class="quiet">'+icon('chevron-left')+'Previous</button><span class="tiny" id="pg"></span><button id="right" class="quiet">Next'+icon('chevron-right')+'</button></div>')
 $('lead').innerHTML=archive?'Nine 2026 PURSUE releases through December 11. Dates below are publication dates. Multiple files can describe one event.':kind==='wartime'?'Reports from pages 15 and 16 of the released file.':narrow?'<button class="inline" id="closer">Zoom into this area</button>':(filtered.length!==rows.length?'Current globe filters apply. <button class="inline" id="showall">Search all records</button>':'Includes unmapped and undated entries. A file can describe the same incident as another record.')
 if($('closer'))$('closer').onclick=()=>{dlg.close();center(group[0],Math.min(32,zoom*3))}
 if($('showall'))$('showall').onclick=()=>{filters={s:'',c:'',k:''};lo=1937;hi=2026;apply();browse(null,'',true)}
 function drawList(){
  let start=page*pageSize,chunk=list.slice(start,start+pageSize)
  $('tot').textContent=fmt(list.length)+(archive?(list.length===1?' file':' files'):(list.length===1?' record':' records'));$('export').disabled=!list.length
  $('pg').textContent=(page+1)+' / '+Math.max(1,Math.ceil(list.length/pageSize));$('left').disabled=page===0;$('right').disabled=start+pageSize>=list.length
  $('results').innerHTML=chunk.map((r,j)=>'<button class="row" data-index="'+j+'"><span class="stamp">'+dateOf(r)+'</span><span><strong>'+esc(r.h||r.t)+'</strong><small>'+esc(archive?r.g+' · '+r.k+(r.matches?.length?' · Page '+r.matches.join(', '):''):[r.h?r.t:'',loc(r),sources[r.s][0],r.p?status(r):'Not mapped'].filter(Boolean).join(' · '))+'</small></span>'+icon(archive?'file-text':r.p?'map-pin':'file-search')+'</button>').join('')||'<p class="empty">No matches. Try a place name or change a filter.</p>'
  $('results').onclick=e=>{let btn=e.target.closest('.row');if(!btn)return;let r=chunk[+btn.dataset.index];if(archive)release(r);else pick(r)}
  $('db').scrollTop=0;icons()
 }
 function search(){
  if(archive) $('lead').textContent=terms?'Nine 2026 releases through December 11. Search includes indexed page terms. Check text matches against the scan.':'Nine 2026 releases through December 11. Searching descriptions while the page index loads.'
  let words=clean($('query').value.trim()).split(/\s+/),t=$('type').value,s=$('sort').value
  list=(archive?files:narrow?group:filtered).filter(r=>{
   if(archive){if((t&&r.k!==t)||(s&&r.d!==s))return false}
   else if((t==='map'&&!r.p)||(t==='none'&&r.p)||(t==='featured'&&!r.f))return false
   if(archive){
    let matches=words.filter(w=>w&&terms&&Object.hasOwn(terms,w)&&terms[w][r.i]).flatMap(w=>terms[w][r.i])
    r.matches=[...new Set(matches)].slice(0,4)
    return words.every(w=>r.search.includes(w)||(terms&&Object.hasOwn(terms,w)&&terms[w][r.i]))
   }
   return words.every(w=>r.search.includes(w))
  })
  list.sort((a,b)=>archive?b.d.localeCompare(a.d):s==='old'?(a.d||'zz').localeCompare(b.d||'zz'):s==='new'?(b.d||'').localeCompare(a.d||''):(a.f||1e6)-(b.f||1e6)||(b.d||'').localeCompare(a.d||''))
  page=0;drawList()
 }
 if(archive&&!terms){
  const input=$('query')
  termRequest??=fetch('terms.json').then(x=>x.json())
  termRequest.then(x=>{terms=x;if(input.isConnected){if(input.value)search();else $('lead').textContent='Nine 2026 releases through December 11, sorted by publication date. Search includes indexed page terms. Files can refer to one incident.'}}).catch(()=>{if(input.isConnected)$('lead').textContent='Page index unavailable. Searching file descriptions and titles.'})
 }
 $('query').oninput=search;$('type').onchange=search;$('sort').onchange=search;$('left').onclick=()=>{page--;drawList()};$('right').onclick=()=>{page++;drawList()};$('export').onclick=()=>exportRows(list,archive);search();if(focus)$('query').focus()
}
function about(){
 let counts=Object.entries(sources).map(([key,[name,agency,href,info]])=>{let list=rows.filter(r=>r.s===key);return '<section class="source"><strong>'+link(href,name)+'</strong><small>'+esc(agency)+' · '+fmt(list.length)+' records · '+fmt(list.filter(t=>t.p).length)+' mapped</small><p>'+info+'</p></section>'}).join('')
 modal('Sources & coverage','<h3>How to read the globe</h3><p>This edition indexes '+fmt(rows.length)+' government records and selected case accounts, including '+fmt(rows.filter(r=>r.p).length)+' with map locations. It is a research sample. It does not represent all sightings, all government files or unique events.</p><p>Mint markers group nearby records at the current zoom. Larger rings indicate denser groups. Amber marks the selected case. Locations can be approximate, especially offshore. Modern names and boundaries provide geographic context. Select a group to see its members or zoom in.</p><p>The timeline counts mapped records by year. Heights use a square root scale so sparse years stay visible. Play advances a five-year window through years with reports. Drag either handle to choose a range. Tap a bar for one year. Undated files appear only in Records with the full date range.</p><p>Dates generally refer to the observation or log, with some year-only file dates. The 1937 Martinique account was submitted in 1979. The latest mapped observation in this edition is from November 23, 2026. The separate release index runs through December 11, 2026.</p><h3>Evidence limits</h3><p>These are reports, including cases with conventional explanations. Unidentified means the evidence did not establish an identity. It does not establish extraterrestrial origin. Agency collection practices, geography, publication schedules and missing records shape the distribution. A blank area does not imply a lack of reports.</p><p>Short accounts are provided for selected files. For large collections we indexed metadata, table rows and keywords, without individually assessing every scan. Keywords can appear in a denial or in an investigation’s explanation. Records with uncertain places remain searchable. Automated matching and transcription can be wrong. Check the linked originals before citing a case.</p><h3>Collections</h3>'+counts+'<h3>Data credits and links</h3><p>Blue Book folder metadata and coordinates adapted from '+link('https://encounteratlas.com/datasets/','Encounter Atlas')+' and '+link('https://www.geonames.org/','GeoNames')+' under '+link('https://creativecommons.org/licenses/by/4.0/','CC BY 4.0')+'. Precision filtering and date corrections are ours. '+link('https://www.archives.gov/research/military/air-force/ufos','National Archives program totals')+'.</p><p>GEIPAN case metadata © CNES, with alternate links to the independent OnDisclosure index, accessed via the '+link('https://huggingface.co/datasets/pepouze5/geipan_case_ovni','GEIPAN data mirror')+'. Municipal locations from '+link('https://geo.api.gouv.fr/','France’s government geographic API')+'. UK reports contain public sector information under the '+link('https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/','Open Government Licence v3.0')+'.</p><p>U.S. National Archives '+link('https://www.archives.gov/research/catalog/catalog-bulk-downloads/uap-bulk-download','RG 615 exports')+'. Official release metadata via '+link('https://pursueindex.com/cite/','PURSUE Index, BPS AI Software')+' and '+link('https://pursueufotracker.com/revisions','PURSUE Tracker')+'. The nine release dates are independent of event dates. Release search combines metadata with a 32,515-term lookup built from OCR, image descriptions and transcripts in the PURSUE Index. It uses the first three indexed pages per term per file. Common words, many one-off terms and short strings are omitted. Multiple search words may occur on different pages. Optical recognition errors can cause false matches. Secondary index links are included where available, since some official servers restrict direct access. External government links may be withdrawn or require a separate browser.</p><p>U.S. Navy video excerpts are silent, compressed copies of '+link('https://commons.wikimedia.org/wiki/File:FLIR1_Official_UAP_Footage_from_the_USG_for_Public_Release.webm','FLIR1')+' and '+link('https://commons.wikimedia.org/wiki/File:Go_Fast_Official_USG_Footage_of_UAP_for_Public_Release.webm','Go Fast')+'. The display uses '+link('https://www.naturalearthdata.com/','Natural Earth')+' relief and boundaries, WebGL Earth elevation, '+link('d3-license.txt','D3')+', '+link('lucide-icons-license.txt','Lucide')+' and '+link('dmsans.txt','DM Sans')+'.</p><h3>Further government archives</h3><p>Additional collections for research beyond the mapped set include '+link('https://www.canada.ca/en/library-archives/collection/research-help/science-technology/ufos.html','Library and Archives Canada')+', '+link('https://bibliotecavirtual.defensa.gob.es/BVMDefensa/exp_ovni/es/micrositios/inicio.do','Spain’s Ministry of Defence')+' and the '+link('https://www.aeronautica.difesa.it/ovni/','Italian Air Force')+'.</p>')
}
$('sources').onclick=about;$('search').onclick=()=>browse(null,'',true);$('records').onclick=()=>browse();$('files').onclick=()=>browse(null,'files');$('mapped').onclick=()=>browse(null,'map')
document.addEventListener('keydown',e=>{if(e.key==='/'&&!dlg.open&&loaded){e.preventDefault();browse(null,'',true)}})
async function init(){
 icons();resize()
 try{
  ;[rows,files,uk,borders,land]=await Promise.all(['reports','files','uk','borders','land'].map(async n=>{let res=await fetch(n+'.json');if(!res.ok)throw Error(n);return res.json()}))
  for(let r of rows){
   if(r.p)prepare(r);r.y=Number(r.d?.slice(0,4)||0);r.search=clean([r.t,r.i,r.h,r.a,r.c,r.b,r.d,r.g,r.n,country(r.c),status(r),...sources[r.s].slice(0,2)].join(' '));lookup[r.i]=r
  }
  for(let r of files)r.search=clean([r.t,r.a,r.b,r.d,r.n,r.k,r.g].join(' '))
  let h=location.hash.slice(1);selected=Object.hasOwn(lookup,h)?lookup[h]:lookup.N1
  apply();if(h)center(selected)
  loaded=true;draw()
 }catch(e){console.error(e);$('error').hidden=false;$('count').textContent='Unable to load records'}
}
init()
