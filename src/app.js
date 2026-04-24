const MESES_NOMES = ['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'];
const CORES_METAS = ['#c8f567','#67b8f5','#f56767','#f5c867','#a167f5','#67f5a0','#f567b8'];
const CATS_PADRAO = [
  {nome:'Alimentação', cor:'#67f5a0', tipo:'Despesa'},
  {nome:'Transporte',  cor:'#67b8f5', tipo:'Despesa'},
  {nome:'Lazer',       cor:'#f5c867', tipo:'Despesa'},
  {nome:'Saúde',       cor:'#f567b8', tipo:'Despesa'},
  {nome:'Moradia',     cor:'#c8f567', tipo:'Despesa'},
  {nome:'Educação',    cor:'#a167f5', tipo:'Despesa'},
  {nome:'Salário',     cor:'#67f5a0', tipo:'Receita'},
  {nome:'Freelance',   cor:'#67f5e8', tipo:'Receita'},
  {nome:'Investimento',cor:'#f5a067', tipo:'Receita'},
  {nome:'Outros',      cor:'#888888', tipo:'Despesa'},
];

let viewMes = new Date().getMonth();
let viewAno = new Date().getFullYear();
let txs = [];
let metas = [];
let cats = [];
let filtroExtrato = 'todos';
let tipoNova = 'Despesa';
let tipoEditar = 'Despesa';
let metaCorSelecionada = CORES_METAS[0];
let catCorSelecionada = CORES_METAS[0];
let csvDados = [];
let rvChartInst, catChartInst;

// ---- STORAGE ----
async function carregarDados() {
  try {
    const t = await window.db.get('transacoes');
    const m = await window.db.get('metas');
    const c = await window.db.get('categorias');
    txs   = t ? JSON.parse(t) : dadosDemo();
    metas = m ? JSON.parse(m) : [];
    cats  = c ? JSON.parse(c) : [...CATS_PADRAO];
  } catch(e) {
    txs = dadosDemo(); metas = []; cats = [...CATS_PADRAO];
  }
}
async function salvarTxs()   { try { await window.db.set('transacoes', JSON.stringify(txs));   } catch(e){} }
async function salvarMetas() { try { await window.db.set('metas',      JSON.stringify(metas)); } catch(e){} }
async function salvarCats()  { try { await window.db.set('categorias', JSON.stringify(cats));  } catch(e){} }

function dadosDemo() {
  const hoje = new Date(), ano = hoje.getFullYear();
  const mes  = String(hoje.getMonth()+1).padStart(2,'0');
  const mesA = String(((hoje.getMonth()-1+12)%12)+1).padStart(2,'0');
  const anoA = hoje.getMonth()===0 ? ano-1 : ano;
  return [
    {id:uid(),data:`${ano}-${mes}-01`,desc:'Salário',cat:'Salário',tipo:'Receita',val:5500,nota:''},
    {id:uid(),data:`${ano}-${mes}-02`,desc:'Aluguel',cat:'Moradia',tipo:'Despesa',val:1400,nota:''},
    {id:uid(),data:`${ano}-${mes}-05`,desc:'Supermercado',cat:'Alimentação',tipo:'Despesa',val:380,nota:''},
    {id:uid(),data:`${ano}-${mes}-08`,desc:'Uber',cat:'Transporte',tipo:'Despesa',val:95,nota:''},
    {id:uid(),data:`${ano}-${mes}-10`,desc:'Academia',cat:'Saúde',tipo:'Despesa',val:120,nota:''},
    {id:uid(),data:`${ano}-${mes}-12`,desc:'Netflix',cat:'Lazer',tipo:'Despesa',val:47,nota:''},
    {id:uid(),data:`${ano}-${mes}-15`,desc:'Freelance design',cat:'Freelance',tipo:'Receita',val:1200,nota:''},
    {id:uid(),data:`${ano}-${mes}-18`,desc:'Restaurante',cat:'Alimentação',tipo:'Despesa',val:110,nota:''},
    {id:uid(),data:`${ano}-${mes}-20`,desc:'Farmácia',cat:'Saúde',tipo:'Despesa',val:65,nota:''},
    {id:uid(),data:`${ano}-${mes}-22`,desc:'Curso online',cat:'Educação',tipo:'Despesa',val:197,nota:''},
    {id:uid(),data:`${anoA}-${mesA}-01`,desc:'Salário',cat:'Salário',tipo:'Receita',val:5500,nota:''},
    {id:uid(),data:`${anoA}-${mesA}-03`,desc:'Aluguel',cat:'Moradia',tipo:'Despesa',val:1400,nota:''},
    {id:uid(),data:`${anoA}-${mesA}-07`,desc:'Supermercado',cat:'Alimentação',tipo:'Despesa',val:290,nota:''},
    {id:uid(),data:`${anoA}-${mesA}-14`,desc:'Consulta médica',cat:'Saúde',tipo:'Despesa',val:250,nota:''},
    {id:uid(),data:`${anoA}-${mesA}-20`,desc:'Freelance',cat:'Freelance',tipo:'Receita',val:800,nota:''},
  ];
}
function uid() { return Date.now().toString(36)+Math.random().toString(36).slice(2); }

