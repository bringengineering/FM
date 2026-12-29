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


function merge(old){
 const nodes=[],links=[];
 function add(id,parent,name,role='',detail='',type=''){nodes.push({id,parent,name,role,detail,type})}
 add('bring',null,'브링 업무 온톨로지','분야를 선택해 담당과 업무 관계를 확인하세요.');
 topics.forEach(([id,name],i)=>{
  const m=old?.[id]?.map||template(i);
  if(!valid(m))throw Error('map');
  add(id,'bring',name,m.title,m.status+'\n'+m.detail,m.owner);
  phases.forEach((key,j)=>{
   const branch=id+'-'+key;
   add(branch,id,['받는 자료',m.owner,'검증과 보고'][j],[m.input.length+'개 출처',m.sub,m.output.length+'개 단계'][j]);
   m[key].forEach(([a,b],n)=>{
    const sub=branch+'-'+n;
    add(sub,branch,a,b);
    if(!j)links.push({from:sub,to:id+'-work',type:'전달'});
    else if(n||j===2)links.push({from:n?branch+'-'+(n-1):id+'-work',to:sub,type:'다음'})
   })
  });
 });
 return {format:'bring-org-1',nodes,links,previousLayouts:Object.fromEntries(topics.map(([k])=>[k,old?.[k]?.map?.layout||{}]))}
}
const host=document.createElement('div');
host.id='bringMap';host.hidden=true;
host.style.cssText='position:fixed;inset:0;background:white;color:#173b58;z-index:99999';
document.body.append(host);
const message=t=>{host.textContent=t;host.style.padding='32px'};
let disconnect;
window.fmTeamAccount=(user,db)=>{
 disconnect?.();host.replaceChildren();host.hidden=!user;
 if(!user)return;
 message('온톨로지를 여는 중…');
 let active=true,editor,frame,current,saving=false;
 const ref=db.ref('workflow/_teamMapsV1');
 const stop=()=>{active=false;ref.off('value',receive);editor=null};
 disconnect=stop;
 const fail=()=>{if(active){stop();message('온톨로지를 열 수 없습니다. 팀 권한과 저장 형식을 확인한 뒤 새로고침하세요.')}};
 async function save(graph,rev){
  if(!active||saving||!online)throw Error('연결을 확인하세요.');
  const json=JSON.stringify(graph);
  if(new Blob([json]).size>7500000)throw Error('저장 크기를 초과했습니다.');
  saving=true;
  try{
   const out=await ref.child('ontologyStudio').transaction(v=>{
    if(!active||(v?.rev??0)!==rev)return;
    return {json,rev:rev+1}
   },undefined,false);
   if(!out.committed)throw Error('다른 팀원이 먼저 저장했습니다. JSON으로 보관 후 새로고침하세요.');
   return rev+1
  }finally{saving=false}
 }
 function update(){
  if(!editor||!active)return;
  const v=current?.ontologyStudio;
  try{editor.load(v?JSON.parse(v.json):merge(current),v?.rev??0)}catch{fail()}
 }
 function receive(s){
  if(!active)return;
  current=s.val();
  if(frame){if(!saving)update();return}
  frame=document.createElement('iframe');frame.title='브링 업무 온톨로지';
  frame.style.cssText='border:0;width:100%;height:100%;display:block';
  frame.onload=()=>{
   if(!active)return;
   editor=frame.contentWindow.fmStudio;
   if(!editor)return fail();
   editor.save=save;
   editor.logout=()=>document.getElementById('logoutBtn')?.click();
   update()
  };
  frame.src='./flow-studio/?v=5.47';host.style.padding='0';host.replaceChildren(frame)
 }
 ref.on('value',receive,fail)
};
})();