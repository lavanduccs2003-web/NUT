const items = [
 {id:1,name:"Bún nước tương thập cẩm extra",cat:"Món Chính",price:69000,img:"noodle",desc:"Bún, đậu chiên, trứng luộc, thịt luộc, chà giò và rau thơm kèm thêm hộp nước tương.",rating:"4.9",tag:"Bán chạy"},
 {id:2,name:"Burger bò phô mai",cat:"Món chính",price:79000,img:"burger",desc:"Bò nướng mọng nước, phô mai và rau tươi.",rating:"4.8",tag:"Bán chạy"},
 {id:3,name:"Pizza Margherita",cat:"Món chính",price:129000,img:"pizza",desc:"Sốt cà chua, mozzarella và lá húng quế.",rating:"4.9",tag:"Món mới"},
 {id:4,name:"Salad rau củ tươi",cat:"Ăn nhẹ",price:49000,img:"salad",desc:"Rau củ giòn mát cùng sốt chanh dịu nhẹ.",rating:"4.7"},
 {id:5,name:"Gà nướng mật ong",cat:"Món chính",price:89000,img:"chicken",desc:"Gà nướng vàng, vị ngọt thơm và đậm đà.",rating:"4.8"},
 {id:6,name:"Cơm bowl ngũ sắc",cat:"Món chính",price:65000,img:"rice",desc:"Cơm và rau củ theo mùa trong một tô đầy vị.",rating:"4.8"},
 {id:7,name:"Cà phê sữa đá",cat:"Đồ uống",price:29000,img:"coffee",desc:"Cà phê đậm vị, hòa cùng sữa ngọt béo.",rating:"4.7"},
 {id:8,name:"Bánh chocolate",cat:"Tráng miệng",price:39000,img:"cake",desc:"Bánh mềm ẩm với lớp chocolate béo mịn.",rating:"4.9"}
];
const $=id=>document.getElementById(id);
const money=n=>n.toLocaleString("vi-VN")+"đ";
const norm=s=>s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/đ/g,"d");
const star='<svg><use href="#star"/></svg>';
let category="Tất cả", query="", cart={};
try{cart=JSON.parse(localStorage.getItem("bep-nha-cart")||"{}")||{}}catch{}
function save(){try{localStorage.setItem("bep-nha-cart",JSON.stringify(cart))}catch{}}
function renderFilters(){
 $("filters").innerHTML=["Tất cả","Món chính","Món nước","Ăn nhẹ","Đồ uống","Tráng miệng"].map(c=>'<button class="filter '+(c===category?'selected':'')+'" data-cat="'+c+'">'+c+'</button>').join("");
}
function renderProducts(){
 const list=items.filter(x=>(category==="Tất cả"||x.cat===category)&&norm(x.name+" "+x.desc).includes(norm(query)));
 $("products").innerHTML=list.map(x=>'<article class="card"><div class="card-image"><img src="'+x.img+'.jpg" alt="'+x.name+'" loading="lazy">'+(x.tag?'<span class="badge">'+x.tag+'</span>':'')+'</div><div class="card-body"><div class="rating">'+star+' '+x.rating+'</div><h3>'+x.name+'</h3><p>'+x.desc+'</p><div class="card-bottom"><span class="price">'+money(x.price)+'</span><button class="add" data-add="'+x.id+'" aria-label="Thêm '+x.name+'">+</button></div></div></article>').join("")||'<p class="empty">Không tìm thấy món phù hợp.</p>';
}
function lines(){return items.filter(x=>Number.isInteger(cart[x.id])&&cart[x.id]>0).map(x=>({...x,qty:cart[x.id]}))}
function totals(){const sub=lines().reduce((s,x)=>s+x.price*x.qty,0);const ship=0;return {sub,ship,total:sub+ship}}
function renderCart(){
 const list=lines(),t=totals();
 $("cartCount").textContent=list.reduce((s,x)=>s+x.qty,0);
 $("cartItems").innerHTML=list.map(x=>'<div class="cart-item"><img src="'+x.img+'.jpg" alt=""><div class="details"><strong>'+x.name+'</strong><small>'+money(x.price*x.qty)+'</small></div><div class="qty"><button data-change="'+x.id+'" data-delta="-1" aria-label="Giảm">−</button>'+x.qty+'<button data-change="'+x.id+'" data-delta="1" aria-label="Tăng">+</button></div></div>').join("")||'<p class="muted">Giỏ hàng đang trống. Hãy chọn món bạn thích nhé.</p>';
 $("subtotal").textContent=money(t.sub);$("shipping").textContent="Hỏi tiệm";$("total").textContent=money(t.total);$("checkout").disabled=!list.length;save();
}
let timer;
function toast(msg){$("toast").textContent=msg;$("toast").classList.add("show");clearTimeout(timer);timer=setTimeout(()=>$("toast").classList.remove("show"),2600)}
function drawer(open){$("drawer").classList.toggle("open",open);$("drawer").setAttribute("aria-hidden",String(!open));$("overlay").hidden=!open;document.body.style.overflow=open?"hidden":"";if(open)$("cartClose").focus()}
function mode(order){$("orderContact").hidden=!order;$("cartItems").hidden=false;document.querySelector(".cart-summary").hidden=order}
$("filters").addEventListener("click",e=>{const b=e.target.closest("[data-cat]");if(!b)return;category=b.dataset.cat;renderFilters();renderProducts()});
$("products").addEventListener("click",e=>{const b=e.target.closest("[data-add]");if(!b)return;const id=b.dataset.add;cart[id]=(Number(cart[id])||0)+1;renderCart();toast("Đã thêm vào giỏ hàng")});
$("cartItems").addEventListener("click",e=>{const b=e.target.closest("[data-change]");if(!b)return;const id=b.dataset.change;cart[id]=(Number(cart[id])||0)+Number(b.dataset.delta);if(cart[id]<=0)delete cart[id];renderCart()});
$("cartOpen").onclick=()=>{mode(false);drawer(true)};
$("cartClose").onclick=$("overlay").onclick=()=>drawer(false);
document.addEventListener("keydown",e=>{if(e.key==="Escape")drawer(false)});
$("searchToggle").onclick=()=>{const el=$("searchInput");el.hidden=!el.hidden;if(el.hidden){query="";el.value="";renderProducts()}else{$("menu").scrollIntoView();el.focus()}};
$("searchInput").oninput=e=>{query=e.target.value;renderProducts()};
$("checkout").onclick=()=>mode(true);$("backCart").onclick=()=>mode(false);
renderFilters();renderProducts();renderCart();

