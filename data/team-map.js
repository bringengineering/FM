// FM team maps. Keep all team-entered content in the existing authenticated workflow scope.
(() => {
'use strict';
const phases = ['input','work','output'];
const topics = [
 ['release','통합·배포','각 방의 작업이 하나의 배포판이 되기까지','CTO 박사','백엔드 총괄  /  통합 작업방','#116457',
 '공동대표|우선순위, 이번에 바꿀 기능과 공개 범위;화면 디자인|확정 화면, 버튼 동작, 모바일·PC 기준;건물 데이터|자료 위치, 출처, 갱신일과 건물 식별자;건물판|건물·층·호실의 관계와 화면 항목 정의;연구·데이터과학|계측 단위와 실측·가상 구분, 판정 기준;개발본부·앱 개발|구현한 변경분, 실행 방법과 미해결 오류;플랫폼 개발 · GitHub|기준 코드, 변경 요청, DB 변경 이력',
 '변경 범위 확정|화면별로 필요한 데이터와 API 정리;데이터 연결|건물 ID와 사용자별 접근 권한 대조;코드 통합|별도 작업본에서 변경분을 합쳐 시험;배포 후보 준비|코드·자료 버전과 복구 방법 기록',
 '통합 시험|화면 동작, 권한, DB 변경 확인;코드 검토|GitHub 변경 요청과 자동 검사 확인;서버 배포|승인된 버전 반영과 서비스 점검;대표·공동대표 보고|반영 버전, 확인한 화면과 남은 문제 공유'],
 ['design','디자인','요구사항에서 실제 화면까지','화면 디자인','사용자 흐름과 화면 설계','#235cab',
 '대표·기획|이번에 바꿀 기능과 화면의 목적;현장 사용자|현재 불편과 필요한 행동;건물 데이터|표시할 정보와 미확인 항목;화면 캡처|기존 화면, 모바일과 PC 크기',
 '화면 순서|검색 → 건물 선택 → 상세 → 지도 복귀;시안 작성|모바일과 PC에서 같은 정보 순서 유지;동작 명세|버튼, 빈 화면, 오류와 복귀 방식;개발 전달|확정 시안과 필요한 데이터 정리',
 '기능 구현|확정한 화면과 실제 API 연결;화면 대조|모바일과 PC에서 입력·복귀 점검;회귀 시험|다른 건물로 이동해 이전 자료 제거 확인;대표 확인|변경 전후 화면과 남은 차이 공유'],
 ['data','데이터','원천 자료가 건물 기록으로 연결되는 과정','데이터 관리','건물 식별자와 자료 출처 대조','#027888',
 '공식 건물 자료|자료판과 형상 ID·필지·대장 식별자;현장 조사|조사일과 부위별 사진·점검 증빙;연구 데이터|시편, 계측 시각, 단위와 오차;건물판|동·층·호실과 시설 대응표',
 '출처 기록|기준일, 원본 위치, 갱신 주기;품질 확인|결측과 0, 가상과 실측을 구분;대상 연결|중복과 다중 후보는 보류;반입 준비|승인된 건물과 필드만 선별',
 '용어 검토|표준 필드명과 단위 확정;DB 반입 시험|중복 저장과 철회 처리 확인;API 검증|조직과 허용 건물 범위를 대조;결과 전달|반입 버전과 제외 사유 공유'],
 ['ontology','온톨로지','건물·측정·판정·수리 이력을 연결하는 기준','온톨로지 설계','디지털 트윈과 데이터 사전','#6941aa',
 '연구 책임자|건물 ID 기준과 판정 조건;건물 데이터|공식 식별자와 동·층·호실;현장 조사|벽과 지점, 측정값과 사진;유지관리|수리 범위와 재확인 이력',
 '대상 정의|건물 → 층 → 벽 → 측정 지점;기록 연결|지점 → 측정 → 판정 → 수리;용어 통일|항목명·단위·필수 여부 명시;예외 처리|불명확한 대상과 근거는 검토 대기',
 '데이터 사전|항목과 용어 정의 검토;스키마 검토|관계와 변경 영향 대조;조회 검증|건물에서 원본 근거까지 추적;공유|확정 관계도와 변경 이력 전달']
];
function template(i) {
 const [key,folder,title,owner,sub,color,...parts]=topics[i], data={title,owner,sub,status:'진행 상황을 입력하세요',detail:'담당자가 확인한 내용과 다음 할 일을 기록합니다.'};
 parts.forEach((part,j)=>data[phases[j]]=part.split(';').map(row=>row.split('|')));
 return data;
}
function valid(d) {
 const str=(v,n)=>typeof v==='string'&&v.length<=n;
 return d && ['title','owner','sub','status','detail'].every(k=>str(d[k],240))&&phases.every(k=>Array.isArray(d[k])&&d[k].length>0&&d[k].length<=16&&d[k].every(row=>Array.isArray(row)&&row.length===2&&str(row[0],60)&&str(row[1],180)));
}
let fit=true;
const root=document.createElement('div');
root.id='bringMap';
root.hidden=true;
document.body.append(root);
const ui=root.attachShadow({mode:'open'});
ui.innerHTML='<style>'+":host{position:fixed;inset:0;z-index:99000;background:#eff4f9;color:#14324e;font:15px/1.55 \"Pretendard\",\"Malgun Gothic\",system-ui,sans-serif;text-align:left;letter-spacing:-.02em;word-break:keep-all;overflow-wrap:anywhere}:host([hidden]){display:none}*{box-sizing:border-box}.shell{height:100%;overflow:auto;overscroll-behavior:contain;container-type:inline-size}nav,.choices,.ops,.title{display:flex;align-items:center;gap:7px;flex-wrap:wrap}nav{padding:12px max(16px,calc((100% - 1280px)/2));background:#112f4a;color:#edf5ff}nav strong{margin-right:18px;font-size:18px;letter-spacing:.06em}button,input,textarea{font:inherit;color:inherit;border:0;border-radius:8px}button{cursor:pointer;background:transparent;padding:8px 12px;font-weight:600}button:hover,.soft,.active{background:#e4effc;color:#164e91}button:focus-visible,a:focus-visible,input:focus-visible,textarea:focus-visible{outline:3px solid #3f8ddb;outline-offset:1px}.ops,.legacy{margin-left:auto}.primary{color:white;background:#13589e}.primary:hover{color:white;background:#0f477c}main{margin:20px auto 48px;max-width:1320px;background:white;padding:clamp(16px,3vw,38px);border-radius:16px}.choices{border-bottom:1px solid #e6edf6;padding-bottom:14px;position:sticky;top:0;background:white;z-index:5}.message{color:#953d12}.message:not(:empty){padding:14px 0}.title{justify-content:space-between;margin:24px 0 18px}h1,h2,h3,p{margin:0}h1{font-size:clamp(21px,2vw,30px);font-weight:650}p{margin:8px 0 18px;color:#536d83}small{color:#536d83}.columns{display:grid;grid-template-columns:29% 28% 26%;justify-content:space-between;position:relative}.columns>section{display:flex;flex-direction:column;min-width:0}.columns h3{margin:10px 0 18px;font-size:16px;font-weight:600}.stack{display:flex;flex-direction:column;gap:12px;flex:1;justify-content:space-between}.cell{padding:12px 16px;border-radius:15px;border:1px solid #abc7ec;line-height:1.5;white-space:pre-wrap}.c0 b,.c0 h3{color:#245faa}.desc{font-size:14px;margin-top:6px}.c0 .cell:last-child{background:#f5efff;border-color:#744fcb}.c0 .cell:last-child b{color:#623bb2}.c1 .stack{background:#0c3545;color:white;border-radius:30px;padding:clamp(18px,2.1vw,32px);margin:auto 0;flex:none}.c1 .cell{padding:8px 0;border:none}.c1 b,.lead{color:#83e2d2}.lead{font-weight:600;margin:0 0 12px}.c1 h3,.c2 b{color:#087665}.c2 .stack{gap:34px}.c2 .cell{padding:20px;border-radius:22px;border-color:#a8c7cf;flex:1;display:flex;flex-direction:column;justify-content:center}.c2 .cell:last-child{background:#e2f7f2;border-color:#097865}.chart svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}.status{margin-top:30px;border:1px solid #d7e4f5;background:#ebf1fa;padding:17px 20px;border-radius:16px}.status div{margin-top:8px;font-size:14px;color:#465f75}.meta,.folders{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin:18px 0}.meta label:first-child{grid-column:1/-1}input,textarea{display:block;width:100%;margin-top:6px;padding:10px;border:1px solid #c9d6e3;background:white}textarea{min-height:86px;resize:vertical}.editbox,.panel,.folder{padding:18px;border:1px solid #d6e2ee;border-radius:13px;background:#f8fafd}.editbox{margin-bottom:12px}.editbox button{font-size:13px}.folder{text-align:left;display:grid;gap:8px}.folder b{font-size:20px;color:var(--tone)}.folder i{background:var(--tone);height:23px;width:36px;border-radius:4px;position:relative;margin:6px 0}.folder i:before{content:\"\";position:absolute;top:-5px;width:17px;height:7px;background:inherit;border-radius:4px}.panel h2{font-size:18px;margin-top:20px}.drive{color:#15549a}@container(max-width:820px){.columns{grid-template-columns:100%;gap:36px}.stack{gap:10px}.folders,.meta{grid-template-columns:1fr}main{margin:0 auto 24px;border-radius:0}.choices{position:static}nav strong{width:100%}nav button,.choices button{padding:7px;font-size:14px}.legacy,.ops{margin-left:0}.c1 .stack{margin:0}.c1 .cell{padding:4px}.columns h3{margin:8px 0 12px}}@container(min-width:821px){.fit{padding:16px 24px;margin:10px auto}.fit .title{margin:10px 0}.fit h1{font-size:22px}.fit .columns h3{font-size:14px;margin:4px 0 10px}.fit .cell{font-size:14px;padding:6px 13px;border-radius:12px}.fit .c1 .cell{padding:5px 0}.fit .stack{gap:8px}.fit .c1 .stack{padding:22px}.fit .c2 .stack{gap:24px}.fit .desc{margin-top:3px;font-size:13px}.fit .status{margin-top:15px;padding:10px 16px;font-size:14px}.fit .status div{margin-top:2px;font-size:13px}.fit .choices{padding-bottom:6px}.fit .c1 h2{font-size:21px}.fit .lead{font-size:14px;margin:0 0 6px}}"+'</style><div class="shell"><nav></nav><main></main></div>';
const main=ui.querySelector('main'), nav=ui.querySelector('nav'), shell=ui.querySelector('.shell');
const launch=document.createElement('button');
launch.className='btn';launch.textContent='팀 홈 · 업무 지도';launch.hidden=true;
document.querySelector('header h1').after(launch);
function el(parent,tag,cls,text) {
 const node=document.createElement(tag);
 if(cls)node.className=cls;
 if(text!=null)node.textContent=text;
 parent.append(node);return node;
}
function btn(parent,text,fn,cls='') {
 const b=el(parent,'button',cls,text); b.type='button'; b.onclick=fn;return b;
}
let user=null, stop=null, selected=0, draft=null, pending=false, loaded=false, data=null, page='map',listenerId=0;
function leave(){
 if(pending)return false;
 if(draft&&!confirm('저장하지 않은 수정을 닫을까요?'))return false;
 draft=null;return true;
}
function close(){if(!leave())return;root.hidden=true;launch.focus()}
function go(i){if(!leave())return;shell.scrollTop=0;selected=i;page='map';draw()}
function view(v){if(!leave())return;shell.scrollTop=0;page=v;draw()}
function show(){if(!user||!loaded)return;root.hidden=false;draw()}
launch.onclick=show;
ui.addEventListener('keydown',ev=>{ev.stopPropagation();if(ev.key==='Escape')close()});
function banner(text){const b=main.querySelector('.message');if(b)b.textContent=text}
function reset(){
 listenerId++; stop?.();stop=null;user=null;data=null;loaded=false;draft=null;pending=false;
 observer?.disconnect();root.hidden=true;launch.hidden=true;main.replaceChildren();nav.replaceChildren()
}
function connect(account,store){
 reset();if(!account||!store)return;
 const id=listenerId;user=account.uid;
 const ref=store.ref('workflow/_teamMapsV1');
 const receive=snap=>{
  if(id!==listenerId)return;
  const first=!loaded;data=snap.val()||{};loaded=true;launch.hidden=false;
  if(first){page='map';selected=0;show()}
  else if(draft){if(!pending)banner('공유 내용이 바뀌었습니다. 저장 전 최신 버전을 확인하세요.')}
  else if(!root.hidden)draw();
 };
 stop=()=>ref.off('value',receive);
 ref.on('value',receive,()=>{if(id===listenerId)reset()});
}
window.fmTeamAccount=connect;
function get(i){return data?.[topics[i][0]]||null}
function current(i){const v=get(i);return valid(v?.map)?v.map:template(i)}
async function save(){
 if(!draft||pending||!loaded||!user)return;
 const edit=draft, id=listenerId, key=topics[selected][0];
 if(!valid(edit.map)||!edit.map.title.trim()||!edit.map.owner.trim()||phases.some(k=>edit.map[k].some(v=>!v[0].trim())))return banner('제목과 담당자, 각 카드의 이름을 입력하세요.');
 if(!online)return banner('연결을 확인한 뒤 저장하세요.');
 pending=true;main.querySelectorAll('input,textarea').forEach(e=>e.disabled=true);banner('저장 중…');
 try{
 const out=await db.ref('workflow/_teamMapsV1/'+key).transaction(old=>{
  if(id!==listenerId||!draft||draft!==edit||(old?.rev??0)!==edit.rev)return;
  return {map:edit.map,rev:edit.rev+1};
 },undefined,false);
 if(id!==listenerId)return;
 if(!out.committed){banner('다른 팀원이 먼저 수정했습니다. 내용을 복사한 뒤 취소하고 다시 열어 주세요.');return}
 data={...data,[key]:out.snapshot.val()};draft=null;draw();banner('공유 저장 완료');
 }catch{if(id===listenerId)banner('저장하지 못했습니다. 팀 편집 권한과 연결 상태를 확인하세요.')}
 finally{if(id===listenerId){pending=false;main.querySelectorAll('input,textarea').forEach(e=>e.disabled=false)}}
}
function editMap(){
 if(!loaded||draft)return;
 const entry=get(selected);if(entry&&(!valid(entry.map)||!Number.isSafeInteger(entry.rev)))return banner('공유본 형식을 확인하세요.');
 draft={map:structuredClone(current(selected)),rev:entry?.rev??0};draw()
}
function field(p,obj,k,max,label,multi=false){
 const input=el(p,multi?'textarea':'input');input.value=obj[k];input.maxLength=max;input.setAttribute('aria-label',label);input.placeholder=label;input.oninput=()=>obj[k]=input.value;return input
}
function editor(){
 const m=draft.map;
 const metadata=el(main,'div','meta');
 for(const [k,label] of [['title','지도 제목'],['owner','중앙 담당'],['sub','담당 업무'],['status','현재 위치'],['detail','확인한 내용과 다음 조치']]){
 const l=el(metadata,'label','',label);field(l,m,k,240,label)
 }
 const cols=el(main,'div','columns');
 phases.forEach((k,j)=>{
 const col=el(cols,'div');el(col,'h3','',labels[j]);
 m[k].forEach((row,n)=>{
 const box=el(col,'div','editbox');
 field(box,row,0,60,'카드 제목');field(box,row,1,180,'설명',true);
 const move=delta=>{if(pending)return;const list=m[k];[list[n],list[n+delta]]=[list[n+delta],list[n]];draw()};
 if(n)btn(box,'위로',()=>move(-1));
 if(n<m[k].length-1)btn(box,'아래로',()=>move(1));
 if(m[k].length>1)btn(box,'삭제',()=>{if(!pending){m[k].splice(n,1);draw()}});
 });
 if(m[k].length<16)btn(col,'＋ 카드 추가',()=>{if(!pending){m[k].push(['','']);draw();colFocus(j)}},'soft');
 });
}
function colFocus(j){main.querySelector('.columns').children[j].querySelectorAll('input')[draft.map[phases[j]].length-1].focus()}
const labels=['어디서 무엇을 받나','이 방에서 하는 일','검증부터 보고까지'];
function drawMap(m){
 main.classList.toggle('fit',fit);
 const title=el(main,'div','title');el(title,'h1','', '브링  |  '+m.title);
 el(title,'small','',get(selected)?'공유본 · v'+get(selected).rev:'기본 양식');
 const grid=el(main,'div','columns chart');
 phases.forEach((k,j)=>{
 const col=el(grid,'section','col c'+j);el(col,'h3','', '0'+(j+1)+'　'+labels[j]);
 const stack=el(col,'div','stack');
 if(j===1){el(stack,'h2','',m.owner);el(stack,'p','lead',m.sub)}
 m[k].forEach(([name,desc],n)=>{
 const card=el(stack,'div','cell');
 el(card,'b','',(j===1?String(n+1).padStart(2,'0')+'　':j===2?(n+1)+'　':'')+name);
 el(card,'div','desc',desc)
 });
 });
 const foot=el(main,'div','status');el(foot,'b','','현재 위치　 |　'+m.status);el(foot,'div','',m.detail);
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('aria-hidden','true');grid.append(svg);
 const render=()=>{
 if(!grid.isConnected)return;
 svg.replaceChildren();
 const base=grid.getBoundingClientRect(), narrow=getComputedStyle(grid).gridTemplateColumns.split(' ').length===1;
 const pos=e=>{const a=e.getBoundingClientRect();return {x:a.x-base.x,y:a.y-base.y,w:a.width,h:a.height}};
 function line(points,color){
  const path=document.createElementNS(svg.namespaceURI,'path');
  const [x,y]=points.at(-1),[u,v]=points.at(-2),z=Math.atan2(y-v,x-u);
  const wing=a=>[x-8*Math.cos(z+a),y-8*Math.sin(z+a)];
  path.setAttribute('d','M'+points.join(' L')+' M'+wing(.49)+' L'+[x,y]+' L'+wing(-.49));
  path.setAttribute('stroke',color);path.setAttribute('stroke-width','1.7');path.setAttribute('fill','none');svg.append(path)
 }
 const center=pos(grid.querySelector('.c1 .stack')),left=[...grid.querySelectorAll('.c0 .cell')],right=[...grid.querySelectorAll('.c2 .cell')];
 const teal='#087665';
 if(!narrow)left.forEach((e,n)=>{
  const a=pos(e),x=a.x+a.w,y=a.y+a.h/2,ty=center.y+(n+1)*center.h/(left.length+1),gap=center.x-x;
  line([[x,y],[x+gap*.22,y],[x+gap*.79,ty],[center.x-4,ty]],n===left.length-1?'#7549bc':'#82a6d4')
 });
 if(!narrow){
 const a=pos(right[0]),x=center.x+center.w,y=center.y+center.h/2,mid=(a.x+x)/2;
 line([[x,y],[mid,y],[mid,a.y+a.h/2],[a.x-4,a.y+a.h/2]],teal)
 }else{
 for(const j of [0,1]){const a=pos(grid.children[j]),b=pos(grid.children[j+1]);line([[a.w/2,a.y+a.h+2],[a.w/2,b.y-4]],teal)}
 }
 right.slice(1).forEach((e,n)=>{const a=pos(right[n]),b=pos(e);line([[a.x+a.w/2,a.y+a.h+1],[b.x+b.w/2,b.y-4]],teal)})
 };
 observer?.disconnect();observer=new ResizeObserver(render);observer.observe(grid);grid.querySelectorAll('.stack,.cell').forEach(e=>observer.observe(e));render()
}
let observer;

function download(){
 if(!loaded||draft)return;
 const snapshot={format:'bring-fm-1',savedAt:new Date().toISOString(),maps:Object.fromEntries(topics.map(([k],i)=>[k,current(i)]))};
 const url=URL.createObjectURL(new Blob([JSON.stringify(snapshot,null,2)],{type:'application/json'}));
 const a=el(main,'a');a.href=url;a.download='bring-fm.json';a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)
}
function draw(){
 observer?.disconnect();main.classList.remove('fit');main.replaceChildren();nav.replaceChildren();
 el(nav,'strong','','BRING  /  FM');
 for(const [v,n] of [['home','팀 홈'],['map','업무 지도'],['boards','공용 보드'],['mcp','MCP 조회']])btn(nav,n,()=>view(v),v===page?'active':'');
 btn(nav,'기존 흐름 빌더 ↗',close,'legacy');
 if(page==='map'){
 const choices=el(main,'div','choices');
 topics.forEach((t,i)=>btn(choices,t[1],()=>go(i),i===selected?'active':''));
 const ops=el(choices,'div','ops');
 if(draft){
 btn(ops,'취소',()=>{if(leave())draw()});
 btn(ops,'팀에 저장',save,'primary')
 }else {btn(ops,fit?'크게 보기':'한눈에 보기',()=>{fit=!fit;draw()},'soft');btn(ops,'지도 편집',editMap,'primary');}
 const msg=el(main,'div','message');msg.setAttribute('role','status');
 if(draft)editor();else drawMap(current(selected));
 }else if(page==='mcp'){
 el(main,'h1','','오르카에서 팀 자료 조회');
 el(main,'p','','읽기 전용 MCP · PC마다 한 번 연결합니다. 브라우저에서 자동으로 연결되지는 않습니다.');
 const panel=el(main,'article','panel');
 el(panel,'h2','','01　공용 보드 연결');
 el(panel,'p','','BRING_공용보드에서 MCP 설치 안내를 열어 해당 PC의 동기화 폴더를 연결하세요. 연결한 계정이 읽을 수 있는 화이트보드만 검색합니다.');
 el(panel,'h2','','02　현재 지도 내보내기');
 el(panel,'p','','내보낸 bring-fm.json을 공용보드의 01_조직·시스템에 저장하면 MCP가 그 시점의 네 지도를 조회합니다. 팀 공개가 가능한 내용인지 확인하세요.');
 btn(panel,'네 지도 내보내기',download,'primary');
 el(panel,'h2','','03　오르카 질문 예시');
 el(panel,'p','','“브링 FM에서 온톨로지 담당자와 다음 검토 단계를 찾아줘.”');
 }else{
 const home=page==='home';el(main,'h1','',home?'어떤 업무를 찾으세요?':'공용 보드');
 el(main,'p','',home?'분야별 업무 지도에서 담당자와 전달 자료를 확인하세요.':'기존 흐름 빌더의 공유 창을 엽니다. 화이트보드는 Google Drive에서 확인하세요.');
 const search=el(main,'input','search');search.placeholder='업무, 담당자, 자료 검색';search.setAttribute('aria-label','업무 검색');
 const grid=el(main,'div','folders');
 function list(){
 grid.replaceChildren();const q=search.value.trim().toLowerCase();
 if(home)topics.forEach((t,i)=>{
 const m=current(i);if(!(t[1]+JSON.stringify(m)).toLowerCase().includes(q))return;
 const b=btn(grid,'',()=>go(i),'folder');b.style.setProperty('--tone',t[5]);el(b,'i');el(b,'b','',t[1]+' ↗');el(b,'span','',m.title);el(b,'small','',m.owner+' · '+m.input.length+'개 입력')
 });
 else for(const id of orderedBoardIds()){
 if(!Object.hasOwn(boards,id)||!/^[-_a-zA-Z0-9]+$/.test(id)||typeof boards[id]!=='string'||!boards[id].toLowerCase().includes(q))continue;
 btn(grid,boards[id]+' ↗',()=>{close();if(root.hidden&&id!==curBoard)openBoard(id)},'folder')
 }
 if(!grid.children.length)el(grid,'p','','표시할 업무가 없습니다.')
 }
 search.oninput=list;list();
 if(!home){const a=el(main,'a','drive','Drive에서 BRING_공용보드 찾기 ↗');a.href='https://drive.google.com/drive/search?q='+encodeURIComponent('BRING_공용보드');a.target='_blank';a.rel='noopener noreferrer'}
 }
}
})();
