/* VoltWay · Read-only tools for the existing dashboard.
   The only input is the last successful workbook snapshot, plus local what-if choices. */
const insights = (() => {
  'use strict';
  const name = (en, ar) => lang === 'ar' ? ar : en;
  const dayInCairo = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Africa/Cairo', year:'numeric', month:'2-digit', day:'2-digit'
  });
  const today = () => dayInCairo.format(new Date());
  const yes = value => norm(value) === 'yes';
  const complete = c => norm(c[13]) === 'compliant';
  const applicable = c => norm(c[13]) !== 'excluded' && norm(c[3]) !== 'no';
  const high = r => norm(r[7]) === 'high';
  const deadline = v => {
    const s = String(v || '').trim();
    const dmy = s.match(/^(\d{1,2})[/.](\d{1,2})[/.](\d{4})$/);
    const key = dmy ? dmy[3]+'-'+dmy[2].padStart(2,'0')+'-'+dmy[1].padStart(2,'0') : s;
    return /^\d{4}-\d{2}-\d{2}$/.test(key) && Number.isFinite(Date.parse(key)) ? key : '';
  };
  const rankDate = v => deadline(v) || '9999-12-31';
  const cid = row => idOf(row, 'controls');
  const rid = row => idOf(row, 'risks');
  const ratio = (n, d) => d ? (n*100/d).toFixed(1)+'%' : '—';
  const short = (v, n=95) => v && v.length > n ? v.slice(0,n-1)+'…' : v || '—';
  const departments = [
    ['Engineering & cloud','الهندسة والحوسبة السحابية',['Head of Engineering','Head of Cloud and DevOps']],
    ['IT & security','تكنولوجيا المعلومات والأمن',['IT Manager','CISO']],
    ['Stations & maintenance','تشغيل المحطات والصيانة',['Head of Station Operations','Field Maintenance Manager']],
    ['Legal & compliance','الشؤون القانونية والامتثال',['Legal and Compliance Manager']],
    ['HR','الموارد البشرية',['HR Manager']],['Finance','المالية',['Finance Manager']],
    ['Procurement','المشتريات',['Procurement Manager']],['Facilities','المرافق',['Facilities Manager']],
    ['Management','الإدارة',['CEO']]
  ];
  const byRole = new Map(departments.flatMap(([en,ar,owners]) => owners.map(o=>[o.trim().toLowerCase(),[en,ar]])));
  function analyse(snapshot, day) {
    const controls = snapshot.controls.rows, risks = snapshot.risks.rows;
    const C = new Map(controls.map(c => [cid(c), c])), R = new Map(risks.map(r => [rid(r), r]));
    const toRisk = new Map(controls.map(c => [cid(c), new Set()]));
    const toControl = new Map(risks.map(r => [rid(r), new Set()]));
    function connect(c,r) {
      if (!C.has(c) || !R.has(r)) return;
      toRisk.get(c).add(r);
      toControl.get(r).add(c);
    }
    for (const c of controls) {
      for (const id of (c[10] || '').toUpperCase().match(/\bR-\d+\b/g) || []) connect(cid(c),id);
    }
    for (const r of risks) {
      for (const id of (r[13] || '').match(/\b\d+\.\d+\b/g) || []) connect(id,rid(r));
    }
    const tracked = controls.filter(applicable), open = tracked.filter(c=>!complete(c));
    const linkedRisks = c => [...toRisk.get(cid(c))].map(id=>R.get(id));
    const linkedControls = r => [...toControl.get(rid(r))].map(id=>C.get(id));
    const ranking = [...risks].sort((a,b)=> Number(b[6])-Number(a[6]) ||
      rankDate(a[11]).localeCompare(rankDate(b[11])) || rid(a).localeCompare(rid(b)));
    const highRisks = ranking.filter(high);
    const pastDue = c => Boolean(deadline(c[12]) && deadline(c[12]) < day);
    const alerts = {
      untreated: highRisks.filter(r=>norm(r[12])!=='completed' &&
        (['','not started','unplanned'].includes(norm(r[12])) || ['', 'n/a','-','—'].includes(norm(r[9])))),
      late: open.filter(pastDue).sort((a,b)=>rankDate(a[12]).localeCompare(rankDate(b[12]))),
      evidence: tracked.filter(c=>yes(c[6])&&!yes(c[11])),
      conflicts: [],
      reviews: risks.filter(r=>/^overdue/i.test(r[22]) || (deadline(r[21]) && deadline(r[21]) < day))
    };
    for (const r of risks) {
      if (!deadline(r[11]) || norm(r[12])==='completed') continue;
      const after = linkedControls(r).filter(c=>applicable(c) && !complete(c) && deadline(c[12])>deadline(r[11]));
      if (after.length) alerts.conflicts.push({r,after:after.sort((a,b)=>rankDate(b[12]).localeCompare(rankDate(a[12])))});
    }
    const byDept = new Map();
    for (const c of tracked) {
      const role = c[8]?.trim() || '—';
      const labels = byRole.get(norm(role)) || (role==='—' ? ['Unassigned','غير محدد'] : [role,role]);
      if (!byDept.has(labels[0])) byDept.set(labels[0],{labels,roles:new Set(),total:0,done:0,open:0,items:[]});
      const group=byDept.get(labels[0]);
      group.roles.add(role);
      group.total++;
      if (complete(c)) group.done++;
      else { group.open++; group.items.push(c); }
    }
    const groups = [...byDept.values()].sort((a,b)=>b.open-a.open || b.total-a.total || a.labels[0].localeCompare(b.labels[0]));
    const priorities = open.map(c=>({c,exposed:linkedRisks(c).filter(high), late:pastDue(c)}))
      .sort((a,b)=>b.exposed.length-a.exposed.length || Number(b.late)-Number(a.late) ||
        rankDate(a.c[12]).localeCompare(rankDate(b.c[12])) || cid(a.c).localeCompare(cid(b.c),'en',{numeric:true})).slice(0,5);
    return {C,R,open,tracked,day,linkedRisks,linkedControls,top:ranking.slice(0,5),alerts,groups,priorities,
      count:Object.values(alerts).reduce((n,list)=>n+list.length,0)};
  }

  function projection(model, choices) {
    const required = model.tracked.length, before = required-model.open.length;
    const involved = new Set();
    let finished=0, partial=0;
    for (const c of model.open) {
      if(!choices.has(cid(c))) continue;
      if(choices.get(cid(c)) || yes(c[11])) finished++;
      else partial++;
      model.linkedRisks(c).forEach(r=>involved.add(rid(r)));
    }
    return {required,before,after:before+finished,partial,risks:involved.size};
  }

  function differences(prev, next) {
    if (!prev) return [];
    const result = [];
    for (const type of ['controls','risks']) {
      const prior = new Map(prev[type].rows.map(r=>[idOf(r,type),r]));
      for (const row of next[type].rows) {
        const id=idOf(row,type), old=prior.get(id);
        if (!old) result.push({type,id,kind:'added',before:'—',after:titleOf(row,type)});
        else row.forEach((value,index)=>{
          if (value!==old[index]) result.push({type,id,index,field:next[type].columns[index],before:old[index],after:value});
        });
        prior.delete(id);
      }
      for (const [id,row] of prior) result.push({type,id,kind:'removed',before:titleOf(row,type),after:'—'});
    }
    return result;
  }

  let model, baseline, latest=[], detected=[], timer, revised=false;
  const choices = new Map();
  const panel=(title,cls='g st')=>{
    const box=el('div',null,cls);
    if(title) box.append(el('h2',title));
    return box;
  };
  function link(text,hash,cls='b') {
    const a=el('a',text,cls);
    a.href='#'+hash;
    return a;
  }
  function action(text,run,cls='b') {
    const b=el('button',text,cls);
    b.type='button'; b.onclick=run;
    return b;
  }
  function record(type,id,caption=id,cls='vw-id') {
    const a=link(caption,'control/'+type+'/'+encodeURIComponent(id),cls);
    a.dir='auto';
    return a;
  }
  const alertTitle=()=>name('Alerts','التنبيهات')+(model?' ('+model.count+')':'');
  function tools(target,omit='') {
    const items=[['management',name('Management','الإدارة')],['alerts',alertTitle()],['simulation',name('What if?','المحاكاة')]];
    target.replaceChildren(...items.filter(([page])=>page!==omit).map(([page,title])=>link(title,page)));
  }
  function header(key,title,subtitle){
    const box=panel(null,'g top st');
    const h=el('h1',title);h.tabIndex=-1;
    const nav=el('div',null,'row vw-actions');tools(nav,key);
    if(key!=='management')nav.append(link(t('controller'),'control'));
    const connection=el('p',null,'vw-connection');connection.id='vw-state-'+key;
    box.append(h,el('p',subtitle),nav,connection);
    return box;
  }
  function charge(fill,isTest=false) {
    const icon=el('span',null,'vw-cell');
    icon.setAttribute('role','meter');
    icon.setAttribute('aria-label',isTest?name('Projected compliance','الامتثال المتوقع'):t('complianceStatus'));
    icon.setAttribute('aria-valuemin','0');icon.setAttribute('aria-valuemax','100');
    const inside=el('i');
    icon.append(inside);
    setCharge(icon,fill);
    return icon;
  }
  function setCharge(icon,p) {
    const value=Math.max(0,Math.min(100,Number(p)||0));
    icon.firstChild.style.width=value+'%';
    icon.setAttribute('aria-valuenow',String(+value.toFixed(1)));
  }
  function mount(){
    for (const id of ['homeComplete','readyComplete','dk-count']){
      const node=$(id),wrap=el('div',null,'row vw-charge');
      node.before(wrap);
      const battery=charge(0); battery.hidden=true;
      wrap.append(node,battery);
    }
    for (const id of ['v-control','v-ready']) {
      const nav=el('div',null,'row vw-actions');
      nav.id=id+'-tools'; $(id).querySelector('.top').append(nav);
    }
    for(const key of ['management','alerts','simulation']){
      const s=el('section',null,'v');
      s.id='v-'+key;s.hidden=true;
      const w=el('div',null,'w');w.id='vw-'+key;
      s.append(w); document.querySelector('main').append(s);
    }
    const toast=el('div',null,'g vw-toast');
    toast.id='vw-toast';toast.hidden=true;toast.setAttribute('role','status');
    document.body.append(toast);
    const jump=el('div',null,'row vw-actions'); jump.id='vw-home-tools';
    $('homeMetrics').after(jump);
    for(const sel of ['#v-risks','#v-controls']){
      const a=link('', 'alerts','vw-alert-link');
      sel==='#v-risks'?$('lt').before(a):$('cl').after(a);
    }
  }
  function toolLabels(){
    for(const id of ['vw-home-tools','v-control-tools','v-ready-tools'])tools($(id));
    document.querySelectorAll('.vw-alert-link').forEach(a=>a.textContent=alertTitle());
  }
  function links(type,row) {
    const isRisk=type==='risks';
    const linked=isRisk?model.linkedControls(row):model.linkedRisks(row);
    const box=el('div',null,'vw-links'), head=el('div',null,'row');
    const heading=isRisk?name('Linked controls','الضوابط المرتبطة'):name('Linked risks','المخاطر المرتبطة');
    head.append(el('h3',heading+' ('+linked.length+')'));
    if(!isRisk && applicable(row) && !complete(row)){
      head.append(link(name('Try in simulation','جرّب في المحاكاة'),'simulation/'+encodeURIComponent(cid(row)),'vw-id'));
    }
    box.append(head);
    if(isRisk){
      const info=el('div',null,'row');
      info.append(el('span',row[20]||'—'), pill(t('inherent')+' '+(row[6]||'—'),statusColors[row[7]]),
        pill(name('Planned residual','المتبقي المخطط')+' '+(row[16]||'—'),statusColors[row[17]]));
      box.append(info);
    }
    if(!linked.length) return box;
    const list=el('div',null,'vw-map');
    for(const item of linked){
      const id=isRisk?cid(item):rid(item);
      const a=record(isRisk?'controls':'risks',id,'','vw-target');
      const tag=el('b',id); tag.dir='ltr';
      const title=el('span',isRisk?titleOf(item,'controls'):(item[3]||item[2]));
      const info=el('span',null,'row');
      if(isRisk){
        info.append(pill(label(item[13]),statusColors[item[13]]),
          el('small',name('Implemented','التنفيذ')+' · '+label(item[6]||'—')),
          el('small',name('Evidence','الدليل')+' · '+label(item[11]||'—')),el('small',item[8]||'—'));
      }else{
        info.append(pill(label(item[7])+' '+item[6],statusColors[item[7]]),
          el('small',name('Planned residual','المتبقي المخطط')+' · '+(item[16]||'—')),
          el('small',item[20]||'—'),el('small',label(item[12])));
      }
      a.append(tag,title,info);
      list.append(a);
    }
    box.append(list);
    return box;
  }

  function updateSimulation(){
    const out=$('vw-results'), basket=$('vw-basket');
    if(!out || !model) return;
    const result=projection(model,choices);
    const current=model.open.filter(c=>choices.has(cid(c)));
    const stats=el('div',null,'st');
    const line=(title,before,after,head=false)=>{
      const item=el('div',null,'vw-line');
      for(const val of [title,before,after])item.append(el(head?'b':'span',val));
      stats.append(item);
    };
    line(t('status'),name('Live','فعلي'),name('Scenario','محاكاة'),true);
    line(t('complianceStatus'),ratio(result.before,result.required),ratio(result.after,result.required));
    line(label('Compliant'),result.before,result.after);
    line(name('Remaining','المتبقي'),result.required-result.before,result.required-result.after);
    out.replaceChildren(stats,charge(result.required?result.after*100/result.required:0,true),
      el('p',name(current.length+' selected · '+result.risks+' linked risks',current.length+' ضوابط مختارة · '+result.risks+' مخاطر مرتبطة')));
    if(result.partial) out.append(el('p',name('Missing evidence on '+result.partial+' selected controls. They stay in progress.','ينقص الدليل في '+result.partial+' من الضوابط المختارة. تظل قيد التنفيذ.')));
    if(revised)out.append(el('p',name('Workbook updated. The scenario now uses the latest applicable controls.','اتحدّث الشيت. المحاكاة مبنية على آخر بيانات الضوابط القابلة للتطبيق.')));
    basket.replaceChildren();
    const reset=$('vw-reset'); reset.disabled=!current.length;
    for(const c of current){
      const id=cid(c), row=el('div',null,'st vw-entry'), labelRow=el('label',null,'row');
      const input=el('input'); input.type='checkbox';input.checked=choices.get(id)||yes(c[11]);input.disabled=yes(c[11]);
      input.onchange=()=>{choices.set(id,input.checked);updateSimulation()};
      labelRow.append(input,el('span',yes(c[11])?name('Evidence already available','الدليل متاح بالفعل'):name('Include evidence','إضافة دليل في المحاكاة')));
      const remove=action(name('Remove','إزالة'),()=>{choices.delete(id);renderPicker();updateSimulation()},'lk');
      row.append(el('b',c[1]),el('small',label(c[13])+' · '+c[8]),labelRow,remove);
      basket.append(row);
    }
    if(!current.length)basket.append(el('p',name('Pick a control to compare the results.','اختر ضابطًا لمقارنة النتيجة.')));
  }
  function renderPicker(){
    const select=$('vw-pick'), prev=select.value, q=norm($('vw-search').value);
    const options=model.open.filter(c=>!choices.has(cid(c)) && norm(c.join(' ')).includes(q))
      .map(c=>new Option(c[1]+' · '+label(c[13]),cid(c)));
    select.replaceChildren(...(options.length?options:[new Option(t('noRecords'),'')]));
    if (options.some(o=>o.value===prev))select.value=prev;
    $('vw-add').disabled=select.disabled=!options.length;
  }
  function simulation(root,pick) {
    if(pick && model.open.some(c=>cid(c)===pick) && !choices.has(pick))choices.set(pick,true);
    const heading=header('simulation',name('What-if simulation','محاكاة التنفيذ'),
      name('Assume the selected controls are fully implemented. Only controls with evidence count as compliant. Risk scores stay as recorded.','بنفترض تنفيذ الضوابط المختارة بالكامل. الضوابط اللي معاها دليل بس بتتحسب متوافقة. درجات المخاطر تفضل زي ما هي في الشيت.'));
    const local=pill(name('Local scenario · no changes to Google Sheets','محاكاة محلية · بدون تعديل في الشيت'),'#ffc35a');heading.querySelector('.row').prepend(local);
    const pair=el('div',null,'two'), input=panel(name('Choose controls','اختار الضوابط')),results=panel(name('Before and after','قبل وبعد'));
    const search=el('input'); search.id='vw-search';search.type='search';search.placeholder=t('searchControl');search.setAttribute('aria-label',search.placeholder);search.oninput=renderPicker;
    const select=el('select');select.id='vw-pick';select.setAttribute('aria-label',t('controls'));
    const add=action(name('Simulate implementation','جرّب التنفيذ'),()=>{
      if(!select.value)return; choices.set(select.value,true);renderPicker();updateSimulation();
    },'b p');
    add.id='vw-add';
    const basket=el('div',null,'st');basket.id='vw-basket';
    const out=el('div',null,'st');out.id='vw-results';out.setAttribute('aria-live','polite');
    const clear=action(name('Reset scenario','تصفير المحاكاة'),()=>{choices.clear();revised=false;search.value='';renderPicker();updateSimulation()});clear.id='vw-reset';
    input.append(search,select,add,basket);results.append(out,clear);
    pair.append(input,results);root.replaceChildren(heading,pair);
    renderPicker();updateSimulation();
  }

  function definitions(){
    return {
      untreated:name('High risks with no action or treatment not started','مخاطر عالية لم تبدأ معالجتها أو بدون إجراء'),
      late:name('Open controls past their target date','ضوابط مفتوحة عدّت تاريخ التنفيذ'),
      evidence:name('Implemented without evidence','ضوابط منفّذة بدون دليل'),
      conflicts:name('Risk dates ahead of linked controls','مخاطر ميعادها قبل انتهاء الضوابط المرتبطة'),
      reviews:name('Overdue risk reviews','مراجعات المخاطر المتأخرة')
    };
  }
  function alerts(root){
    const titles=definitions(), colors=['#ff8f78','#ffa361','#ffc35a','#ff8f78','#ffc35a'];
    const heading=header('alerts',name('Smart alerts','التنبيهات'),
      name('Based on the latest workbook values and today’s date in Cairo. Each date conflict is grouped under its risk.','حسب آخر بيانات الشيت وتاريخ النهارده في القاهرة. تعارضات المواعيد متجمّعة حسب الخطر.'));
    const openSections=new Set([...root.querySelectorAll('details[open]')].map(d=>d.id));
    const blocks=Object.entries(model.alerts).map(([key,items],index)=>{
      const box=el('details',null,'g hw vw-fold');box.id='vw-'+key;
      box.open=openSections.has(box.id)||(!root.querySelector('details')&&key==='untreated'&&!!items.length);
      const summary=el('summary');
      summary.append(pill(items.length,items.length?colors[index]:'#7fe0b0'),document.createTextNode(' '+titles[key]));
      box.append(summary);
      if(!items.length) box.append(el('p',name('No outstanding items.','لا توجد حالات حاليًا.')));
      for(const item of items){
        const isControl=key==='late'||key==='evidence',isMismatch=key==='conflicts';
        const r=isMismatch?item.r:item, type=isControl?'controls':'risks';
        const row=el('div',null,'vw-entry st'), head=el('div',null,'row');
        head.append(record(type,idOf(r,type)),el('b',isControl?titleOf(r,type):r[3]||r[2]),
          pill(label(isControl?r[13]:r[7]),statusColors[isControl?r[13]:r[7]]));
        row.append(head);
        const summaryText = isControl ? [r[8],r[12],key==='evidence'?name('Evidence needed','محتاج دليل'):''] :
          [r[20],key==='reviews'?r[21]:r[11],key==='reviews'?r[22]:!r[9]?name('No action recorded','بدون إجراء مسجّل'):r[12]];
        row.append(el('p',summaryText.filter(Boolean).join(' · ')));
        if(isMismatch){
          const dates=el('div',null,'row');
          item.after.forEach(c=>dates.append(record('controls',cid(c),cid(c)+' · '+c[12])));
          row.append(dates);
        }
        box.append(row);
      }
      return box;
    });
    root.replaceChildren(heading,...blocks);
  }

  const groupNote=()=>name('Based on control owners. Engineering includes cloud, IT includes security, and operations includes field maintenance. Excluded controls do not count.',
    'التجميع حسب مسؤول الضابط. الهندسة تشمل السحابة، وتكنولوجيا المعلومات تشمل الأمن، والتشغيل يشمل الصيانة الميدانية. الضوابط المستبعدة خارج الحساب.');
  const priorityNote=()=>name('Open controls ranked by number of linked high risks, then overdue status and nearest deadline.',
    'بنرتّب الضوابط المفتوحة حسب عدد المخاطر العالية المرتبطة، ثم التأخير وأقرب موعد تنفيذ.');
  function management(root){
    const heading=header('management',name('Management dashboard','لوحة الإدارة'),
      name('Live workbook figures. What-if choices are excluded from this view and its PDF.','الأرقام الفعلية من الشيت. اختيارات المحاكاة مش داخلة في اللوحة أو التقرير.'));
    const download=action(name('Download PDF','تنزيل PDF'),async()=>{
      const snap=data, calc=model, stale=error, locale=lang;
      download.disabled=true;
      try{
        const file=makePDF(snap,calc,stale,locale);
        const url=URL.createObjectURL(file), a=el('a');
        a.href=url;a.download='VoltWay-GRC-'+calc.day+'.pdf';
        document.body.append(a);a.click();a.remove();
        setTimeout(()=>URL.revokeObjectURL(url),60000);
      }catch(err){console.error(err);text('vw-export-note',name('PDF export failed. Please try again.','تعذر تجهيز التقرير. جرّب تاني.'))}
      finally{download.disabled=false}
    },'b p');
    const note=el('p'); note.id='vw-export-note';note.setAttribute('role','status');
    heading.querySelector('.row').prepend(download);heading.append(note);
    const metrics=el('div',null,'big');
    const peak=model.groups[0]?.open || 0;
    for(const [v,k] of [[percent(),t('complianceStatus')],[data.riskSummary.high,label('High')+' · '+t('risks')],[model.open.length,name('Open controls','الضوابط المفتوحة')],[model.count,name('Alerts','التنبيهات')]]){
      const n=el('div');n.append(el('span',v,'n'),el('p',k));metrics.append(n);
    }
    heading.append(metrics);
    const pair=el('div',null,'two');
    const top=panel(name('Top 5 risks','أعلى ٥ مخاطر'));
    top.append(el('p',name('Ranked by inherent score, then target date. Residual scores are planned.','حسب درجة الخطر الأولية ثم الموعد. الدرجات المتبقية تقديرية حسب الخطة.')));
    for(const r of model.top){
      const row=el('div',null,'vw-entry'), keys=el('div',null,'row');
      keys.append(record('risks',rid(r)),pill(t('inherent')+' '+r[6],statusColors[r[7]]),pill(t('residual')+' '+r[16],statusColors[r[17]]));
      row.append(keys,el('b',r[3]||r[2]),el('p',short(r[1],160)),el('p',[r[20],r[11],r[12]].filter(Boolean).join(' · ')));
      top.append(row);
    }
    if(!model.top.length) top.append(el('p',t('noRecords')));
    const tasks=panel(name('Implementation priorities','أولويات التنفيذ'));tasks.append(el('p',priorityNote()));
    for(const {c,exposed} of model.priorities){
      const box=el('div',null,'vw-entry'), h=el('div',null,'row');
      h.append(record('controls',cid(c)),pill(label(c[13]),statusColors[c[13]]),el('small',name('High risks · ','مخاطر عالية · ')+exposed.length));
      box.append(h,el('b',titleOf(c,'controls')),el('p',[c[8],c[12]].filter(Boolean).join(' · ')),
        link(name('Try in simulation','جرّب في المحاكاة'),'simulation/'+cid(c),'vw-id'));
      tasks.append(box);
    }
    if(!model.priorities.length)tasks.append(el('p',t('noRecords')));
    pair.append(top,tasks);
    const depts=panel(name('Readiness by department','الجاهزية حسب الإدارة'));
    depts.append(el('p',groupNote()));
    if(peak)depts.append(el('h3',name('Most open controls','أكبر عدد من الضوابط المفتوحة')+' · '+model.groups.filter(g=>g.open===peak).map(g=>name(...g.labels)).join(' / ')+' ('+peak+')'));
    const expanded=new Set([...root.querySelectorAll('details[open]')].map(x=>x.dataset.dept));
    for(const g of model.groups){
      const row=el('details',null,'vw-entry'),summary=el('summary',null,'vw-group');
      row.dataset.dept=g.labels[0];row.open=expanded.has(g.labels[0]);
      const fill=el('div',null,'mt'), inner=el('i');inner.style.width=100*g.done/g.total+'%';fill.append(inner);
      summary.append(el('b',name(...g.labels)),fill,el('span',ratio(g.done,g.total)+' · '+g.done+'/'+g.total+' · '+name('Open ','المفتوح ')+g.open));
      row.append(summary,el('p',[...g.roles].join(' / ')));
      const ids=el('div',null,'row');g.items.forEach(c=>ids.append(record('controls',cid(c))));row.append(ids);depts.append(row);
    }
    root.replaceChildren(heading,pair,depts);
  }

  // Render in the browser to keep Arabic shaping and the whole snapshot on the device.
  function makePDF(snap,calc,stale,locale) {
    const ar=locale==='ar', L=(a,b)=>ar?b:a, pages=[];
    const W=794,H=1123,scale=2,ink='#162e2c',gray='#48615d',orange='#ffab70';
    const ctl=snap.dashboard, r=snap.riskSummary;
    const time=new Date(snap.updatedAt).toLocaleString('en-GB',{timeZone:'Africa/Cairo',dateStyle:'medium',timeStyle:'short'});
    let ctx,canvas;
    function rect(x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(x,y,w,h)}
    function write(value,x,y,size=15,bold=false,color=ink,max=696,align='left'){
      let s=String(value??'—').replace(/\s+/g,' ').trim();
      const rtl=/[\u0600-\u06ff]/.test(s);
      ctx.direction=rtl?'rtl':'ltr';
      ctx.font=(bold?'700 ':'400 ')+size+'px "IBM Plex Sans Arabic", Arial, "DejaVu Sans", "Noto Sans Arabic", sans-serif';
      ctx.fillStyle=color;
      ctx.textAlign=align;
      if(ctx.measureText(s).width>max){
        let n=s.length,low=0;
        while(low<n){const m=Math.ceil((low+n)/2);if(ctx.measureText(s.slice(0,m)+'…').width<=max)low=m;else n=m-1}
        s=s.slice(0,low)+'…';
      }
      ctx.fillText(s,x,y);
    }
    function start(title){
      canvas=document.createElement('canvas');canvas.width=W*scale;canvas.height=H*scale;
      ctx=canvas.getContext('2d');ctx.scale(scale,scale);
      rect(0,0,W,H,'#ffffff');rect(0,0,W,136,ink);rect(0,136,W,5,orange);
      write('VoltWay   /   GRC',42,45,21,true,orange);
      write('ISO/IEC 27001:2022',752,44,15,true,'#ffffff',230,'right');
      write(title,42,104,32,true,'#ffffff');
      write(L('Workbook snapshot · Cairo','بيانات الشيت · القاهرة'),42,177,15,true,gray,246);
      write(time,ar?226:300,177,15,true,gray,218);
      write(stale?L('LAST AVAILABLE SYNC','آخر مزامنة متاحة'):L('LIVE DATA AT EXPORT','البيانات وقت التصدير'),752,177,14,true,stale?'#9c3c10':gray,230,'right');
      rect(42,1057,710,1,'#c1d4ce');write('VoltWay Egypt    /    GRC',42,1091,14,true,gray);
      write(String(pages.length+1).padStart(2,'0'),752,1091,15,true,gray,80,'right');
    }
    const finish=()=>pages.push(Uint8Array.from(atob(canvas.toDataURL('image/jpeg',0.94).split(',')[1]),v=>v.charCodeAt(0)));
    function headerLine(y,labels) {
      rect(42,y-21,710,32,'#dfece7');
      for(const [s,x,max] of labels)write(s,x,y,13,true,gray,max);
    }
    start(L('Management report','تقرير الإدارة'));
    const metrics=[[ratio(ctl.compliant,ctl.applicable),L('Compliance','الامتثال')],[ctl.compliant+' / '+ctl.applicable,L('Complete / required','المكتمل من المطلوب')],[r.high,L('High risks','مخاطر عالية')],[calc.open.length,L('Open controls','ضوابط مفتوحة')]];
    metrics.forEach(([n,title],i)=>{
      const x=42+i*180;rect(x,199,170,83,'#eef4f1');
      write(n,x+12,238,24,true,ink,150);write(title,x+12,266,14,false,gray,151);
    });
    write(L('Top five risks','أعلى خمسة مخاطر'),42,326,22,true);
    write(L('Inherent score first. Residual scores reflect the treatment plan.','الترتيب بالدرجة الأولية. الدرجة المتبقية حسب خطة المعالجة.'),42,353,15,false,gray);
    headerLine(393,[[L('ID','الرمز'),54,69],[L('Asset / risk owner','الأصل ومسؤول الخطر'),128,296],[L('Inherent','أولي'),440,77],[L('Residual','متبقي'),531,82],[L('Target','الموعد'),636,110]]);
    calc.top.forEach((risk,i)=>{
      const y=435+i*53;rect(42,y+22,710,1,'#d8e5e0');
      write(rid(risk),54,y,15,true,ink,72);write(risk[3]||risk[2],128,y-7,15,true,ink,298);
      write(risk[20],128,y+13,13,false,gray,298);write(risk[6],454,y,17,true,'#ae4325',62);
      write(risk[16],550,y,17,true,ink,66);write(risk[11]||'—',636,y,14,false,ink,109);
    });
    write(L('Implementation priorities','أولويات التنفيذ'),42,711,22,true);
    write(L('Ordered by high-risk coverage, overdue status and target date.','الترتيب حسب تغطية المخاطر العالية والتأخير والموعد.'),42,737,15,false,gray);
    headerLine(779,[[L('ID','الرمز'),54,65],[L('Control / owner','الضابط والمسؤول'),128,344],[L('High risks','مخاطر عالية'),492,92],[L('Target','الموعد'),636,110]]);
    calc.priorities.forEach(({c,exposed},i)=>{
      const y=819+i*50;rect(42,y+22,710,1,'#d8e5e0');write(cid(c),54,y,15,true,ink,64);
      write(titleOf(c,'controls'),128,y-7,15,true,ink,350);write(c[8],128,y+13,13,false,gray,350);
      write(exposed.length,517,y,17,true,ink,80);write(c[12]||'—',636,y,14,false,ink,106);
    });
    finish();
    const groups=calc.groups;
    for(let offset=0;offset<Math.max(1,groups.length);offset+=11){
      start(L('Department readiness','الجاهزية حسب الإدارة'));
      write(L('Applicable controls by owner function','الضوابط القابلة للتطبيق حسب وظيفة المسؤول'),42,224,21,true);
      write(L('Engineering includes cloud, IT includes security, operations includes field maintenance.','الهندسة تشمل السحابة، وتكنولوجيا المعلومات تشمل الأمن، والتشغيل يشمل الصيانة الميدانية.'),42,253,15,false,gray,710);
      headerLine(299,[[L('Department','الإدارة'),54,227],[L('Compliance','الامتثال'),301,200],[L('Complete / total','مكتمل / إجمالي'),530,131],[L('Open','المفتوح'),690,57]]);
      groups.slice(offset,offset+11).forEach((g,i)=>{
        const y=344+i*36;write(L(...g.labels),54,y,14,true,ink,235);
        rect(301,y-11,135,11,'#e2ebe8');rect(301,y-11,135*g.done/g.total,11,'#278066');
        write(ratio(g.done,g.total),447,y,14,true,gray,76);
        write(g.done+' / '+g.total,552,y,14,false,ink,97);write(g.open,699,y,15,true,ink,40);
      });
      write(L('Alerts by category','التنبيهات حسب النوع'),42,761,22,true);
      const names=definitions();
      Object.keys(calc.alerts).forEach((key,i)=>{
        const y=807+i*39;rect(42,y-24,710,34,i%2?'#ffffff':'#eef4f1');
        write(names[key],54,y,15,false,ink,618);
        write(calc.alerts[key].length,728,y,16,true,ink,52,'right');
      });
      write(L('Date conflicts are grouped by risk. No simulation choices are included.','تعارضات المواعيد مجمعة حسب الخطر. التقرير لا يتضمن اختيارات المحاكاة.'),42,1027,14,false,gray,710);
      finish();
    }
    // A4 PDF with one high-resolution image per page. No cloud PDF service or fonts required.
    return pack(pages,W*scale,H*scale);
  }
  function pack(pages,w,h){
    const chunks=[], offsets=[0], encoder=new TextEncoder();
    let bytes=0;
    const put=value=>{
      const chunk=typeof value==='string'?encoder.encode(value):value;
      chunks.push(chunk);bytes+=chunk.byteLength;
    };
    const obj=(n,s)=>{offsets[n]=bytes;put(n+' 0 obj\n'+s+'\nendobj\n')};
    put('%PDF-1.4\n%âãÏÓ\n');
    obj(1,'<< /Type /Catalog /Pages 2 0 R >>');
    obj(2,'<< /Type /Pages /Count '+pages.length+' /Kids [ '+pages.map((_,i)=>(3+i*3)+' 0 R').join(' ')+' ] >>');
    pages.forEach((buf,i)=>{
      const n=3+i*3,paint='q\n595 0 0 842 0 0 cm\n/Report Do\nQ\n';
      obj(n,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /Report '+(n+1)+' 0 R >> >> /Contents '+(n+2)+' 0 R >>');
      offsets[n+1]=bytes;
      put((n+1)+' 0 obj\n<< /Type /XObject /Subtype /Image /Width '+w+' /Height '+h+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+buf.length+' >>\nstream\n');
      put(buf);put('\nendstream\nendobj\n');
      obj(n+2,'<< /Length '+paint.length+' >>\nstream\n'+paint+'endstream');
    });
    const xref=bytes;
    put('xref\n0 '+offsets.length+'\n0000000000 65535 f \n');
    for(let i=1;i<offsets.length;i++)put(String(offsets[i]).padStart(10,'0')+' 00000 n \n');
    put('trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n');
    return new Blob(chunks,{type:'application/pdf'});
  }

  function describe(change){
    const what=change.kind==='added'?name('Added','إضافة'):change.kind==='removed'?name('Removed','حذف'):change.field;
    return change.id+' · '+what+' · '+short(change.before,65)+(lang==='ar'?' ← ':' → ')+short(change.after,65);
  }
  function addChanges(previous,next){
    detected=differences(previous,next);
    if(!detected.length)return;
    const stamp=new Date(next.updatedAt).toLocaleTimeString('en-GB');
    latest=[...detected.map(c=>({...c,stamp})),...latest].slice(0,30);
  }
  function log(){
    const target=$('dk-log');
    const rows=latest.map(c=>{
      const li=el('li');
      li.append(el('code',c.stamp),el('span',describe(c)));
      if((c.type==='controls'?model.C:model.R).has(c.id))li.append(record(c.type,c.id,name('View','عرض')));
      return li;
    });
    target.replaceChildren(...(rows.length?rows:[el('li',t('noChanges'))]));
  }
  function showChanges(){
    if(!detected.length)return;
    const changes=detected;detected=[];
    const toast=$('vw-toast');
    const focus=new Set(), flash=n=>{if(n)focus.add(n)};
    for(const c of changes){
      const target=$((c.type==='controls'?'c-':'r-')+c.id);
      flash(target?.querySelector('summary'));
      if(Number.isInteger(c.index)){
        const sel='[data-field="'+c.index+'"]';
        flash(target?.querySelector(sel));
        if(c.type===mode && chosen[mode]===c.id)flash($('dk-fields').querySelector(sel));
      }
      if(c.type==='controls' && [3,6,11,13].includes(c.index)){
        ['homePercent','readyPercent','dk-share','homeBar','readyBar','dk-bar','homeMetrics','th'].forEach(k=>flash($(k)));
      }
      if(c.type==='risks' && [4,5,6,7,14,15,16,17].includes(c.index)){
        ['hm','dk-risks','homeRiskBars','riskCompare'].forEach(k=>flash($(k)));
      }
    }
    for(const n of focus){n.classList.add('vw-updated');const until=Date.now()+3000;n.dataset.changed=until;
      setTimeout(()=>{if(n.dataset.changed===String(until))n.classList.remove('vw-updated')},3000)}
    const first=changes[0], target=first.kind==='removed'?link(t('liveChanges'),'control','vw-id'):record(first.type,first.id,name('View','عرض'));
    toast.replaceChildren(el('b',name('Sheet updated','تغيير في الشيت')+(changes.length>1?' (+'+(changes.length-1)+')':'')),el('p',describe(first)),target);
    toast.hidden=false;clearTimeout(timer);timer=setTimeout(()=>{toast.hidden=true},3000);
  }
  const extra=['management','alerts','simulation'];
  function page(){
    if(!extra.includes(active))return;
    const root=$('vw-'+active);
    if(!model){root.replaceChildren(el('p',error?t('error'):t('noData'),'g'));return}
    if(active==='management')management(root);
    if(active==='alerts')alerts(root);
    if(active==='simulation'){
      const pick=location.hash.split('/')[1];
      const input=$('vw-search'), query=input?.value||'', picked=$('vw-pick')?.value;
      const focused=input&&document.activeElement===input;
      simulation(root,pick);
      if(pick)history.replaceState(null,'','#simulation');
      if(query){$('vw-search').value=query;renderPicker()}
      if(picked&&[...$('vw-pick').options].some(o=>o.value===picked))$('vw-pick').value=picked;
      if(focused)$('vw-search').focus({preventScroll:true});
    }
    stamp();
  }
  function navigate(){
    const [,type,id]=location.hash.slice(1).split('/');
    if(active==='control' && ['controls','risks'].includes(type) && /^[A-Za-z0-9.-]+$/.test(id||'')){
      mode=type;chosen[type]=id;
      if(data)renderDesk();
    }
    page();
  }
  function deskAddress(){
    if(active==='control')history.replaceState(null,'','#control/'+mode+'/'+encodeURIComponent(chosen[mode]));
  }
  function prepare(snapshot){
    model=analyse(snapshot,today());
    if(baseline && choices.size && baseline!==signature)revised=true;
    baseline=signature;
    for(const key of choices.keys())if(!model.open.some(c=>cid(c)===key))choices.delete(key);
  }
  function render(){
    toolLabels();
    document.querySelectorAll('.vw-charge .vw-cell').forEach(b=>{b.hidden=false;b.setAttribute('aria-label',t('complianceStatus'));setCharge(b,100*data.dashboard.share)});
    page();
    showChanges();
  }
  function stamp(){
    const info=$('vw-state-'+active);
    if(info){
      const state=data?t('last')+' · '+new Date(data.updatedAt).toLocaleTimeString(lang==='ar'?'ar-EG':'en-GB'):'';
      info.textContent=(error?t('retry')+' ':'')+state;
    }else if(!data && error && extra.includes(active)){
      const p=$('vw-'+active).querySelector('p');if(p)p.textContent=t('error');
    }
  }
  function live(){
    if(model && model.day!==today()){prepare(data);render()}
    stamp();
    if(['controls','risks','ready'].includes(active)){
      const container=$('v-'+active).querySelector('.top');
      let alert=container.querySelector('.vw-offline');
      if(!alert){alert=el('p',null,'vw-offline');container.append(alert)}
      alert.hidden=!error;
      if(error)alert.textContent=data?t('retry'):t('error');
    }
  }
  return {mount,toolLabels,prepare,links,log,addChanges,render,extra,navigate,deskAddress,live};
})();
