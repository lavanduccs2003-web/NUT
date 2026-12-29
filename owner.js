const $=id=>document.getElementById(id),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=n=>Number(n).toLocaleString('vi-VN')+'đ',statuses=['Mới','Đang chuẩn bị','Đang giao','Hoàn tất','Đã hủy'];
let orders=[];
function render(){const list=orders.filter(o=>$('filter').value==='Tất cả'||o.status===$('filter').value);
 $('orders').innerHTML=list.map(o=>'<article class="contact"><div class="toolbar"><strong>Đơn #'+o.id+' · '+esc(new Date(o.created).toLocaleString('vi-VN'))+'</strong><select data-order="'+o.id+'" aria-label="Trạng thái đơn">'+statuses.map(s=>'<option '+(s===o.status?'selected':'')+'>'+s+'</option>').join('')+'</select></div><p><b>'+esc(o.name)+'</b> · '+esc(o.phone)+'</p><p>'+esc(o.address)+'</p><p>'+o.items.map(x=>x.qty+' × '+esc(x.name)).join('<br>')+'</p>'+(o.note?'<p>Ghi chú: '+esc(o.note)+'</p>':'')+'<strong>'+money(o.total)+'</strong></article>').join('')||'<p class="muted">Chưa có đơn phù hợp.</p>';
}
async function load(){try{const r=await fetch('api/orders');if(!r.ok)throw Error();orders=await r.json();render();$('ownerMessage').textContent='Đơn được lưu trên máy chạy ứng dụng.'}catch{$('ownerMessage').textContent='Không tải được đơn hàng.'}}
if(window.NUT_RUNTIME?.mode==='local'){
 $('ownerApp').hidden=false;$('filter').onchange=render;$('refresh').onclick=load;load();
 $('orders').onchange=async e=>{const s=e.target.closest('[data-order]');if(!s)return;try{const r=await fetch('api/orders/'+s.dataset.order,{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({status:s.value})});if(!r.ok)throw Error();await load()}catch{$('ownerMessage').textContent='Chưa cập nhật được trạng thái.'}};
 $('newMenu').onsubmit=async e=>{e.preventDefault();const form=e.currentTarget;try{const r=await fetch('api/menu',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(Object.fromEntries(new FormData(form)))});if(!r.ok)throw Error();form.reset();$('ownerMessage').textContent='Đã thêm món vào thực đơn.'}catch{$('ownerMessage').textContent='Chưa lưu được món.'}};
}else{$('ownerMessage').textContent='Ứng dụng quản lý cần chạy bản máy chủ của tiệm.'}