// ---- HELPERS ----
function fmt(v) { return 'R$ '+Number(v).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2}); }
function fmtData(s) { return s.split('-').reverse().join('/'); }
function corDaCat(nome) { return (cats.find(c=>c.nome===nome)||{cor:'#888'}).cor; }
function txMes() {
  return txs.filter(t => { const d=new Date(t.data); return d.getMonth()===viewMes&&d.getFullYear()===viewAno; });
}

// Popula select com TODAS as categorias (usado ao abrir editar com cat já definida)
function populateSelect(id, selected='') {
  const el = document.getElementById(id);
  if (!el) return;
  el.innerHTML = cats.map(c=>`<option value="${c.nome}" ${c.nome===selected?'selected':''}>${c.nome}</option>`).join('');
}

// Popula select filtrando por tipo
function populateSelectTipo(id, tipo, selected='') {
  const el = document.getElementById(id);
  if (!el) return;
  const filtradas = cats.filter(c => c.tipo === tipo);
  el.innerHTML = filtradas.map(c=>`<option value="${c.nome}" ${c.nome===selected?'selected':''}>${c.nome}</option>`).join('');
}

// ---- NAVEGAÇÃO ----
document.querySelectorAll('.nav-item').forEach(item => {
  item.addEventListener('click', () => {
    document.querySelectorAll('.nav-item').forEach(i=>i.classList.remove('active'));
    document.querySelectorAll('.page').forEach(p=>p.classList.remove('active'));
    item.classList.add('active');
    document.getElementById('page-'+item.dataset.page).classList.add('active');
    if(item.dataset.page==='dashboard')  renderDashboard();
    if(item.dataset.page==='extrato')    renderExtrato();
    if(item.dataset.page==='metas')      renderMetas();
    if(item.dataset.page==='categorias') renderCategorias();
    if(item.dataset.page==='nova')       populateSelectTipo('f-cat', tipoNova);
  });
});

// ---- MES ----
function atualizarMesLabel() {
  const txt = MESES_NOMES[viewMes]+' '+viewAno;
  document.getElementById('mes-label').textContent = txt;
  document.getElementById('dash-periodo').textContent = txt;
}
document.getElementById('mes-prev').onclick = () => { viewMes--; if(viewMes<0){viewMes=11;viewAno--;} atualizarMesLabel(); renderAll(); };
document.getElementById('mes-next').onclick = () => { viewMes++; if(viewMes>11){viewMes=0;viewAno++;} atualizarMesLabel(); renderAll(); };

// ---- DASHBOARD ----
function renderDashboard() {
  const lista = txMes();
  const rec  = lista.filter(t=>t.tipo==='Receita').reduce((s,t)=>s+Number(t.val),0);
  const desp = lista.filter(t=>t.tipo==='Despesa').reduce((s,t)=>s+Number(t.val),0);
  const saldo = rec-desp;
  const taxa = rec>0?Math.round((desp/rec)*100):0;
  document.getElementById('cards-resumo').innerHTML = `
    <div class="metric-card accent"><div class="mlabel">Saldo do mês</div><div class="mval">${fmt(saldo)}</div><div class="msub">${saldo>=0?'positivo':'negativo'}</div></div>
    <div class="metric-card"><div class="mlabel">Receitas</div><div class="mval pos">${fmt(rec)}</div><div class="msub">${lista.filter(t=>t.tipo==='Receita').length} lançamentos</div></div>
    <div class="metric-card"><div class="mlabel">Despesas</div><div class="mval neg">${fmt(desp)}</div><div class="msub">${lista.filter(t=>t.tipo==='Despesa').length} lançamentos</div></div>
    <div class="metric-card"><div class="mlabel">Taxa de gasto</div><div class="mval">${taxa}%</div><div class="msub">da receita</div></div>`;
  renderRvChart(); renderCatChart();
}

