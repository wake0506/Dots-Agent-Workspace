import test from 'node:test';
import assert from 'node:assert/strict';
import {parseConnection,connectionSummary,usageStatus} from '../frontend/v2-connection.js';
import {parseAIChat,validAIText} from '../frontend/v2-ai-chat.js';
const timestamp='2027-01-01T00:00:00Z';
const connection=(a,d)=>({account:{state:a,canConnect:true,checkedAt:timestamp,planUsageEnabled:a==='authorized',executionVerified:false},dot:{state:d,canPair:true,canWake:false,lastVerifiedAt:d==='paired'?timestamp:null}});
test('account authorization and local record bridge are independently represented',()=>{
 for(const [a,d] of [['authorized','unpaired'],['not_configured','paired'],['authorized','paired'],['connecting','challenge_pending']]){
  const v=parseConnection(connection(a,d));
  assert.equal(connectionSummary(v).tone,a==='authorized'&&d==='paired'?'verified':a==='connecting'||d==='challenge_pending'?'pending':'local');
  assert.match(connectionSummary(v).label,/未登录|套餐已启用|登录完成/);
  assert.match(connectionSummary(v).label,/Dot 未配对|本机桥接已验证|等待 Dot 配对/);
  assert.equal(v.account.executionVerified,false);
 }
});
test('unrecognized or malformed connection responses fail closed',()=>{
 for(const invalid of [null,{},connection('fake_completed','paired'),connection('authorized','native_wake_ready')])assert.throws(()=>parseConnection(invalid));
 assert.equal(connectionSummary(null).tone,'unknown');
 const v=parseConnection({account:{state:'authorized',planUsageEnabled:'true',executionVerified:'true'},dot:{state:'unpaired'}});
 assert.equal(v.account.planUsageEnabled,false);
 assert.equal(v.account.executionVerified,false);
 assert.throws(()=>parseConnection({account:{state:'authorized',planUsageEnabled:true,planUsageIntroNeeded:true},dot:{state:'unpaired'}}));
});
test('ordinary messages require an actual profile, valid UTF-8 bound and valid receipts',()=>{
 const requestId='6a2782ec-5b37-4a4f-b7f0-123456789abc';
 const message={requestId,userText:'explicitly submitted test message',createdAt:timestamp,status:'pending'};
 const view={allowed:true,profileId:'opaque-fixture-profile',messages:[message],requestId};
 assert.equal(parseAIChat(view).messages[0].assistantText,null);
 assert.throws(()=>parseAIChat({...view,messages:[{...message,status:'completed'}]}));
 assert.throws(()=>parseAIChat({...view,messages:[message,message]}));
 assert.throws(()=>parseAIChat({allowed:false,profileId:'opaque-fixture-profile',messages:[message]}));
 assert.deepEqual(parseAIChat({allowed:false,profileId:null,messages:[]}),{allowed:false,profileId:null,messages:[]});
 const actual=parseAIChat({...view,messages:[{...message,status:'completed',assistantText:'synthetic receipt'}]});
 assert.equal(actual.messages[0].assistantText,'synthetic receipt');
 assert.equal(validAIText(' '),false);
 assert.equal(validAIText('a'.repeat(8000)),true);
 assert.equal(validAIText('a'.repeat(8001)),false);
 assert.equal(validAIText('汉'.repeat(5333)),true);
 assert.equal(validAIText('汉'.repeat(5334)),false);
});

test('plan status is scope-derived and introductory confirmation binds the verified profile',()=>{
 const a=connection('authorized','unpaired');a.account.profileId='opaque-fixture';a.account.planUsageIntroNeeded=true;
 const v=parseConnection(a);assert.equal(v.account.planUsageIntroNeeded,true);assert.equal(usageStatus(v.account),'已启用');
 assert.equal(v.account.profileId,'opaque-fixture');
 const disabled=parseConnection({...a,account:{...a.account,state:'plan_disabled',planUsageEnabled:false,planUsageIntroNeeded:false}});
 assert.equal(usageStatus(disabled.account),'未启用');assert.equal(disabled.account.planUsageEnabled,false);
 assert.equal(connectionSummary({...disabled,dot:{state:'paired'}}).tone,'local');
 assert.equal(usageStatus(null),'待核验');
});
