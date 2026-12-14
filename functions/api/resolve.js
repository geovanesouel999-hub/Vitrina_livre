const ALLOWED = new Set(["meli.la","mercadolivre.com.br","www.mercadolivre.com.br","produto.mercadolivre.com.br"]);
const json = (data, status=200) => new Response(JSON.stringify(data), {status, headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store"}});
function meta(html, key, attr="property") {
  const escaped=key.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");
  const patterns=[
    new RegExp('<meta[^>]+(?:'+attr+'|name)=["\\']'+escaped+'["\\'][^>]+content=["\\']([^"\\']*)["\\']','i'),
    new RegExp('<meta[^>]+content=["\\']([^"\\']*)["\\'][^>]+(?:'+attr+'|name)=["\\']'+escaped+'["\\']','i')
  ];
  for(const p of patterns){const m=html.match(p);if(m)return decode(m[1]);}
  return "";
}
function decode(s){return String(s||"").replace(/&amp;/g,"&").replace(/&quot;/g,'"').replace(/&#39;|&apos;/g,"'").replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/&#(\d+);/g,(_,n)=>String.fromCharCode(Number(n))).trim();}
function categoryOf(t){
 const s=t.toLowerCase();
 if(/fone|celular|smartphone|notebook|computador|tablet|teclado|mouse|monitor|câmera|camera|tv|televis|eletrôn|eletron|carregador/.test(s))return "Tecnologia";
 if(/limp|cozinha|panela|casa|organizador|decora|lumin|sofá|sofa|cama|banheiro|aspirador|vaporizador/.test(s))return "Casa";
 if(/relógio|relogio|camisa|calça|calca|vestido|sapato|tênis|tenis|bolsa|mochila|óculos|oculos/.test(s))return "Moda";
 if(/creme|perfume|maquiagem|beleza|shampoo|skin|cabelo/.test(s))return "Beleza";
 if(/bola|bicicleta|fitness|academia|esporte|halter|corrida/.test(s))return "Esportes";
 if(/curso|aula|treinamento|ebook|livro digital/.test(s))return "Cursos";
 if(/game|jogo|console|playstation|xbox|nintendo/.test(s))return "Games";
 return "Outros";
}
export async function onRequestPost({request}) {
 let body;
 try{body=await request.json()}catch{return json({error:"JSON inválido."},400)}
 const raw=String(body?.url||"").trim();
 if(!raw||raw.length>2048)return json({error:"Link ausente ou muito longo."},400);
 let target;
 try{target=new URL(raw)}catch{return json({error:"URL inválida."},400)}
 if(target.protocol!=="https:"||!ALLOWED.has(target.hostname))return json({error:"Use um link HTTPS do Mercado Livre."},400);
 try{
  const response=await fetch(target.href,{redirect:"follow",headers:{"accept":"text/html,application/xhtml+xml","user-agent":"Mozilla/5.0 (compatible; VitrineLivre/1.0)"}});
  const finalUrl=new URL(response.url);
  if(!ALLOWED.has(finalUrl.hostname))return json({error:"O link redirecionou para um domínio não permitido."},400);
  if(!response.ok)return json({error:"A loja não permitiu consultar esta página ("+response.status+")."} ,200);
  const html=(await response.text()).slice(0,1800000);
  const title=meta(html,"og:title")||meta(html,"twitter:title")||decode((html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)||[])[1]||"");
  let image=meta(html,"og:image")||meta(html,"twitter:image");
  let priceRaw=meta(html,"product:price:amount")||meta(html,"og:price:amount");
  if(!priceRaw){
   const m=html.match(/"price"\s*:\s*"?([0-9]+(?:[.,][0-9]{1,2})?)"?/i);
   if(m)priceRaw=m[1];
  }
  const price=Number(String(priceRaw).replace(",","."));
  if(image){try{const u=new URL(image,finalUrl);image=/\.mlstatic\.com$/.test(u.hostname)||u.hostname==="http2.mlstatic.com"?u.href:""}catch{image=""}}
  const cleanTitle=title.replace(/\s*[|–-]\s*Mercado Livre.*$/i,"").trim().slice(0,120);
  const usable=cleanTitle.length>=5&&!/mercado livre|página inicial|ofertas e promoções/i.test(cleanTitle);
  return json({ok:usable,title:usable?cleanTitle:"",price:Number.isFinite(price)&&price>0?price:0,image,category:categoryOf(cleanTitle),affiliateUrl:raw,finalUrl:finalUrl.href,needsReview:!usable||!(Number.isFinite(price)&&price>0)||!image,error:usable?"":"Não foi possível identificar um produto individual nesta página."});
 }catch(e){return json({error:"Falha ao consultar a página. Tente novamente ou revise o link manualmente."},200)}
}