function getUltimosMeses(n) {
  const r=[];
  for(let i=n-1;i>=0;i--){let m=viewMes-i,a=viewAno;while(m<0){m+=12;a--;}r.push({mes:m,ano:a,label:MESES_NOMES[m]});}
  return r;
}

function renderRvChart() {
  const meses=getUltimosMeses(6);
  const recs =meses.map(({mes,ano})=>txs.filter(t=>{const d=new Date(t.data);return d.getMonth()===mes&&d.getFullYear()===ano&&t.tipo==='Receita';}).reduce((s,t)=>s+Number(t.val),0));
  const desps=meses.map(({mes,ano})=>txs.filter(t=>{const d=new Date(t.data);return d.getMonth()===mes&&d.getFullYear()===ano&&t.tipo==='Despesa';}).reduce((s,t)=>s+Number(t.val),0));
  if(rvChartInst) rvChartInst.destroy();
  rvChartInst=new Chart(document.getElementById('rvChart'),{
    type:'bar',
    data:{labels:meses.map(m=>m.label),datasets:[
      {label:'Receitas',data:recs,backgroundColor:'rgba(103,245,160,0.7)',borderRadius:4},
      {label:'Despesas',data:desps,backgroundColor:'rgba(245,103,103,0.7)',borderRadius:4}]},
    options:{responsive:true,maintainAspectRatio:false,
      plugins:{legend:{display:false},tooltip:{callbacks:{label:ctx=>' '+fmt(ctx.raw)}}},
      scales:{x:{grid:{color:'rgba(255,255,255,0.04)'},ticks:{color:'#666',font:{size:11,family:'DM Mono'}},border:{display:false}},
              y:{grid:{color:'rgba(255,255,255,0.04)'},ticks:{color:'#666',font:{size:11,family:'DM Mono'},callback:v=>'R$'+Math.round(v/1000)+'k'},border:{display:false}}}}});
}

function renderCatChart() {
  const lista=txMes().filter(t=>t.tipo==='Despesa');
  const agrup={};
  lista.forEach(t=>{agrup[t.cat]=(agrup[t.cat]||0)+Number(t.val);});
  const total=Object.values(agrup).reduce((a,b)=>a+b,0)||1;
  const entries=Object.entries(agrup).filter(([,v])=>v>0);
  document.getElementById('cat-legend').innerHTML=entries.map(([c,v])=>`
    <div class="legend-item"><div class="legend-dot" style="background:${corDaCat(c)}"></div>${c} ${Math.round((v/total)*100)}%</div>`).join('');
  if(catChartInst) catChartInst.destroy();
  catChartInst=new Chart(document.getElementById('catChart'),{
    type:'doughnut',
    data:{labels:entries.map(([c])=>c),datasets:[{data:entries.map(([,v])=>v),backgroundColor:entries.map(([c])=>corDaCat(c)),borderWidth:0,hoverOffset:4}]},
    options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false},tooltip:{callbacks:{label:ctx=>' '+fmt(ctx.raw)}}},cutout:'65%'}});
}

