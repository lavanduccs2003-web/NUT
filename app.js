const $=id=>document.getElementById(id);
const money=n=>n.toLocaleString("vi-VN")+"đ";
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const norm=s=>s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/đ/g,"d");
const local=window.NUT_RUNTIME?.mode==="local";
const categories=["Tất cả","Bún","Combo","Topping","Đồ uống"];
let items=[],category="Tất cả",query="",sort="default",limit=9,cart={},timer;
try{cart=JSON.parse(localStorage.getItem("nut-cart")||"{}")||{}}catch{}
function filtered(){const a=items.filter(x=>(category==="Tất cả"||x.cat===category)&&norm(x.name+" "+x.desc).includes(norm(query)));if(sort==="asc")a.sort((x,y)=>x.price-y.price);if(sort==="desc")a.sort((x,y)=>y.price-x.price);return a}
function render(){
 if(!$('tabs'))return;
 $("tabs").innerHTML=categories.filter(c=>c==="Tất cả"||items.some(x=>x.cat===c)).map(c=>'<button class="tab '+(c===category?'active':'')+'" data-cat="'+esc(c)+'" aria-pressed="'+(c===category)+'">'+esc(c)+'</button>').join("");
 const list=filtered();$("result").textContent="Hiển thị "+Math.min(limit,list.length)+" / "+list.length+" món";
 $("products").innerHTML=list.slice(0,limit).map(x=>'<article class="card"><div class="card-photo"><img src="'+esc(x.img)+'" alt="'+esc(x.name)+'" loading="lazy"><span class="badge">'+esc(x.cat)+'</span></div><div class="card-body"><h3>'+esc(x.name)+'</h3><p>'+esc(x.desc)+'</p><div class="card-foot"><span class="price">'+money(x.price)+'</span><button class="add" data-add="'+x.id+'">+ Chọn món</button></div></div></article>').join("")||'<p class="no-results">Không tìm thấy món phù hợp.</p>';
 $("more").hidden=limit>=list.length;
}
function lines(){return items.filter(x=>Number.isInteger(cart[x.id])&&cart[x.id]>0).map(x=>({...x,qty:cart[x.id]}))}
function renderCart(){
 const list=lines(),count=list.reduce((n,x)=>n+x.qty,0),total=list.reduce((n,x)=>n+x.price*x.qty,0);
 $("cartCount").textContent=count;$("total").textContent=money(total);
 $("cartItems").innerHTML=list.map(x=>'<div class="cart-row"><div><strong>'+esc(x.name)+'</strong><br><small>'+money(x.qty*x.price)+'</small></div><div class="qty"><button data-id="'+x.id+'" data-delta="-1" aria-label="Giảm">−</button>'+x.qty+'<button data-id="'+x.id+'" data-delta="1" aria-label="Tăng">+</button></div></div>').join("")||'<p class="muted">Giỏ món đang trống.</p>';
 $("orderForm").hidden=!local||!count;$("staticOrder").hidden=local||!count;
 try{localStorage.setItem("nut-cart",JSON.stringify(cart))}catch{}
}
function toast(s){$("toast").textContent=s;$("toast").classList.add("show");clearTimeout(timer);timer=setTimeout(()=>$("toast").classList.remove("show"),2200)}
function orderText(){return lines().map(x=>x.qty+" × "+x.name+" — "+money(x.qty*x.price)).join("\n")+"\nTiền món: "+money(lines().reduce((n,x)=>n+x.qty*x.price,0))}
$("tabs").onclick=e=>{const b=e.target.closest("[data-cat]");if(b){category=b.dataset.cat;limit=9;render()}};
$("search").oninput=e=>{query=e.target.value;limit=9;render()};$("sort").onchange=e=>{sort=e.target.value;limit=9;render()};
$("more").onclick=()=>{limit+=9;render()};
$("products").onclick=e=>{const b=e.target.closest("[data-add]");if(b){const id=b.dataset.add;cart[id]=(Number(cart[id])||0)+1;renderCart();toast("Đã thêm vào giỏ món")}};
$("cartItems").onclick=e=>{const b=e.target.closest("[data-id]");if(b){const id=b.dataset.id;cart[id]=(Number(cart[id])||0)+Number(b.dataset.delta);if(cart[id]<=0)delete cart[id];renderCart()}};
$("cartOpen").onclick=()=>{$("orderMessage").textContent="";$("cartDialog").showModal()};$("cartClose").onclick=()=>$("cartDialog").close();
$("goDelivery").onclick=()=>$("cartDialog").close();
$("copyCart").onclick=async()=>{try{await navigator.clipboard.writeText(orderText());toast("Đã sao chép danh sách")}catch{window.prompt("Sao chép danh sách món",orderText())}};
$("orderForm").onsubmit=async e=>{
 e.preventDefault();if(!local||!lines().length)return;const form=e.currentTarget,button=form.querySelector('button[type="submit"]');button.disabled=true;
 try{const details=Object.fromEntries(new FormData(form));details.items=lines().map(x=>({id:x.id,qty:x.qty}));
 const r=await fetch("api/orders",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(details)});if(!r.ok)throw Error();const data=await r.json();cart={};renderCart();form.reset();$("orderMessage").textContent="Đã gửi đơn #"+data.id+" đến tiệm.";
 }catch{$("orderMessage").textContent="Chưa gửi được đơn. Vui lòng thử lại hoặc gọi tiệm."}finally{button.disabled=false}
};
function hours(){const h=Number(new Intl.DateTimeFormat("en-GB",{timeZone:"Asia/Ho_Chi_Minh",hour:"2-digit",hourCycle:"h23"}).format(new Date()));$("status").textContent=h>=7&&h<22?"Trong giờ mở cửa":"Ngoài giờ mở cửa"}
hours();setInterval(hours,60000);$("ownerLink").hidden=!local;
fetch(local?"api/menu":"menu.json").then(r=>{if(!r.ok)throw Error();return r.json()}).then(d=>{items=d;render();renderCart()}).catch(()=>{$("products").innerHTML='<p class="no-results">Chưa tải được thực đơn. Vui lòng tải lại trang.</p>'});
