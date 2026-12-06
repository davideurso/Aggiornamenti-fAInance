const fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),test=require('node:test'),ts=require('typescript');
const read=f=>fs.readFileSync(path.resolve(__dirname,'../src',f),'utf8');
const source=ts.createSourceFile('app.tsx',read('app.tsx'),99,true,4);
const panel=ts.createSourceFile('SharePanel.tsx',read('sections/SharePanel.tsx'),99,true,4);
function funcs(tree,names,context) {
 const collected=[];
 function visit(n){if(ts.isFunctionDeclaration(n)&&names.includes(n.name?.text))collected.push(n.getText(tree));else ts.forEachChild(n,visit)}
 visit(tree);assert.equal(collected.length,names.length);
 const js=ts.transpileModule(collected.join('\n'),{compilerOptions:{target:ts.ScriptTarget.ES2022}}).outputText;
 return new Function('ctx','with(ctx){'+js+';return {'+names.join(',')+'}}')(context)
}
const langs='it en es fr de pt pl nl ro el'.split(' ');
for(const lang of langs)test('reopen, stale cache, later server change and account switch: '+lang,()=>{
 const kv=new Map(),ctx={userId:'a',LANGUAGES:langs.map(code=>({code})),localStorage:{getItem:k=>kv.get(k),setItem:(k,v)=>kv.set(k,v)},setLangRaw:v=>ctx.active=v,markPendingAccountSync:explicit=>{assert(explicit);ctx.pending=true},postHydrationSyncRequestedRef:{current:false},lang:'en'};
 const open=()=>funcs(source,['userKey','accountLanguage','setLang','languagePayload','restoreLanguage'],ctx);
 open().setLang(lang);assert(ctx.pending);const saved=open().languagePayload();assert.equal(saved.lang,lang);
 const alt=lang==='it'?'en':'it';ctx.active=alt;
 open().restoreLanguage({lang:alt},true);assert.equal(ctx.active,lang);assert(ctx.postHydrationSyncRequestedRef.current);
 const later={lang:alt,langUpdatedAt:saved.langUpdatedAt+1};
 open().restoreLanguage(later,false);assert.equal(ctx.active,lang);open().restoreLanguage(later,true);assert.equal(ctx.active,alt);
 ctx.userId='b';assert.equal(open().accountLanguage(),null);open().restoreLanguage({lang},true);assert.equal(ctx.active,lang);
});
const native=ts.transpileModule(read('firebase/shareActivityCommit.ts'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText;
for(const mode of ['ok','timeoutRead','timeoutCommit','lostAck','conflict','forbidden','offline','webLostAck','webOffline','accountChanged','duplicateId']){
 test('Share single action '+mode,async()=>{
 let writes=0,reads=0,attempts=0,confirmed=0,visible,web={activities:[]};
 const doc={name:'shareProjects/qa',fields:{activities:{arrayValue:{values:[]}}},updateTime:'v1'};
 const transport={get:async()=>{reads++;if(mode==='timeoutRead'&&reads===1||mode==='offline')throw Error('network');return {status:200,data:structuredClone(doc)}},
 post:async({data})=>{attempts++;if(mode==='accountChanged'){ctx.fbAuth.currentUser=null;throw Error('timeout')}
 if(mode==='forbidden')return {status:403};if(mode==='timeoutCommit'&&attempts===1)throw Error('timeout');
 if(mode==='conflict'&&attempts===1)return {status:409,data:{error:{status:'FAILED_PRECONDITION'}}};
 assert.equal(data.writes.length,2);assert.equal(data.writes[0].currentDocument.updateTime,doc.updateTime);
 writes++;doc.fields=data.writes[0].update.fields;doc.updateTime='v2';if(mode==='lostAck')throw Error('timeout');
 return {status:200,data:{writeResults:[{updateTime:'v2'}]}}}};
 const helper={};new Function('exports','require',native)(helper,()=>({Capacitor:{getPlatform:()=>mode.startsWith('web')?'web':'android'},CapacitorHttp:transport}));
 const ctx={...helper,userId:'qa',fbAuth:{currentUser:{uid:'qa',getIdToken:async()=>'fixture'}},fbDb:{app:{options:{projectId:'fainance-test-20260823195207'}}},doc:()=>null,shareProjectsRef:{current:[]},syncRecordTime:()=>0,shareProjectStamp:()=>1,
 shareCashMovementKey:()=> 'test',shareCashMethodReceipts:{current:{uid:'qa',methods:new Map()}},shareCashAssignments:{},setShareCashSnapshot:()=>{},applyCommittedShareProject:(u,p,v)=>{confirmed++;visible=v},window:{dispatchEvent(){}},CustomEvent:class{},sanitizeShareCloudValue:v=>v,
 runTransaction:async(_,cb)=>{reads++;if(mode==='webOffline'&&reads===1)throw Object.assign(Error(),{code:'unavailable'});const committed=await cb({get:async()=>({exists:()=>true,data:()=>web,id:'qa'}),set:()=>{},update:(_,patch)=>{writes++;web=patch}});if(mode==='webLostAck'&&reads===1)throw Object.assign(Error(),{code:'deadline-exceeded'});return committed}
 };
 const {updatePersistedShareActivity}=funcs(source,['updatePersistedShareActivity'],ctx);
 const a={id:42,createdAt:'2026-12-06T12:00:00.000Z',desc:'fixture',amount:30,paidBy:'qa',kind:'expense'};
 const save=()=>updatePersistedShareActivity('qa','42',p=>({...p,activities:[a,...p.activities]}),{methodId:'demo',direction:'expense'},true);
 if(['accountChanged','offline','forbidden'].includes(mode)){await assert.rejects(save);assert.equal(writes,0);assert.equal(confirmed,0);if(mode==='forbidden')assert.equal(attempts,1);return}
 await save();assert.equal(writes,1);assert.equal(confirmed,1);assert.equal(visible.activities.length,1);
 if(mode==='duplicateId'){a.desc='another';await assert.rejects(save,/EXISTS/);assert.equal(writes,1)}
 });
}
test('two taps while saving create only one expense and count once',async()=>{
 let writes=0,usage=0,reset=0;let release;
 const ctx={selected:{id:'p',activities:[]},shareExpenseFormValid:true,expenseSaving:false,cashMethodValid:()=>true,expenseCashDirection:'expense',shareCashMethod:'method',shareEditingActivityId:null,selectedShareArchived:false,canAddPlanItem:()=>true,currentShareValidation:{},computeShares:()=>({qa:20}),shareAccountingAmount:()=>20,shareFx:{},_c:{currency:'EUR'},shareDesc:'demo',shareCategoryId:'demo',sharePaidBy:'qa',shareDate:'2026-12-06',splitMode:'equal',sharePendingReceipt:null,currentShareMemberId:'qa',expenseAttempt:{current:null},shareMutationInFlight:{current:false},featureLimits:()=>({total:Infinity}),setExpenseSaving:()=>{},cashMethodWrite:()=>null,updateShareProject:()=>{writes++;return new Promise(res=>release=res)},consumePlanFeature:()=>usage++,resetShareExpenseForm:()=>reset++,setShareProjectTab:()=>{},setShareExpenseFormOpen:()=>{},setShareCashMethodDraft:()=>{},setShareEditingActivityId:()=>{},setToast:()=>{},L:v=>v,successToastForFeature:()=>'',planCount:()=>0,featureUsageKey:()=>''};
 const {addSharedActivity}=funcs(panel,['persistShareActivityEdit','addSharedActivity'],ctx);addSharedActivity();addSharedActivity();assert.equal(writes,1);assert.equal(usage,0);release();await new Promise(setImmediate);assert.equal(reset,1);assert.equal(usage,1)
});

