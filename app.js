const $=id=>document.getElementById(id);
const money=n=>Number(n).toLocaleString("vi-VN")+"đ";
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const norm=s=>s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/đ/g,"d");
const local=window.NUT_RUNTIME?.mode==="local";
const categories=["Tất cả","Bún","Combo","Topping","Đồ uống"];
let items=[],category="Tất cả",query="",sort="default",limit=9,cart=[],selected=null,quantity=1,timer;
try{const saved=JSON.parse(localStorage.getItem("nut-cart-v2")||"[]");if(Array.isArray(saved))cart=saved.filter(l=>l&&Number.isInteger(l.id)&&Number.isInteger(l.qty)&&l.qty>0&&l.qty<=99)}catch{}
const item=id=>items.find(x=>x.id===Number(id));
function filtered(){const a=items.filter(x=>(category==="Tất cả"||x.cat===category)&&norm(x.name+" "+x.desc).includes(norm(query)));if(sort==="asc")a.sort((x,y)=>x.price-y.price);if(sort==="desc")a.sort((x,y)=>y.price-x.price);return a}
function render(){
 $("tabs").innerHTML=categories.filter(c=>c==="Tất cả"||items.some(x=>x.cat===c)).map(c=>'<button class="tab '+(c===category?'active':'')+'" data-cat="'+esc(c)+'" aria-pressed="'+(c===category)+'">'+esc(c)+'</button>').join("");
 const list=filtered();$("result").textContent="Hiển thị "+Math.min(limit,list.length)+" / "+list.length+" món";
 $("products").innerHTML=list.slice(0,limit).map(x=>'<article class="card"><button class="photo-button" data-add="'+x.id+'" aria-label="Tùy chọn '+esc(x.name)+'"><div class="card-photo"><img src="'+esc(x.img)+'" alt="'+esc(x.name)+'" loading="lazy"><span class="badge">'+esc(x.cat)+'</span></div></button><div class="card-body"><h3>'+esc(x.name)+'</h3><p>'+esc(x.desc)+'</p><div class="card-foot"><span class="price">'+money(x.price)+'</span><button class="add" data-add="'+x.id+'">+ Chọn món</button></div></div></article>').join("")||'<p class="no-results">Không tìm thấy món phù hợp.</p>';
 $("more").hidden=limit>=list.length;
}
function toppings(){return items.filter(x=>x.cat==="Topping")}
function details(l){
 const x=item(l.id);if(!x)return null;
 const extras=(Array.isArray(l.extras)?l.extras:[]).map(item).filter(t=>t&&t.cat==="Topping");
 const prefs=Array.isArray(l.prefs)?l.prefs.filter(v=>typeof v==="string").slice(0,8):[];
 return {...x,qty:l.qty,extras,prefs,note:String(l.note||"").slice(0,200),unit:x.price+extras.reduce((s,t)=>s+t.price,0)};
}
function lines(){return cart.map(details).filter(Boolean)}
function description(x){return [...x.extras.map(t=>"Thêm "+t.name+" (+"+money(t.price)+")"),...x.prefs,x.note?"Ghi chú: "+x.note:""].filter(Boolean).join(" · ")}
function renderCart(){
 const list=lines(),count=list.reduce((n,x)=>n+x.qty,0),total=list.reduce((n,x)=>n+x.unit*x.qty,0);
 $("cartCount").textContent=count;$("total").textContent=money(total);
 $("cartItems").innerHTML=list.map((x,i)=>'<div class="cart-row"><div><strong>'+esc(x.name)+'</strong><br><small>'+esc(description(x))+'</small><br><small>'+money(x.unit*x.qty)+'</small></div><div class="qty"><button data-line="'+i+'" data-delta="-1" aria-label="Giảm">−</button>'+x.qty+'<button data-line="'+i+'" data-delta="1" aria-label="Tăng">+</button></div></div>').join("")||'<p class="muted">Giỏ món đang trống.</p>';
 $("orderForm").hidden=!local||!count;$("staticOrder").hidden=local||!count;$("cardEntry").hidden=!count;
 try{localStorage.setItem("nut-cart-v2",JSON.stringify(cart))}catch{}
}
function toast(s){$("toast").textContent=s;$("toast").classList.add("show");clearTimeout(timer);timer=setTimeout(()=>$("toast").classList.remove("show"),2200)}
function orderText(){return lines().map(x=>x.qty+" × "+x.name+" — "+money(x.qty*x.unit)+"\n"+description(x)).join("\n")+"\nTiền món: "+money(lines().reduce((n,x)=>n+x.unit*x.qty,0))+($("orderCard").value?"\nSố thẻ thử: "+$("orderCard").value:"")}
function openCustom(id){
 selected=item(id);if(!selected)return;quantity=1;
 $("customName").textContent=selected.name+" · "+money(selected.price);
 const bun=selected.cat==="Bún",food=bun||selected.cat==="Combo";
 const pair=selected.id===5||selected.id===6;
 $("portionArea").innerHTML=pair?'<fieldset><legend>Chọn phần</legend><label class="option"><select id="portionSelect"><option value="5">Nhỏ · '+money(item(5).price)+'</option><option value="6">Lớn · '+money(item(6).price)+'</option></select></label></fieldset>':"";
 if(pair)$("portionSelect").value=String(selected.id);
 $("toppingArea").innerHTML=food?'<fieldset><legend>Thêm topping</legend>'+toppings().map(t=>'<label class="option"><input type="checkbox" name="extra" value="'+t.id+'"><span>'+esc(t.name)+'</span><b>+'+money(t.price)+'</b></label>').join("")+'</fieldset>':"";
 $("preferenceArea").innerHTML=food?'<fieldset><legend>Nước tương</legend><div class="choice"><label><input type="radio" name="sauce" value="Nước tương ít"> Ít</label><label><input type="radio" name="sauce" value="" checked> Vừa</label><label><input type="radio" name="sauce" value="Thêm nước tương"> Thêm</label></div></fieldset><fieldset><legend>Độ cay</legend><div class="choice">'+["Không cay","Ít cay","Cay vừa","Cay nhiều"].map((v,i)=>'<label><input type="radio" name="spice" value="'+v+'" '+(i===0?'checked':'')+'> '+v+'</label>').join("")+'</div></fieldset><fieldset><legend>Rau và gia vị</legend>'+["Thêm rau","Không hành","Không đậu phộng","Nước tương để riêng"].map(v=>'<label class="option"><input type="checkbox" name="pref" value="'+v+'"><span>'+v+'</span></label>').join("")+'</fieldset>':"";
 $("customNote").value="";updateCustom();$("customDialog").showModal();
}
function currentChoice(){
 const form=$("customForm"),data=new FormData(form),id=Number(data.get("portion")||($("portionSelect")?.value??selected.id));
 return {id,qty:quantity,extras:data.getAll("extra").map(Number),prefs:[data.get("sauce"),data.get("spice"),...data.getAll("pref")].filter(Boolean),note:$("customNote").value.trim()};
}
function updateCustom(){const l=details(currentChoice());$("customQty").textContent=quantity;$("customSubmit").textContent="Thêm vào giỏ · "+money((l?.unit||0)*quantity)}
$("customForm").onchange=updateCustom;
$("qtyMinus").onclick=()=>{quantity=Math.max(1,quantity-1);updateCustom()};
$("qtyPlus").onclick=()=>{quantity=Math.min(99,quantity+1);updateCustom()};
$("customClose").onclick=()=>$("customDialog").close();
$("customForm").onsubmit=e=>{
 e.preventDefault();const l=currentChoice(),key=x=>JSON.stringify([x.id,x.extras,x.prefs,x.note]);
 const existing=cart.find(x=>key(x)===key(l)&&x.qty+l.qty<=99);
 if(existing)existing.qty+=l.qty;else cart.push(l);
 $("customDialog").close();renderCart();toast("Đã thêm vào giỏ món");
};
$("tabs").onclick=e=>{const b=e.target.closest("[data-cat]");if(b){category=b.dataset.cat;limit=9;render()}};
$("search").oninput=e=>{query=e.target.value;limit=9;render()};$("sort").onchange=e=>{sort=e.target.value;limit=9;render()};
$("more").onclick=()=>{limit+=9;render()};
$("products").onclick=e=>{const b=e.target.closest("[data-add]");if(b)openCustom(b.dataset.add)};
$("cartItems").onclick=e=>{const b=e.target.closest("[data-line]");if(!b)return;const i=Number(b.dataset.line);if(!cart[i])return;cart[i].qty=Math.min(99,cart[i].qty+Number(b.dataset.delta));if(cart[i].qty<=0)cart.splice(i,1);renderCart()};
$("cartOpen").onclick=()=>{$("orderMessage").textContent="";$("cartDialog").showModal()};$("cartClose").onclick=()=>$("cartDialog").close();
$("goDelivery").onclick=()=>$("cartDialog").close();
$("createFromCart").onclick=()=>$("cartDialog").close();
const tableFromLink=new URLSearchParams(location.search).get("ban")?.replace(/[^a-zA-Z0-9-]/g,"").slice(0,12)||"";
function fulfillment(){
 const mode=$("fulfillment").value,pick=mode==="pickup",table=mode==="table",delivery=mode==="delivery";
 $("timeField").hidden=!pick;$("pickupTime").disabled=!pick;$("pickupTime").required=pick;
 $("tableField").hidden=!table;$("tableNumber").disabled=!table;$("tableNumber").required=table;
 $("addressField").hidden=!delivery;$("addressInput").disabled=!delivery;$("addressInput").required=delivery;
}
if(tableFromLink){$("fulfillment").value="table";$("tableNumber").value=tableFromLink;$("tableNotice").hidden=false;$("tableNotice").textContent="Bạn đang xem thực đơn cho bàn "+tableFromLink+"."}
$("fulfillment").onchange=fulfillment;fulfillment();
$("orderCard").oninput=e=>{e.target.value=e.target.value.replace(/\D/g,"").slice(0,6);e.target.setCustomValidity("")};
$("lookupNumber").oninput=e=>{e.target.value=e.target.value.replace(/\D/g,"").slice(0,6)};
function showMember(m){
 $("memberCard").hidden=false;$("memberCard").textContent="Thẻ Nut · "+m.number+" · "+m.points+" điểm";
 $("orderCard").value=m.number;$("orderCard").setCustomValidity("");
}
function demoCards(){try{return JSON.parse(localStorage.getItem("nut-demo-cards")||"[]")}catch{return []}}
if(!local)$("memberMessage").textContent="Bản web hiện chỉ lưu thẻ thử trên trình duyệt này. Điểm và thẻ chưa đồng bộ với tiệm.";
$("createCard").onclick=async()=>{
 try{
  let m;
  if(local){const r=await fetch("api/members",{method:"POST"});if(!r.ok)throw Error();m=await r.json()}
  else{const cards=demoCards();if(cards.length>=900000)throw Error();let number;do{number=String(100000+Math.floor(Math.random()*900000))}while(cards.some(x=>x.number===number));m={number,points:0};cards.push(m);localStorage.setItem("nut-demo-cards",JSON.stringify(cards))}
  showMember(m);$("memberMessage").textContent=local?"Đã tạo thẻ. Hãy lưu số thẻ để dùng khi đặt món.":"Đã tạo thẻ thử trên trình duyệt này.";
 }catch{$("memberMessage").textContent="Chưa tạo được thẻ. Vui lòng thử lại."}
};
$("lookupCard").onsubmit=async e=>{
 e.preventDefault();const number=$("lookupNumber").value;
 try{let m;if(local){const r=await fetch("api/members/"+number);if(r.ok)m=await r.json()}else m=demoCards().find(x=>x.number===number);
  if(!m)throw Error();showMember(m);$("memberMessage").textContent=local?"Đã tìm thấy thẻ.":"Đã tìm thấy thẻ thử trên trình duyệt này.";
 }catch{$("memberCard").hidden=true;$("memberMessage").textContent="Không tìm thấy số thẻ."}
};
$("copyCart").onclick=async()=>{try{await navigator.clipboard.writeText(orderText());toast("Đã sao chép danh sách")}catch{window.prompt("Sao chép danh sách món",orderText())}};
$("orderForm").onsubmit=async e=>{
 e.preventDefault();if(!local||!lines().length)return;const number=$("orderCard").value.trim();if(number&&!/^\d{6}$/.test(number)){$("orderCard").setCustomValidity("Vui lòng nhập đúng 6 số.");$("orderCard").reportValidity();return}const form=e.currentTarget,button=form.querySelector('button[type="submit"]');button.disabled=true;
 try{const details=Object.fromEntries(new FormData(form));details.items=cart;details.memberNumber=number;
 const r=await fetch("api/orders",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(details)});if(!r.ok)throw Error();const data=await r.json();cart=[];renderCart();form.reset();$("orderCard").value="";$("orderMessage").textContent="Đã gửi đơn #"+data.id+" đến tiệm.";
 }catch{$("orderMessage").textContent="Chưa gửi được đơn. Vui lòng thử lại hoặc gọi tiệm."}finally{button.disabled=false}
};
function hours(){const h=Number(new Intl.DateTimeFormat("en-GB",{timeZone:"Asia/Ho_Chi_Minh",hour:"2-digit",hourCycle:"h23"}).format(new Date()));$("status").textContent=h>=7&&h<22?"Trong giờ mở cửa":"Ngoài giờ mở cửa"}
hours();setInterval(hours,60000);$("ownerLink").hidden=!local;
fetch(local?"api/menu":"menu.json").then(r=>{if(!r.ok)throw Error();return r.json()}).then(d=>{items=d;cart=cart.filter(l=>item(l.id));render();renderCart()}).catch(()=>{$("products").innerHTML='<p class="no-results">Chưa tải được thực đơn. Vui lòng tải lại trang.</p>'});
