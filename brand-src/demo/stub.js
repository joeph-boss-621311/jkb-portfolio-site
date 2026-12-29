(function(){
var APP=document.currentScript.dataset.app;
var H=36e5,D=24*H,now=Date.now();
function ago(ms){return new Date(now-ms).toISOString();}
var T={},R={},SESSION={user:{id:'demo-auth',email:'demo@example.com'},access_token:'demo'};
if(APP==='floatbook'){
 T.profile=[{user_id:'demo-auth',shop_name:'Demo POS Shop',owner_phone:'0800 000 0000',starting_cash:184500}];
 T.machines=[{id:'m1',user_id:'demo-auth',provider:'moniepoint',display_name:'Demo terminal 1',balance:246300,low_balance_threshold:20000},{id:'m2',user_id:'demo-auth',provider:'opay',display_name:'Demo terminal 2',balance:131750,low_balance_threshold:20000},{id:'m3',user_id:'demo-auth',provider:'palmpay',display_name:'Demo terminal 3',balance:64200,low_balance_threshold:15000}];
 var tx=[];for(var i=0;i<60;i++){var amt=[5000,10000,20000,2000,15000,50000,7000][i%7];tx.push({id:'t'+i,user_id:'demo-auth',type:i%3===1?'deposit':'withdrawal',amount:amt,charge:amt>=50000?600:amt>=15000?300:amt>=7000?200:100,machine_id:'m'+(1+i%3),customer_name:'Sample customer '+(1+i%9),occurred_at:ago(i<9?i*22*60000:(i-7)*11*H)});}
 T.transactions=tx;T.expenses=[{id:'e1',user_id:'demo-auth',amount:1500,category:'Data',source:'cash',occurred_at:ago(2*D)}];T.adjustments=[];T.loans=[];
}
if(APP==='safegate-seller'||APP==='safegate-buyer'){
 var role=APP==='safegate-buyer'?'buyer':'seller';
 var me={id:'demo-user',auth_id:'demo-auth',role:role,name:role==='seller'?'Demo Seller':'Demo Buyer',email:'demo@example.com',phone:'08000000000',nin_status:'verified',verification_status:'verified',phone_verified:true,is_banned:false};
 T.users=[me];T.bank_accounts=[{id:'b1',user_id:'demo-user'}];
 var names=['Sample sneakers','Demo wristwatch','Sample handbag','Demo headphones','Sample dress'],st=['shipped','paid','completed','completed','pending'],amts=[47500,32000,28500,18000,22000];
 T.transactions=names.map(function(n,i){var a=amts[i],f=Math.max(200,a*0.015);return{id:'demo000'+i+'-0000',seller_id:'s1',buyer_id:'demo-user',buyer_email:'demo@example.com',buyer_phone:'08000000000',product_name:n,product_description:'Demo order',amount:a,fee:f,total:a+f,status:st[i],tracking_info:st[i]==='shipped'?'DEMO-TRACK-001':null,created_at:ago((i+1)*D),paid_at:st[i]==='pending'?null:ago(i*D+6*H),shipped_at:ago(i*D+2*H),completed_at:st[i]==='completed'?ago(i*D):null,auto_completed:false,unique_link:'demo'};});
 T.disputes=[];T.ratings=[];
 R.get_sellers_public=[{id:'s1',name:'Demo Store',verification_status:'verified'}];
 R.get_seller_badge_info=[{completed_count:12,badge:'trusted'}];R.get_seller_rating_info=[{average:4.8,count:9,avg_rating:4.8,rating_count:9}];
}
if(APP==='medics'){
 var prof={user_id:'demo-auth',id:'demo-auth',display_name:'Demo Member',gender:'female',country:'NG',city:'Lagos',profession:'Nurse',specialty:'Paediatrics',bio:'Demo profile.',goals:['friendship'],hobbies:['Reading'],languages:['English'],status:'active',work_type:'hospital',years_in_practice:3,education:'BSc'};
 var P=[['Dr. Sample Ade',31,'Doctor','Paediatrics','Lagos','Nigeria',92],['Nurse Demo Kofi',29,'Nurse','Emergency','Accra','Ghana',88],['Demo Amira',33,'Pharmacist','Community','Nairobi','Kenya',84],['Sample Tobi',30,'Doctor','Surgery','Abuja','Nigeria',81]];
 var cards=P.map(function(p,i){return{id:'c'+i,name:p[0],age:p[1],profession:p[2],specialty:p[3],city:p[4],country:p[5],verified:true,goals:['serious','friendship'],match:{pct:p[6],reasons:['Works nights too','Same language']},relation:{}};});
 R.my_profile={exists:true,is_admin:false,profile:prof,photos:[],verification:{status:'approved'},verified:true,user_id:'demo-auth'};
 R.my_status={registration_required:false,registered:true};
 R.my_wallet={balance:48,discover_credits:12,msg_credits:20,pack_sizes:{discovery_pack:10,message_pack:10},prices:{discovery_pack:6,message_pack:6},premium:false};
 R.unread_total=2;R.support_unread=0;R.discover_wide={cards:cards,level:0,source:'fresh',widened:[]};
 R.my_connections={connected:[{id:'q1',member:cards[0]},{id:'q2',member:cards[1]}],incoming:[{id:'q3',member:cards[2]}],sent:[]};
 R.my_chats=[{conversation_id:'v1',id:'v1',member:cards[0],last_body:'Long shift today?',last:'Long shift today?',last_at:ago(H),updated_at:ago(H),unread:2},{conversation_id:'v2',id:'v2',member:cards[1],last_body:'Twelve hours. You?',last:'Twelve hours. You?',last_at:ago(5*H),updated_at:ago(5*H),unread:0}];
}
function Q(rows){var one=false,head=false,cnt=false,f=[],lim=null;
 var q=new Proxy({},{get:function(_,k){
  if(k==='then')return function(ok,no){var d=rows.filter(function(r){return f.every(function(g){return g(r);});});if(lim)d=d.slice(0,lim);return Promise.resolve({data:head?null:(one?(d[0]||null):d),error:null,count:cnt?d.length:null}).then(ok,no);};
  return function(a,b){
   if(k==='eq')f.push(function(r){return !(a in r)||r[a]===b;});
   else if(k==='in')f.push(function(r){return !(a in r)||b.indexOf(r[a])>-1;});
   else if(k==='single'||k==='maybeSingle')one=true;
   else if(k==='limit')lim=a;
   else if(k==='select'&&b){head=!!b.head;cnt=!!b.count;}
   return q;};}});return q;}
var chan={on:function(){return chan;},subscribe:function(){return chan;},unsubscribe:function(){},send:function(){},track:function(){}};
var ok=function(d){return Promise.resolve({data:d,error:null});};
var client={from:function(t){return Q(T[t]||[]);},rpc:function(n){return Q.call(null,[]),ok(n in R?JSON.parse(JSON.stringify(R[n])):[]);},
 auth:{getSession:function(){return ok({session:SESSION});},getUser:function(){return ok({user:SESSION.user});},onAuthStateChange:function(){return{data:{subscription:{unsubscribe:function(){}}}};},signOut:function(){return ok(null);}},
 storage:{from:function(){return{createSignedUrls:function(){return ok([]);},createSignedUrl:function(){return ok({signedUrl:''});},getPublicUrl:function(){return{data:{publicUrl:''}};}};}},
 channel:function(){return chan;},removeChannel:function(){},functions:{invoke:function(){return ok({});}}};
window.supabase={createClient:function(){return client;}};
try{localStorage.setItem('mc_todo_off','1');}catch(e){}
addEventListener('DOMContentLoaded',function(){var b=document.createElement('div');b.textContent='Demo data';b.style.cssText='position:fixed;right:10px;bottom:10px;z-index:99999;font:600 11px system-ui;background:#000c;color:#f5d08a;border:1px solid #f5d08a66;border-radius:99px;padding:5px 10px;pointer-events:none';document.body.appendChild(b);});
})();
