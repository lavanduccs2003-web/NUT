const $=id=>document.getElementById(id);
const money=n=>n.toLocaleString("vi-VN")+"đ";
const norm=s=>s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/đ/g,"d");
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const categories=["Tất cả","Bún","Combo","Topping","Đồ uống"];
let items=[],category="Tất cả",query="",sort="default",limit=9,cart={},timer;
try{cart=JSON.parse(localStorage.getItem("nut-book-cart")||"{}")||{}}catch{}
function filtered(){
 const list=items.filter(x=>(category==="Tất cả"||x.cat===category)&&norm(x.name+" "+x.desc).includes(norm(query)));
 if(sort==="asc")list.sort((a,b)=>a.price-b.price);
 if(sort==="desc")list.sort((a,b)=>b.price-a.price);
 return list;
}
function renderMenu(){
 $("tabs").innerHTML=categories.filter(c=>c==="Tất cả"||items.some(x=>x.cat===c)).map(c=>'<button class="tab '+(c===category?'active':'')+'" data-cat="'+esc(c)+'" aria-pressed="'+(c===category)+'">'+esc(c)+'</button>').join("");
 const list=filtered();
 $("results").textContent="Hiển thị "+Math.min(limit,list.length)+" / "+list.length+" món";
 $("products").innerHTML=list.slice(0,limit).map(x=>'<article class="food-card"><div class="food-photo"><img src="'+esc(x.img)+'" alt="'+esc(x.name)+'" loading="lazy"><span class="food-category">'+esc(x.cat)+'</span></div><div class="food-body"><h3>'+esc(x.name)+'</h3><p>'+esc(x.desc)+'</p><div class="food-foot"><span class="price">'+money(x.price)+'</span><button class="add" data-add="'+x.id+'">+ Chọn món</button></div></div></article>').join("")||'<p class="no-results">Không tìm thấy món phù hợp. Bạn thử đổi từ khóa hoặc chọn danh mục khác nhé.</p>';
 $("more").hidden=limit>=list.length;
}
$("tabs").onclick=e=>{const b=e.target.closest("[data-cat]");if(b){category=b.dataset.cat;limit=9;renderMenu()}};
$("search").oninput=e=>{query=e.target.value;limit=9;renderMenu()};
$("sort").onchange=e=>{sort=e.target.value;limit=9;renderMenu()};
$("more").onclick=()=>{limit+=9;renderMenu()};
function lines(){return items.filter(x=>Number.isInteger(cart[x.id])&&cart[x.id]>0).map(x=>({...x,qty:cart[x.id]}))}
function renderCart(){
 const list=lines(),count=list.reduce((n,x)=>n+x.qty,0),total=list.reduce((n,x)=>n+x.qty*x.price,0);
 $("cartCount").textContent=count;$("total").textContent=money(total);
 $("cartItems").innerHTML=list.map(x=>'<div class="cart-row"><strong>'+esc(x.name)+'</strong><div class="qty"><button data-id="'+x.id+'" data-delta="-1" aria-label="Giảm">−</button>'+x.qty+'<button data-id="'+x.id+'" data-delta="1" aria-label="Tăng">+</button></div><small>'+money(x.price*x.qty)+'</small></div>').join("")||'<p class="cart-empty">Bạn chưa chọn món nào.</p>';
 $("copyCart").disabled=!count;
 try{localStorage.setItem("nut-book-cart",JSON.stringify(cart))}catch{}
}
function toast(s){$("toast").textContent=s;$("toast").classList.add("show");clearTimeout(timer);timer=setTimeout(()=>$("toast").classList.remove("show"),2200)}
$("products").onclick=e=>{const b=e.target.closest("[data-add]");if(b){const id=b.dataset.add;cart[id]=(Number(cart[id])||0)+1;renderCart();toast("Đã thêm món vào danh sách")}};
$("cartItems").onclick=e=>{const b=e.target.closest("[data-id]");if(b){const id=b.dataset.id;cart[id]=(Number(cart[id])||0)+Number(b.dataset.delta);if(cart[id]<=0)delete cart[id];renderCart()}};
$("openCart").onclick=()=>$("cartDialog").showModal();
$("closeCart").onclick=()=>$("cartDialog").close();
$("goOrder").onclick=()=>$("cartDialog").close();
$("copyCart").onclick=async()=>{
 const list=lines(),s=list.map(x=>x.qty+" × "+x.name+" — "+money(x.qty*x.price)).join("\n")+"\nTiền món: "+money(list.reduce((n,x)=>n+x.qty*x.price,0));
 try{await navigator.clipboard.writeText(s);toast("Đã sao chép danh sách")}catch{window.prompt("Sao chép danh sách món",s)}
};
function hours(){
 const hour=Number(new Intl.DateTimeFormat("en-GB",{timeZone:"Asia/Ho_Chi_Minh",hour:"2-digit",hourCycle:"h23"}).format(new Date()));
 const open=hour>=7&&hour<22;$("status").textContent=open?"Trong giờ mở cửa":"Ngoài giờ mở cửa";$("status").classList.toggle("closed",!open);
}
hours();setInterval(hours,60000);
fetch("menu.json").then(r=>{if(!r.ok)throw Error();return r.json()}).then(data=>{items=data;renderMenu();renderCart()}).catch(()=>{$("products").innerHTML='<p class="no-results">Chưa tải được thực đơn. Vui lòng tải lại trang.</p>'});