// ---- EXTRATO ----
function renderExtrato() {
  const lista = filtroExtrato==='todos'?[...txs]:txs.filter(t=>t.tipo===filtroExtrato);
  const sorted = lista.sort((a,b)=>b.data.localeCompare(a.data));
  document.getElementById('extrato-empty').style.display = sorted.length?'none':'block';
  document.getElementById('tbody-extrato').innerHTML = sorted.map(t=>`
    <tr>
      <td>${fmtData(t.data)}</td>
      <td style="color:#f0f0f0">${t.desc}</td>
      <td><span class="cat-dot" style="background:${corDaCat(t.cat)}"></span>${t.cat}</td>
      <td><span class="badge ${t.tipo==='Receita'?'r':'d'}">${t.tipo}</span></td>
      <td class="right ${t.tipo==='Receita'?'pos':'neg'}">${fmt(t.val)}</td>
      <td style="white-space:nowrap">
        <button class="btn-edit" onclick="abrirEditar('${t.id}')">✎</button>
        <button class="btn-del"  onclick="confirmarDeletar('${t.id}','${t.desc.replace(/'/g,"\\'")}')">×</button>
      </td>
    </tr>`).join('');
  document.querySelectorAll('.ftab').forEach(b=>{
    b.classList.toggle('active',b.dataset.f===filtroExtrato);
    b.onclick=()=>{filtroExtrato=b.dataset.f;renderExtrato();};
  });
}

// ---- CONFIRMAR DELETAR ----
function confirmarDeletar(id, desc) {
  document.getElementById('confirm-title').textContent = 'Deletar transação';
  document.getElementById('confirm-msg').textContent = `Tem certeza que deseja deletar "${desc}"? Esta ação não pode ser desfeita.`;
  document.getElementById('confirm-btn').onclick = () => { deletarTx(id); fecharModal('modal-confirm'); };
  document.getElementById('modal-confirm').style.display='flex';
}
function deletarTx(id) {
  txs=txs.filter(t=>t.id!==id);
  salvarTxs(); renderExtrato(); renderDashboard();
  toast('Transação removida');
}

// ---- EDITAR TRANSAÇÃO ----
function abrirEditar(id) {
  const t = txs.find(x=>x.id===id);
  if(!t) return;
  document.getElementById('e-id').value   = t.id;
  document.getElementById('e-desc').value = t.desc;
  document.getElementById('e-val').value  = t.val;
  document.getElementById('e-data').value = t.data;
  document.getElementById('e-nota').value = t.nota||'';
  // Popula com todas as cats e seleciona a atual
  populateSelect('e-cat', t.cat);
  setTipoEditar(t.tipo, t.cat);
  document.getElementById('modal-editar').style.display='flex';
}

function setTipoEditar(t, catAtual='') {
  tipoEditar = t;
  document.getElementById('e-tipo-desp').classList.toggle('active', t==='Despesa');
  document.getElementById('e-tipo-rec').classList.toggle('active', t==='Receita');
  // Filtra categorias pelo tipo e mantém seleção atual se existir
  populateSelectTipo('e-cat', t, catAtual);
}

function salvarEdicao() {
  const id   = document.getElementById('e-id').value;
  const desc = document.getElementById('e-desc').value.trim();
  const val  = parseFloat(document.getElementById('e-val').value);
  const cat  = document.getElementById('e-cat').value;
  const data = document.getElementById('e-data').value;
  const nota = document.getElementById('e-nota').value.trim();
  if(!desc||isNaN(val)||val<=0||!data){toast('Preencha todos os campos');return;}
  const idx = txs.findIndex(t=>t.id===id);
  if(idx===-1) return;
  txs[idx]={...txs[idx],desc,val,cat,tipo:tipoEditar,data,nota};
  salvarTxs(); fecharModal('modal-editar'); renderExtrato(); renderDashboard();
  toast('Transação atualizada!');
}

// ---- NOVA TRANSAÇÃO ----
function setTipo(t) {
  tipoNova = t;
  document.getElementById('tipo-desp').classList.toggle('active', t==='Despesa');
  document.getElementById('tipo-rec').classList.toggle('active', t==='Receita');
  // Filtra categorias pelo tipo selecionado
  populateSelectTipo('f-cat', t);
}

function salvarTx(){
  const desc=document.getElementById('f-desc').value.trim();
  const val=parseFloat(document.getElementById('f-val').value);
  const cat=document.getElementById('f-cat').value;
  const data=document.getElementById('f-data').value;
  const nota=document.getElementById('f-nota').value.trim();
  if(!desc||isNaN(val)||val<=0||!data){
    document.getElementById('form-feedback').style.color='var(--red)';
    document.getElementById('form-feedback').textContent='Preencha descrição, valor e data.';return;
  }
  txs.push({id:uid(),data,desc,cat,tipo:tipoNova,val,nota});
  salvarTxs();
  document.getElementById('f-desc').value='';
  document.getElementById('f-val').value='';
  document.getElementById('f-nota').value='';
  document.getElementById('form-feedback').style.color='var(--green)';
  document.getElementById('form-feedback').textContent='Transação salva com sucesso!';
  setTimeout(()=>{document.getElementById('form-feedback').textContent='';},3000);
  toast('Transação salva!');
}

