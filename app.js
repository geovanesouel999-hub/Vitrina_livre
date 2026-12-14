'use strict';
const KEY='vitrine_livre_products_v2', CLICKS='vitrine_livre_clicks_v2';
const CATEGORIES=['Tecnologia','Casa','Moda','Beleza','Esportes','Cursos','Games','Outros'];
const $=s=>document.querySelector(s);
let category='Todos';
const seed=[{id:'ml-relogio-obsidian-001',name:'Relógio Masculino Árabe Preto Fosco Obsidian',category:'Moda',price:43.47,image:'https://http2.mlstatic.com/D_NQ_NP_638681-MLB120880311831_112026-P.webp',description:'Relógio masculino preto fosco anunciado no Mercado Livre. Preço consultado em 13/12/2026; confirme valor e disponibilidade na loja.',affiliateUrl:'https://meli.la/2qQx67E',featured:true},{id:'ml-limpador-vapor-2500w-001',name:'Limpador a Vapor 2500W Portátil Vaporizador para Case Branco',category:'Casa',price:229.80,image:'',description:'Limpador a vapor portátil de 2500W, na cor branca. Preço exibido na página de divulgação em 13/12/2026; confirme valor, voltagem, características e disponibilidade na loja.',affiliateUrl:'https://meli.la/2kSAqBj',featured:true}];
function readJson(key,fallback){try{const value=JSON.parse(localStorage.getItem(key));return value??fallback}catch{return fallback}}
function validUrl(value){try{return new URL(String(value)).protocol==='https:'}catch{return false}}
function cleanProduct(p,index=0){
  if(!p||typeof p!=='object'||typeof p.name!=='string'||!p.name.trim()||!CATEGORIES.includes(p.category)||!validUrl(p.affiliateUrl))return null;
  const price=Number(p.price);
  return {
    id:String(p.id||('p-'+Date.now()+'-'+index+'-'+Math.random().toString(36).slice(2,7))).slice(0,100),
    name:p.name.trim().slice(0,100), category:p.category,
    price:Number.isFinite(price)&&price>=0?price:0,
    image:typeof p.image==='string'&&validUrl(p.image)?p.image:'',
    description:typeof p.description==='string'?p.description.trim().slice(0,180):'',
    affiliateUrl:String(p.affiliateUrl).trim(), featured:p.featured===true
  };
}
function loadProducts(){const raw=readJson(KEY,seed);const saved=Array.isArray(raw)?raw.map(cleanProduct).filter(Boolean):[];for(const item of seed){if(!saved.some(p=>p.id===item.id))saved.unshift(item)}return saved}
let products=loadProducts();
function money(v){return Number(v).toLocaleString('pt-BR',{style:'currency',currency:'BRL'})}
function esc(s=''){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function save(){try{localStorage.setItem(KEY,JSON.stringify(products));render();renderAdmin();return true}catch{toast('Não foi possível salvar. Verifique o espaço disponível no navegador.');return false}}
function render(){
 const q=$('#search').value.trim().toLocaleLowerCase('pt-BR');
 let list=products.filter(p=>(category==='Todos'||p.category===category)&&[p.name,p.category,p.description].join(' ').toLocaleLowerCase('pt-BR').includes(q));
 const order=$('#sort').value;
 if(order==='low')list.sort((a,b)=>a.price-b.price);
 if(order==='high')list.sort((a,b)=>b.price-a.price);
 if(order==='name')list.sort((a,b)=>a.name.localeCompare(b.name,'pt-BR'));
 if(order==='featured')list.sort((a,b)=>Number(b.featured)-Number(a.featured));
 $('#count').textContent=`${list.length} ${list.length===1?'produto':'produtos'}`;
 $('#grid').innerHTML=list.map(p=>`<article class="product"><div class="visual" aria-hidden="true">${p.image?'<img src="'+esc(p.image)+'" alt="'+esc(p.name)+'" loading="lazy" referrerpolicy="no-referrer">':'✦'}</div><div class="body"><span class="tag">${esc(p.category)}</span><h3>${esc(p.name)}</h3><p class="desc">${esc(p.description||'Confira os detalhes diretamente na loja.')}</p><div class="price">${p.price>0?money(p.price):'Consulte o preço'} <small>na loja</small></div>${validUrl(p.affiliateUrl)?`<a class="buy" href="${esc(p.affiliateUrl)}" target="_blank" rel="sponsored nofollow noopener" data-id="${esc(p.id)}">Ver na loja →</a>`:'<span class="buy" aria-disabled="true">Link indisponível</span>'}</div></article>`).join('');
 $('#empty').classList.toggle('hidden',list.length>0);
}
function clicks(){const value=readJson(CLICKS,[]);return Array.isArray(value)?value.filter(x=>x&&typeof x.id==='string'&&typeof x.at==='string'):[]}
document.addEventListener('click',e=>{
 const a=e.target.closest('a.buy[data-id]');if(!a)return;
 try{const c=clicks();c.push({id:a.dataset.id,at:new Date().toISOString()});localStorage.setItem(CLICKS,JSON.stringify(c))}catch{/* O redirecionamento não deve ser bloqueado por falha de armazenamento. */}
});
function toast(t){const el=$('#toast');el.textContent=t;el.classList.add('show');setTimeout(()=>el.classList.remove('show'),2600)}
function renderAdmin(){
 $('#adminProductCount').textContent=products.length;
 $('#adminProductList').innerHTML=products.length?products.map(p=>`<div class="admin-row"><span aria-hidden="true">${esc(p.image||'✦')}</span><div class="grow"><b>${esc(p.name)}</b><small>${esc(p.category)} · ${p.price>0?money(p.price):'Preço não informado'}</small></div><button type="button" data-edit="${esc(p.id)}">Editar</button><button type="button" data-delete="${esc(p.id)}">Excluir</button></div>`).join(''):'<p class="desc">Nenhum produto cadastrado ainda.</p>';
 const c=clicks();$('#totalClicks').textContent=c.length;$('#totalProducts').textContent=products.length;
 const counts={};c.forEach(x=>counts[x.id]=(counts[x.id]||0)+1);
 $('#clickList').innerHTML=Object.keys(counts).length?Object.entries(counts).map(([id,n])=>`<p class="desc">${esc(products.find(p=>p.id===id)?.name||'Produto removido')}: <b>${n} clique(s)</b></p>`).join(''):'<p class="desc">Nenhum clique registrado neste navegador.</p>';
}
function resetForm(){$('#productForm').reset();$('#editId').value='';$('#saveProduct').textContent='Salvar produto'}
$('#productForm').addEventListener('submit',e=>{
 e.preventDefault();
 const url=$('#pUrl').value.trim(),name=$('#pName').value.trim(),priceRaw=$('#pPrice').value;
 if(!name){toast('Informe o nome do produto.');return}
 if(!CATEGORIES.includes($('#pCategory').value)){toast('Selecione uma categoria válida.');return}
 if(!validUrl(url)){toast('Use um link HTTPS válido.');return}
 const price=priceRaw===''?0:Number(priceRaw);
 if(!Number.isFinite(price)||price<0){toast('Informe um preço válido ou deixe o campo vazio.');return}
 const id=$('#editId').value||('p-'+Date.now()+'-'+Math.random().toString(36).slice(2,7));
 const item={id,name,category:$('#pCategory').value,price,image:$('#pImage').value.trim(),description:$('#pDescription').value.trim(),affiliateUrl:url,featured:$('#pFeatured').checked};
 const i=products.findIndex(p=>p.id===id);if(i>=0)products[i]=item;else products.unshift(item);
 if(save()){resetForm();toast('Produto salvo neste navegador.')}
});
$('#adminProductList').addEventListener('click',e=>{
 const id=e.target.dataset.edit||e.target.dataset.delete;if(!id)return;
 const p=products.find(x=>x.id===id);
 if(e.target.dataset.edit&&p){$('#editId').value=p.id;$('#pName').value=p.name;$('#pCategory').value=p.category;$('#pPrice').value=p.price||'';$('#pImage').value=p.image||'';$('#pDescription').value=p.description||'';$('#pUrl').value=p.affiliateUrl;$('#pFeatured').checked=!!p.featured;$('#saveProduct').textContent='Atualizar produto';$('#productForm').scrollIntoView({behavior:'smooth'})}
 if(e.target.dataset.delete&&confirm('Excluir este produto?')){products=products.filter(x=>x.id!==id);if(save())toast('Produto excluído.')}
});
$('#cancelEdit').onclick=resetForm;
$('#adminOpen').onclick=()=>{$('#adminDialog').showModal();renderAdmin()};
$('#adminClose').onclick=()=>$('#adminDialog').close();
$('#adminDialog').addEventListener('click',e=>{if(e.target===$('#adminDialog'))$('#adminDialog').close()});
document.querySelectorAll('.tab').forEach(b=>b.onclick=()=>{document.querySelectorAll('.tab').forEach(x=>x.classList.toggle('active',x===b));document.querySelectorAll('.tab-pane').forEach(x=>x.classList.toggle('hidden',x.id!==b.dataset.tab));renderAdmin()});
function download(name,content,type){const b=new Blob([content],{type}),u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1000)}
$('#exportJson').onclick=()=>download('vitrine-livre-backup.json',JSON.stringify(products,null,2),'application/json');
$('#importJson').onchange=async e=>{
 const file=e.target.files?.[0];if(!file)return;
 try{
  if(file.size>2*1024*1024)throw Error('size');
  const data=JSON.parse(await file.text());
  if(!Array.isArray(data)||!data.length)throw Error('shape');
  const cleaned=data.map(cleanProduct);
  if(cleaned.some(p=>!p))throw Error('fields');
  if(!confirm('Substituir o catálogo atual pelos produtos do arquivo?'))return;
  const previous=products;products=cleaned;
  if(save())$('#backupMsg').textContent='Catálogo importado e validado.';
  else products=previous;
 }catch{$('#backupMsg').textContent='Arquivo inválido, vazio ou maior que 2 MB. Confira nomes, categorias e links HTTPS.'}
 e.target.value='';
};
function csvCell(value){let s=String(value??'');if(/^[\s]*[=+@-]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"'}
$('#exportCsv').onclick=()=>{const rows=[['produto_id','data_hora_utc'],...clicks().map(c=>[c.id,c.at])];download('cliques-vitrine-livre.csv',rows.map(r=>r.map(csvCell).join(';')).join('\n'),'text/csv;charset=utf-8')};
$('#clearStats').onclick=()=>{if(confirm('Apagar todos os cliques locais?')){localStorage.removeItem(CLICKS);renderAdmin()}};
document.querySelectorAll('.chip').forEach(b=>b.onclick=()=>{document.querySelectorAll('.chip').forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-pressed',String(x===b))});category=b.dataset.category;render()});
$('#search').oninput=render;$('#sort').onchange=render;$('#clearSearch').onclick=()=>{$('#search').value='';render()};
$('#menuBtn').onclick=()=>{const open=$('#nav').classList.toggle('open');$('#menuBtn').setAttribute('aria-expanded',String(open));$('#menuBtn').setAttribute('aria-label',open?'Fechar menu':'Abrir menu')};
$('#year').textContent=new Date().getFullYear();render();renderAdmin();


let pendingBulk=[];
function bulkMessage(message){$('#bulkStatus').textContent=message}
function bulkRender(){
 const root=$('#bulkResults');
 root.innerHTML=pendingBulk.map((p,i)=>'<div class="admin-row"><div class="grow"><b>'+esc(p.name||'Produto não identificado')+'</b><small>'+esc(p.category||'')+' · '+(p.price>0?money(p.price):'Preço não identificado')+' · '+(p.image?'imagem encontrada':'sem imagem')+' · '+(p.needsReview?'revisar':'dados encontrados')+'</small><small>'+esc(p.affiliateUrl)+'</small></div><span>'+(p.duplicate?'Duplicado':p.error?'Falhou':'Pronto')+'</span></div>').join('');
 const count=pendingBulk.filter(p=>p.ok&&!p.duplicate).length;
 $('#importBulk').disabled=count===0;
 $('#importBulk').textContent='Adicionar '+count+' produto(s) identificados';
}
$('#analyzeBulk').addEventListener('click',async()=>{
 const urls=[...new Set($('#bulkLinks').value.split(/\s+/).map(x=>x.trim()).filter(Boolean))];
 if(!urls.length){bulkMessage('Cole pelo menos um link.');return}
 if(urls.length>20){bulkMessage('Limite de 20 links por análise. Divida em lotes.');return}
 pendingBulk=[];$('#analyzeBulk').disabled=true;$('#importBulk').disabled=true;
 let done=0;
 for(const url of urls){
  const duplicate=products.some(p=>p.affiliateUrl===url);
  if(duplicate){pendingBulk.push({affiliateUrl:url,duplicate:true});done++;bulkMessage('Analisando '+done+' de '+urls.length+'...');bulkRender();continue}
  try{
   const response=await fetch('/api/resolve',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({url})});
   const data=await response.json();
   pendingBulk.push({...data,affiliateUrl:url,duplicate:false,ok:data.ok===true});
  }catch{pendingBulk.push({affiliateUrl:url,error:'Não foi possível consultar o serviço.',ok:false})}
  done++;bulkMessage('Analisando '+done+' de '+urls.length+' links...');bulkRender();
 }
 $('#analyzeBulk').disabled=false;
 const found=pendingBulk.filter(p=>p.ok&&!p.duplicate).length;
 const duplicates=pendingBulk.filter(p=>p.duplicate).length;
 const failed=pendingBulk.filter(p=>!p.ok&&!p.duplicate).length;
 bulkMessage('Concluído: '+found+' identificado(s), '+duplicates+' duplicado(s), '+failed+' sem identificação.');
 bulkRender();
});
$('#importBulk').addEventListener('click',()=>{
 const additions=pendingBulk.filter(p=>p.ok&&!p.duplicate).map((p,i)=>({
  id:'ml-bulk-'+Date.now()+'-'+i+'-'+Math.random().toString(36).slice(2,7),
  name:p.title,category:CATEGORIES.includes(p.category)?p.category:'Outros',
  price:p.price>0?p.price:0,image:p.image||'',
  description:(p.price>0?'Preço observado na análise; ':'Preço não identificado; confirme na loja. ')+(p.needsReview?'Confira imagem e informações na página do vendedor.':'Confira disponibilidade e condições na loja.'),
  affiliateUrl:p.affiliateUrl,featured:false
 }));
 const fresh=additions.filter(p=>!products.some(old=>old.affiliateUrl===p.affiliateUrl));
 if(!fresh.length){bulkMessage('Nenhum produto novo para adicionar.');return}
 products=[...fresh,...products];
 if(save()){
  bulkMessage(fresh.length+' produto(s) adicionado(s) neste navegador.');
  pendingBulk=[];bulkRender();$('#bulkLinks').value='';
  toast(fresh.length+' produto(s) importado(s).');
 }
});
$('#clearBulk').addEventListener('click',()=>{$('#bulkLinks').value='';pendingBulk=[];bulkRender();bulkMessage('')});

