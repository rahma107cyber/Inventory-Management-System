const KEY='stockwise_inventory_v1';
const seed=[{id:'1',name:'Wireless Mouse',sku:'ACC-101',category:'Accessories',price:18.5,qty:24,threshold:5},{id:'2',name:'Mechanical Keyboard',sku:'ACC-102',category:'Accessories',price:62,qty:4,threshold:5},{id:'3',name:'USB-C Hub',sku:'ELE-204',category:'Electronics',price:29.99,qty:16,threshold:5},{id:'4',name:'Notebook Set',sku:'STA-301',category:'Stationery',price:8.25,qty:0,threshold:3},{id:'5',name:'Laptop Stand',sku:'OFF-110',category:'Office',price:34,qty:9,threshold:4}];
let items;try{items=JSON.parse(localStorage.getItem(KEY))||seed}catch{items=seed}
let activity=['Inventory workspace created'];const $=id=>document.getElementById(id);
const money=n=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(n);
const safe=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const state=p=>p.qty===0?'out':p.qty<=p.threshold?'low':'in';
function save(){localStorage.setItem(KEY,JSON.stringify(items))}
function log(s){activity.unshift(s);$('activity').innerHTML=activity.slice(0,5).map(s=>'<p>✓ '+safe(s)+'</p>').join('')}
function render(){
 $('totalProducts').textContent=items.length;$('totalUnits').textContent=items.reduce((a,p)=>a+p.qty,0);$('lowStock').textContent=items.filter(p=>state(p)==='low').length;$('inventoryValue').textContent=money(items.reduce((a,p)=>a+p.qty*p.price,0));
 const q=$('search').value.toLowerCase(),f=$('filter').value;
 const shown=items.filter(p=>(p.name+' '+p.sku+' '+p.category).toLowerCase().includes(q)&&(f==='all'||state(p)===f));
 $('rows').innerHTML=shown.map(p=>`<tr><td><b>${safe(p.name)}</b></td><td>${safe(p.sku)}</td><td>${safe(p.category)}</td><td>${money(p.price)}</td><td>${p.qty}</td><td><span class="status ${state(p)}">${state(p)==='in'?'In stock':state(p)==='low'?'Low stock':'Out of stock'}</span></td><td><button class="action" data-edit="${p.id}">Edit</button><button class="action" data-del="${p.id}">Delete</button></td></tr>`).join('');
 $('empty').hidden=shown.length>0;$('count').textContent=`Showing ${shown.length} of ${items.length} products`;
}
function modal(p){$('form').reset();$('error').textContent='';$('pid').value=p?.id||'';$('formTitle').textContent=p?'Edit product':'Add product';if(p){$('name').value=p.name;$('sku').value=p.sku;$('category').value=p.category;$('price').value=p.price;$('qty').value=p.qty;$('threshold').value=p.threshold}$('backdrop').hidden=false;$('name').focus()}
function close(){ $('backdrop').hidden=true }
function toast(t){$('toast').textContent=t;$('toast').classList.add('show');setTimeout(()=>$('toast').classList.remove('show'),2200)}
$('addBtn').onclick=$('heroAdd').onclick=()=>modal();$('close').onclick=close;
$('backdrop').onclick=e=>{if(e.target===$('backdrop'))close()};
$('search').oninput=render;$('filter').onchange=render;
$('form').onsubmit=e=>{e.preventDefault();const id=$('pid').value,p={id:id||String(Date.now()),name:$('name').value.trim(),sku:$('sku').value.trim().toUpperCase(),category:$('category').value.trim(),price:Number($('price').value),qty:Number($('qty').value),threshold:Number($('threshold').value)};
if([p.price,p.qty,p.threshold].some(n=>!Number.isFinite(n)||n<0)){ $('error').textContent='Enter valid non-negative numbers.';return}
if(items.some(x=>x.sku.toLowerCase()===p.sku.toLowerCase()&&x.id!==id)){ $('error').textContent='SKU must be unique.';return}
if(id){items=items.map(x=>x.id===id?p:x);log('Updated '+p.name);toast('Product updated')}else{items.unshift(p);log('Added '+p.name);toast('Product added')}
save();render();close()};
$('rows').onclick=e=>{const edit=e.target.dataset.edit,del=e.target.dataset.del;if(edit){const p=items.find(x=>x.id===edit);if(p)modal(p)}if(del){const p=items.find(x=>x.id===del);if(p&&confirm('Delete '+p.name+'?')){items=items.filter(x=>x.id!==del);save();log('Deleted '+p.name);render();toast('Product deleted')}}};
$('today').textContent=new Date().toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric',year:'numeric'}).toUpperCase();render();log('Inventory workspace created');