// ---- METAS ----
function renderMetas() {
  document.getElementById('metas-empty').style.display=metas.length?'none':'block';
  document.getElementById('metas-grid').innerHTML=metas.map((m,i)=>{
    const pct=Math.min(100,Math.round((m.atual/m.total)*100));
    return`<div class="meta-card">
      <button class="meta-del" onclick="confirmarDeletarMeta(${i})">×</button>
      <div class="meta-nome">${m.nome}</div>
      <div class="meta-vals"><span>${fmt(m.atual)}</span><span>${fmt(m.total)}</span></div>
      <div class="meta-bar"><div class="meta-fill" style="width:${pct}%;background:${m.cor}"></div></div>
      <div class="meta-pct">${pct}% concluído</div>
      <div class="meta-update">
        <input type="number" id="mu-${i}" placeholder="Atualizar valor atual" min="0" step="0.01"/>
        <button onclick="atualizarMeta(${i})">Salvar</button>
      </div></div>`;}).join('');
}
function confirmarDeletarMeta(i) {
  document.getElementById('confirm-title').textContent='Deletar meta';
  document.getElementById('confirm-msg').textContent=`Deletar a meta "${metas[i].nome}"?`;
  document.getElementById('confirm-btn').onclick=()=>{deletarMeta(i);fecharModal('modal-confirm');};
  document.getElementById('modal-confirm').style.display='flex';
}
function abrirModalMeta() {
  document.getElementById('m-nome').value='';
  document.getElementById('m-atual').value='';
  document.getElementById('m-total').value='';
  metaCorSelecionada=CORES_METAS[0];
  document.getElementById('color-picker').innerHTML=CORES_METAS.map(c=>`
    <div class="color-swatch ${c===metaCorSelecionada?'selected':''}" style="background:${c}" onclick="selecionarCorMeta('${c}')"></div>`).join('');
  document.getElementById('modal-meta').style.display='flex';
}
function selecionarCorMeta(cor){metaCorSelecionada=cor;document.querySelectorAll('#color-picker .color-swatch').forEach(s=>s.classList.toggle('selected',s.style.background===cor||s.style.backgroundColor===cor));}
function salvarMeta(){
  const nome=document.getElementById('m-nome').value.trim();
  const atual=parseFloat(document.getElementById('m-atual').value)||0;
  const total=parseFloat(document.getElementById('m-total').value);
  if(!nome||!total||total<=0){toast('Preencha todos os campos');return;}
  metas.push({nome,atual,total,cor:metaCorSelecionada});
  salvarMetas();fecharModal('modal-meta');renderMetas();toast('Meta criada!');
}
function deletarMeta(i){metas.splice(i,1);salvarMetas();renderMetas();toast('Meta removida');}
function atualizarMeta(i){
  const v=parseFloat(document.getElementById('mu-'+i).value);
  if(isNaN(v)||v<0)return;
  metas[i].atual=v;salvarMetas();renderMetas();toast('Meta atualizada!');
}

// ---- CATEGORIAS ----
function renderCategorias() {
  document.getElementById('tbody-cats').innerHTML=cats.map((c,i)=>`
    <tr>
      <td><span style="background:${c.cor};width:16px;height:16px;border-radius:4px;display:inline-block"></span></td>
      <td style="color:#f0f0f0;font-weight:500">${c.nome}</td>
      <td><span class="badge ${c.tipo==='Receita'?'r':'d'}">${c.tipo}</span></td>
      <td>${i>=CATS_PADRAO.length?`<button class="btn-del" onclick="confirmarDeletarCat(${i})">×</button>`:'<span style="color:var(--text3);font-size:11px">padrão</span>'}</td>
    </tr>`).join('');
}
function abrirModalCategoria() {
  document.getElementById('c-nome').value='';
  catCorSelecionada=CORES_METAS[0];
  document.getElementById('color-picker-cat').innerHTML=CORES_METAS.map(c=>`
    <div class="color-swatch ${c===catCorSelecionada?'selected':''}" style="background:${c}" onclick="selecionarCorCat('${c}')"></div>`).join('');
  document.getElementById('modal-cat').style.display='flex';
}
function selecionarCorCat(cor){catCorSelecionada=cor;document.querySelectorAll('#color-picker-cat .color-swatch').forEach(s=>s.classList.toggle('selected',s.style.background===cor||s.style.backgroundColor===cor));}
function salvarCategoria(){
  const nome=document.getElementById('c-nome').value.trim();
  const tipo=document.getElementById('c-tipo').value;
  if(!nome){toast('Digite um nome');return;}
  if(cats.find(c=>c.nome.toLowerCase()===nome.toLowerCase())){toast('Categoria já existe');return;}
  cats.push({nome,cor:catCorSelecionada,tipo});
  salvarCats();fecharModal('modal-cat');renderCategorias();
  populateSelectTipo('f-cat', tipoNova);
  toast('Categoria criada!');
}
function confirmarDeletarCat(i){
  document.getElementById('confirm-title').textContent='Deletar categoria';
  document.getElementById('confirm-msg').textContent=`Deletar a categoria "${cats[i].nome}"? Transações existentes não serão afetadas.`;
  document.getElementById('confirm-btn').onclick=()=>{cats.splice(i,1);salvarCats();renderCategorias();fecharModal('modal-confirm');toast('Categoria removida');};
  document.getElementById('modal-confirm').style.display='flex';
}

// ---- IMPORTAR CSV ----
async function selecionarCSV() {
  const conteudo = await window.db.abrirCSV();
  if(!conteudo) return;
  processarCSV(conteudo);
}
function processarCSV(texto) {
  const linhas = texto.trim().split('\n').map(l=>l.trim()).filter(Boolean);
  if(linhas.length<2){toast('CSV vazio ou inválido');return;}
  const header = linhas[0].toLowerCase().replace(/['"]/g,'').split(/[;,]/);
  const idxData = header.findIndex(h=>h.includes('data')||h.includes('date'));
  const idxDesc = header.findIndex(h=>h.includes('desc')||h.includes('nome')||h.includes('historico')||h.includes('lancamento'));
  const idxVal  = header.findIndex(h=>h.includes('valor')||h.includes('value')||h.includes('quantia'));
  const idxTipo = header.findIndex(h=>h.includes('tipo')||h.includes('type'));
  const idxCat  = header.findIndex(h=>h.includes('cat'));
  csvDados = [];
  for(let i=1;i<linhas.length;i++){
    const cols = linhas[i].replace(/['"]/g,'').split(/[;,]/);
    let dataRaw = idxData>=0 ? cols[idxData]?.trim() : '';
    let data = '';
    if(dataRaw) {
      if(/^\d{2}\/\d{2}\/\d{4}$/.test(dataRaw)) data=dataRaw.split('/').reverse().join('-');
      else if(/^\d{4}-\d{2}-\d{2}$/.test(dataRaw)) data=dataRaw;
      else data=new Date().toISOString().slice(0,10);
    }
    const desc = idxDesc>=0 ? (cols[idxDesc]?.trim()||'Importado') : 'Importado';
    let val = idxVal>=0 ? parseFloat((cols[idxVal]?.trim()||'0').replace(',','.')) : 0;
    if(isNaN(val)) val=0;
    const tipo = idxTipo>=0 ? (cols[idxTipo]?.trim()||'Despesa') : 'Despesa';
    const cat  = idxCat>=0  ? (cols[idxCat]?.trim()||'Outros')   : 'Outros';
    const ok   = !!data && !!desc && val>0;
    csvDados.push({data,desc,val:Math.abs(val),tipo,cat,ok});
  }
  const validos=csvDados.filter(r=>r.ok).length;
  document.getElementById('csv-info').textContent=`${csvDados.length} linhas encontradas — ${validos} válidas para importar`;
  document.getElementById('csv-tbody').innerHTML=csvDados.map(r=>`
    <tr>
      <td>${r.data?fmtData(r.data):'—'}</td>
      <td style="color:#f0f0f0">${r.desc}</td>
      <td>${r.cat}</td>
      <td><span class="badge ${r.tipo==='Receita'?'r':'d'}">${r.tipo}</span></td>
      <td class="right">${fmt(r.val)}</td>
      <td>${r.ok?'<span class="status-ok">✓ ok</span>':'<span class="status-err">✗ inválido</span>'}</td>
    </tr>`).join('');
  document.getElementById('csv-preview').style.display='block';
}
function confirmarImportacao() {
  const validos=csvDados.filter(r=>r.ok);
  if(!validos.length){toast('Nenhuma linha válida');return;}
  validos.forEach(r=>txs.push({id:uid(),data:r.data,desc:r.desc,cat:r.cat,tipo:r.tipo,val:r.val,nota:'Importado via CSV'}));
  salvarTxs();limparCSV();renderDashboard();
  toast(`${validos.length} transações importadas!`);
}
function limparCSV(){csvDados=[];document.getElementById('csv-preview').style.display='none';}

document.addEventListener('DOMContentLoaded',()=>{
  const drop=document.getElementById('csv-drop');
  if(!drop) return;
  drop.addEventListener('dragover',e=>{e.preventDefault();drop.classList.add('drag-over');});
  drop.addEventListener('dragleave',()=>drop.classList.remove('drag-over'));
  drop.addEventListener('drop',e=>{
    e.preventDefault();drop.classList.remove('drag-over');
    const file=e.dataTransfer.files[0];
    if(!file||!file.name.endsWith('.csv')){toast('Selecione um arquivo .csv');return;}
    const reader=new FileReader();
    reader.onload=ev=>processarCSV(ev.target.result);
    reader.readAsText(file,'utf-8');
  });
});

// ---- BACKUP MANUAL ----
async function fazerBackupManual(){
  await window.db.backup();
  toast('Backup realizado com sucesso!');
}

// ---- MODAIS ----
function fecharModal(id){document.getElementById(id).style.display='none';}
function fecharModalSe(e,id){if(e.target===document.getElementById(id))fecharModal(id);}

// ---- PDF ----
function gerarPDF() {
  if(!window.jspdf){toast('jsPDF não carregado, verifique sua conexão');return;}
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ orientation:'portrait', unit:'mm', format:'a4' });
  const lista=txMes();
  const rec =lista.filter(t=>t.tipo==='Receita').reduce((s,t)=>s+Number(t.val),0);
  const desp=lista.filter(t=>t.tipo==='Despesa').reduce((s,t)=>s+Number(t.val),0);
  const saldo=rec-desp, taxa=rec>0?Math.round((desp/rec)*100):0;
  const W=210; let y=0;

  doc.setFillColor(15,15,15); doc.rect(0,0,W,32,'F');
  doc.setFillColor(200,245,103); doc.roundedRect(14,8,16,16,3,3,'F');
  doc.setTextColor(15,15,15); doc.setFontSize(14); doc.setFont('helvetica','bold'); doc.text('F',19.5,19);
  doc.setTextColor(240,240,240); doc.setFontSize(16); doc.text('Financy',34,19);
  doc.setFontSize(9); doc.setFont('helvetica','normal');
  doc.setTextColor(150,150,150); doc.text('Relatório Financeiro — '+MESES_NOMES[viewMes]+' '+viewAno,34,25.5);
  doc.setTextColor(120,120,120); doc.text('Gerado em '+new Date().toLocaleDateString('pt-BR'),W-14,19,{align:'right'});
  y=42;

  doc.setTextColor(30,30,30); doc.setFontSize(11); doc.setFont('helvetica','bold'); doc.text('Resumo do mês',14,y); y+=6;
  const cards=[{label:'Saldo',val:fmt(saldo),cor:saldo>=0?[29,158,117]:[216,90,48]},{label:'Receitas',val:fmt(rec),cor:[29,158,117]},{label:'Despesas',val:fmt(desp),cor:[216,90,48]},{label:'Taxa de gasto',val:taxa+'%',cor:[80,80,80]}];
  const cw=(W-28-9)/4;
  cards.forEach((c,i)=>{
    const x=14+i*(cw+3);
    doc.setFillColor(245,245,245); doc.roundedRect(x,y,cw,20,2,2,'F');
    doc.setFontSize(7.5); doc.setFont('helvetica','normal'); doc.setTextColor(120,120,120); doc.text(c.label.toUpperCase(),x+4,y+7);
    doc.setFontSize(10); doc.setFont('helvetica','bold'); doc.setTextColor(...c.cor); doc.text(c.val,x+4,y+15);
  });
  y+=28;

  doc.setTextColor(30,30,30); doc.setFontSize(11); doc.setFont('helvetica','bold'); doc.text('Extrato de transações',14,y); y+=4;
  const sorted=[...lista].sort((a,b)=>b.data.localeCompare(a.data));
  doc.autoTable({startY:y,margin:{left:14,right:14},
    head:[['Data','Descrição','Categoria','Tipo','Valor']],
    body:sorted.map(t=>[fmtData(t.data),t.desc,t.cat,t.tipo,fmt(t.val)]),
    headStyles:{fillColor:[15,15,15],textColor:[200,245,103],fontStyle:'bold',fontSize:8.5},
    bodyStyles:{fontSize:8,textColor:[40,40,40]},
    alternateRowStyles:{fillColor:[248,248,248]},
    columnStyles:{0:{cellWidth:22},2:{cellWidth:28},3:{cellWidth:22},4:{cellWidth:32,halign:'right'}},
    didParseCell:(data)=>{
      if(data.section==='body'&&data.column.index===3){data.cell.styles.textColor=data.cell.raw==='Receita'?[29,158,117]:[216,90,48];data.cell.styles.fontStyle='bold';}
      if(data.section==='body'&&data.column.index===4){const tipo=data.row.raw[3];data.cell.styles.textColor=tipo==='Receita'?[29,158,117]:[216,90,48];data.cell.styles.fontStyle='bold';}
    }});
  y=doc.lastAutoTable.finalY+10;

  if(metas.length>0){
    if(y>240){doc.addPage();y=20;}
    doc.setTextColor(30,30,30);doc.setFontSize(11);doc.setFont('helvetica','bold');doc.text('Metas financeiras',14,y);y+=6;
    metas.forEach(m=>{
      if(y>270){doc.addPage();y=20;}
      const pct=Math.min(100,Math.round((m.atual/m.total)*100)),barW=W-28;
      doc.setFontSize(9);doc.setFont('helvetica','bold');doc.setTextColor(40,40,40);doc.text(m.nome,14,y);
      doc.setFont('helvetica','normal');doc.setTextColor(120,120,120);doc.text(`${fmt(m.atual)} / ${fmt(m.total)} (${pct}%)`,W-14,y,{align:'right'});y+=3;
      doc.setFillColor(230,230,230);doc.roundedRect(14,y,barW,4,2,2,'F');
      const hex=m.cor.replace('#','');
      doc.setFillColor(parseInt(hex.slice(0,2),16),parseInt(hex.slice(2,4),16),parseInt(hex.slice(4,6),16));
      doc.roundedRect(14,y,Math.max(2,barW*(pct/100)),4,2,2,'F');y+=10;
    });
  }

  const pages=doc.internal.getNumberOfPages();
  for(let i=1;i<=pages;i++){doc.setPage(i);doc.setFontSize(7.5);doc.setTextColor(180,180,180);doc.text('Financy — Relatório gerado automaticamente',14,292);doc.text(`Página ${i} de ${pages}`,W-14,292,{align:'right'});}
  doc.save(`Financy_Relatorio_${MESES_NOMES[viewMes]}_${viewAno}.pdf`);
  toast('PDF exportado com sucesso!');
}

// ---- TOAST ----
function toast(msg){
  const t=document.getElementById('toast');t.textContent=msg;t.classList.add('show');
  setTimeout(()=>t.classList.remove('show'),2500);
}

// ---- INIT ----
function renderAll(){renderDashboard();renderExtrato();renderMetas();}

(async function init(){
  document.getElementById('f-data').value=new Date().toISOString().slice(0,10);
  atualizarMesLabel();
  await carregarDados();
  populateSelectTipo('f-cat', tipoNova);
  renderAll();
})();