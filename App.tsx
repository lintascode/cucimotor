import React, { useEffect, useMemo, useState } from 'react';
import { Menu, X, Plus, Trash2, Edit3, Download, FileText, Users, Wallet, TrendingUp, ChevronRight, Receipt, Settings, ClipboardList, Package, ShieldCheck, Car, Sparkles, Banknote, QrCode, CreditCard, AlertTriangle, CheckCircle2, LogOut, Store, UserRound, Printer, ArrowLeft, Filter, ReceiptText, LayoutDashboard, Calculator, Tag, RefreshCw, BadgePercent, Gift, CalendarDays, Bike, Droplets, Star, Zap, SprayCan, Cog, Wrench, Power, Percent, Calendar, Clock, Upload, Search } from 'lucide-react';

type Tx={id:string;plat:string;customerName:string;vehicleType:string;service:string;employee:string;kasir_input?:string;pekerja_cuci?:string;price:number;discount:number;discountReason:string;total:number;payment:string;paid:number;change:number;date:string;time:string;isSample?:boolean;createdBy:string};
type Cust={id:string;plat:string;name:string;phone:string;washCount:number;lastVisit:string;isSample?:boolean};
type Emp={id:string;name:string;username:string;password:string;role:string;menus:string[];isSample?:boolean;active?:boolean};
type Price={id:string;service:string;vehicleType:string;price:number;isSample?:boolean};
type Disc={id:string;name:string;kind:string;percent:number;amountType?:'percent'|'nominal';vehicleType:string;start:string;end:string;n:number;isSample?:boolean;active?:boolean;preset?:string};
type Inv={id:string;type:'alat'|'bahan';name:string;condition:string;location:string;stock:number;unit:string;minStock:number;price:number;isSample?:boolean};
type Appr={id:string;txId:string;plat:string;reason:string;by:string;status:string;date:string};
type Hist={id:string;text:string;date:string;time:string;itemId?:string;itemName?:string;period?:'Mingguan'|'Bulanan'|'';beforeStock?:number;afterStock?:number;beforeCondition?:string;afterCondition?:string;note?:string;by?:string};
type Brand={appName:string;company:string;address:string;phone:string;photoUrl:string;password:string;logoId:string};

const MENUS=[
 {id:'kasir',label:'Kasir',Icon:ReceiptText},
 {id:'dashboard',label:'Dashboard',Icon:LayoutDashboard},
 {id:'transaksi',label:'Transaksi',Icon:Calculator},
 {id:'customer',label:'Customer',Icon:Users},
 {id:'harga',label:'Harga & Diskon',Icon:Tag},
 {id:'rekap',label:'Rekap Cuci',Icon:RefreshCw},
 {id:'laporan',label:'Laporan Keuangan',Icon:TrendingUp},
 {id:'karyawan',label:'Karyawan',Icon:UserRound},
 {id:'persetujuan',label:'Persetujuan',Icon:CheckCircle2},
 {id:'inventori',label:'Inventori',Icon:Package},
 {id:'pengaturan',label:'Pengaturan',Icon:Settings},
];
type LogoOption={id:string;label:string;kind:'icon'|'initial';icon?:'store'|'bike'|'droplets'|'sparkles';initial?:string;bg:string;fg:string};
const LOGO_OPTIONS:LogoOption[]=[
  {id:'toko-peach',label:'Toko • Peach',kind:'icon',icon:'store',bg:'#FFF1E0',fg:'#FF7A00'},
  {id:'motor-navy',label:'Motor • Navy',kind:'icon',icon:'bike',bg:'#0F2440',fg:'#FFFFFF'},
  {id:'tetes-peach',label:'Tetes Air • Peach',kind:'icon',icon:'droplets',bg:'#FFF1E0',fg:'#0F2440'},
  {id:'sparkles-navy',label:'Sparkles • Navy',kind:'icon',icon:'sparkles',bg:'#0F2440',fg:'#FF7A00'},
  {id:'initial-c-navy',label:'C • Navy',kind:'initial',initial:'C',bg:'#0F2440',fg:'#FFFFFF'},
  {id:'initial-cp-orange',label:'CP • Orange',kind:'initial',initial:'CP',bg:'#FF7A00',fg:'#FFFFFF'},
  {id:'initial-wp-navy',label:'WP • Navy',kind:'initial',initial:'WP',bg:'#0F2440',fg:'#FF7A00'},
  {id:'initial-w-orange',label:'W • Orange',kind:'initial',initial:'W',bg:'#FF7A00',fg:'#0F2440'},
];
function logoLabel(id?:string){ return LOGO_OPTIONS.find(o=>o.id===id)?.label || LOGO_OPTIONS[0].label; }
function LogoMark({logoId,size=40,className=''}:{logoId?:string;size?:number;className?:string}){
  const opt=LOGO_OPTIONS.find(o=>o.id===logoId)||LOGO_OPTIONS[0];
  const Icon=opt.icon==='store'?Store:opt.icon==='bike'?Bike:opt.icon==='droplets'?Droplets:Sparkles;
  return <span className={`inline-flex items-center justify-center rounded-xl shrink-0 ${className}`} style={{width:size,height:size,background:opt.bg,color:opt.fg}} aria-label={`Logo ${opt.label}`}>{opt.kind==='initial'?<span style={{fontSize:Math.max(12,size*0.36),fontWeight:800,lineHeight:1}}>{opt.initial}</span>:<Icon size={size*0.55} strokeWidth={2} />}</span>;
}
function BusinessPhoto({size=40, className='',logoId}:{size?:number;className?:string;logoId?:string}){
  return <LogoMark logoId={logoId} size={size} className={className} />;
}
const SPECIAL_PRESETS=['Natal','Tahun Baru','Idul Fitri','Nyepi','Galungan','Kuningan','Tumpek Landep','Tumpek Uduh','Hari Kemerdekaan','Hari Pelanggan','Promo Akhir Pekan','Kustom'];
const VEHICLE_DEFAULT=['Bebek','Matic','Sport','Moge'];
const SERVICE_DEFAULT=['Cuci Biasa','Cuci + Wax','Cuci Detail','Cuci Mesin'];
const DEFAULT_PRICES:Price[]=[
 {id:'p1',service:'Cuci Biasa',vehicleType:'Bebek',price:15000},
 {id:'p2',service:'Cuci Biasa',vehicleType:'Matic',price:18000},
 {id:'p3',service:'Cuci Biasa',vehicleType:'Sport',price:25000},
 {id:'p4',service:'Cuci Biasa',vehicleType:'Moge',price:40000},
 {id:'p5',service:'Cuci + Wax',vehicleType:'Bebek',price:25000},
 {id:'p6',service:'Cuci + Wax',vehicleType:'Matic',price:30000},
 {id:'p7',service:'Cuci + Wax',vehicleType:'Sport',price:40000},
 {id:'p8',service:'Cuci + Wax',vehicleType:'Moge',price:60000},
 {id:'p9',service:'Cuci Detail',vehicleType:'Bebek',price:50000},
 {id:'p10',service:'Cuci Detail',vehicleType:'Matic',price:60000},
 {id:'p11',service:'Cuci Detail',vehicleType:'Sport',price:80000},
 {id:'p12',service:'Cuci Detail',vehicleType:'Moge',price:120000},
 {id:'p13',service:'Cuci Mesin',vehicleType:'Bebek',price:20000},
 {id:'p14',service:'Cuci Mesin',vehicleType:'Matic',price:25000},
 {id:'p15',service:'Cuci Mesin',vehicleType:'Sport',price:35000},
 {id:'p16',service:'Cuci Mesin',vehicleType:'Moge',price:50000},
];
const rupiah=(n:number)=>'Rp '+Math.round(n||0).toLocaleString('id-ID');
const formatDigits=(digits:string)=> digits ? Number(digits).toLocaleString('id-ID') : '';
const parseDigits=(v:string)=> v.replace(/[^0-9]/g,'');
const todayStr=()=>new Date().toISOString().slice(0,10);
const fmtDate=(s:string)=>{if(!s) return '-'; const d=new Date(s+'T00:00:00'); return d.toLocaleDateString('id-ID',{day:'numeric',month:'short',year:'numeric'});};
function normalizeDisc(d:any):Disc{
  const kind=d.kind==='date'?'special':(d.kind||'vehicle');
  const amountType=d.amountType||'percent';
  const percent=d.amount!==undefined && d.amountType ? Number(d.amount) : Number(d.percent||0);
  return {id:d.id,name:d.name,kind,percent,amountType,vehicleType:d.vehicleType||'Semua',start:d.start||'',end:d.end||'',n:Number(d.n||10),isSample:d.isSample,active:d.active!==false,preset:d.preset||''};
}
function discTypeLabel(kind:string){ if(kind==='vehicle') return 'Jenis Kendaraan'; if(kind==='count') return 'Jumlah Cuci'; return 'Hari Khusus'; }
function discAmountLabel(d:Disc){ return d.amountType==='nominal' ? rupiah(d.percent) : `${d.percent}%`; }
function ServiceIcon({service}:{service:string}){
  if(service.includes('Wax')) return <Sparkles size={17} strokeWidth={2.2} />;
  if(service.includes('Detail')) return <SprayCan size={17} strokeWidth={2.2} />;
  if(service.includes('Mesin')) return <Cog size={17} strokeWidth={2.2} />;
  return <Droplets size={17} strokeWidth={2.2} />;
}

async function api(action:string,args:any){
  const r=await fetch("actions",{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({action,args})});
  const j=await r.json().catch(()=>({}));
  if(!r.ok||j.error) throw new Error(j.error||('Gagal memuat data ('+r.status+')'));
  return j.data;
}
function uid(){return Math.random().toString(36).slice(2,9)+Date.now().toString(36).slice(-4)}
function esc(s:string){return s.replace(/\\/g,'\\\\').replace(/\(/g,'\\(').replace(/\)/g,'\\)');}
function makePdf(title:string, lines:string[]){
  const clean=(s:string)=>String(s||'').replace(/[—–]/g,'-').replace(/→/g,'->').replace(/•/g,'-').replace(/[^\x20-\x7E]/g,'?');
  const safeTitle=clean(title);
  let content='BT /F1 13 Tf 36 800 Td ('+esc(safeTitle)+') Tj ET\n';
  let y=772;
  lines.forEach(l=>{
    const chunks=clean(l).match(/.{1,98}/g)||[''];
    chunks.forEach(c=>{
      content+=`BT /F1 9 Tf 36 ${y} Td (${esc(c)}) Tj ET\n`; y-=14;
      if(y<40){ content+='BT /F1 8 Tf 36 30 Td (Lanjutan di halaman berikutnya - '+esc(safeTitle)+') Tj ET\n'; y=772; }
    });
  });
  const byteLen=new TextEncoder().encode(content).length;
  const objs=[
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>`,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
    `<< /Length ${byteLen} >>\nstream\n${content}\nendstream`
  ];
  let pdf='%PDF-1.4\n'; const offs=[0];
  objs.forEach((o,i)=>{offs.push(pdf.length); pdf+=(i+1)+' 0 obj\n'+o+'\nendobj\n';});
  const xref=pdf.length; pdf+='xref\n0 '+(objs.length+1)+'\n0000000000 65535 f \n';
  for(let i=1;i<=objs.length;i++) pdf+=String(offs[i]).padStart(10,'0')+' 00000 n \n';
  pdf+=`trailer << /Size ${objs.length+1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
  return new Blob([pdf],{type:'application/pdf'});
}
function downloadBlob(b:Blob, name:string){ const u=URL.createObjectURL(b); const a=document.createElement('a'); a.href=u; a.download=name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(u),1000); }

export default function App(){
  const [user,setUser]=useState<{username:string;name:string;role:string;menus?:string[]}|null>(null);
  const [loginU,setLoginU]=useState('owner'); const [loginP,setLoginP]=useState('owner123'); const [loginErr,setLoginErr]=useState('');
  const [view,setView]=useState('kasir'); const [drawer,setDrawer]=useState(false);
  const [brand,setBrand]=useState<Brand>({appName:'WashPro',company:'WashPro Cuci Motor',address:'Jl. Raya Motor No. 12, Jakarta',phone:'0812-3456-7890',photoUrl:'',password:'owner123',logoId:'toko-peach'});
  const [txs,setTxs]=useState<Tx[]>([]); const [custs,setCusts]=useState<Cust[]>([]); const [emps,setEmps]=useState<Emp[]>([]);
  const [prices,setPrices]=useState<Price[]>(DEFAULT_PRICES); const [discs,setDiscs]=useState<Disc[]>([{id:'d1',name:'Cuci ke-10 Hemat 50%',kind:'count',percent:50,amountType:'percent',vehicleType:'Semua',start:'',end:'',n:10,active:true}]);
  const [invs,setInvs]=useState<Inv[]>([]); const [apprs,setApprs]=useState<Appr[]>([]); const [hist,setHist]=useState<Hist[]>([]);
  const [loaded,setLoaded]=useState(false); const [busy,setBusy]=useState(false); const [notice,setNotice]=useState('');
  const [search,setSearch]=useState('');
  const [searchFocused,setSearchFocused]=useState(false);
  // kasir
  const [plat,setPlat]=useState(''); const [vehicle,setVehicle]=useState('Matic'); const [service,setService]=useState('Cuci Biasa');
  const [custName,setCustName]=useState(''); const [custPhone,setCustPhone]=useState(''); const [worker,setWorker]=useState('');
  const [payment,setPayment]=useState('Tunai'); const [paid,setPaid]=useState('');
  const [receipt,setReceipt]=useState<Tx|null>(null); const [kasirMsg,setKasirMsg]=useState('');
  const [selectedDiscId,setSelectedDiscId]=useState<string|null>(null);
  // other forms
  const [custForm,setCustForm]=useState({id:'',plat:'',name:'',phone:''}); const [showCustForm,setShowCustForm]=useState(false);
  const [priceForm,setPriceForm]=useState({service:'Cuci Biasa',vehicleType:'Matic',price:''}); const [newVehicle,setNewVehicle]=useState(''); const [newService,setNewService]=useState('');
  const [discForm,setDiscForm]=useState({id:'',name:'',kind:'vehicle',amountType:'percent' as 'percent'|'nominal',amount:'',vehicleType:'Semua',start:'',end:'',n:'10',preset:'Natal',active:true});
  const [empForm,setEmpForm]=useState({id:'',name:'',username:'',password:'',role:'Karyawan',menus:['kasir','transaksi']});
  const [showEmpForm,setShowEmpForm]=useState(false);
  async function addSampleEmployees(){
    const candidates=[
      {name:'Made',username:'made',password:'made123',role:'Karyawan',menus:['kasir','transaksi']},
      {name:'Kadek',username:'kadek',password:'kadek123',role:'Karyawan',menus:['kasir','transaksi']},
    ];
    const rows=candidates.filter(c=>!emps.some(e=>e.username===c.username));
    if(rows.length===0){ setNotice('Karyawan contoh Made dan Kadek sudah ada di daftar karyawan.'); return; }
    setBusy(true);
    let saved=0; let error:string|null=null;
    try{
      for(const row of rows){
        const val={id:uid(),name:row.name,username:row.username,password:row.password,role:row.role,menus:row.menus,active:true};
        await api('records.create',{collection:'kasir_emp',value:val,idempotency_key:'sample-emp-'+row.username});
        saved+=1;
      }
    }catch(e){ error=e instanceof Error?e.message:String(e); }
    let reloadError:string|null=null;
    try{ await reloadAll(); }catch(e){ reloadError=e instanceof Error?e.message:String(e); }
    setNotice(`Karyawan contoh: tersimpan ${saved}, sisa ${rows.length-saved}. ${error||reloadError||'Made dan Kadek kini bisa dipilih di dropdown Kasir.'}`);
    setBusy(false);
  }
  const [invForm,setInvForm]=useState({id:'',type:'bahan' as 'alat'|'bahan',name:'',condition:'Baik',location:'Gudang',stock:'',unit:'pcs',minStock:'5',price:''});
  const [showInvForm,setShowInvForm]=useState(false); const [invTab,setInvTab]=useState<'alat'|'bahan'>('alat');
  const [delReason,setDelReason]=useState(''); const [delTx,setDelTx]=useState<Tx|null>(null);
  const [period,setPeriod]=useState('hari'); const [customStart,setCustomStart]=useState(todayStr()); const [customEnd,setCustomEnd]=useState(todayStr());
  const [rekapPeriod,setRekapPeriod]=useState('hari'); const [rekapStart,setRekapStart]=useState(todayStr()); const [rekapEnd,setRekapEnd]=useState(todayStr());
  const [newPass,setNewPass]=useState(''); const [confirmPass,setConfirmPass]=useState(''); const [oldPass,setOldPass]=useState(''); const [confirmReset,setConfirmReset]=useState(false);
  const [selectedCust,setSelectedCust]=useState<Cust|null>(null);
  const [brandDraft,setBrandDraft]=useState(brand);
  const [previewDoc,setPreviewDoc]=useState<'rekap'|'laporan'|null>(null);
  const [discToDelete,setDiscToDelete]=useState<Disc|null>(null);
  const [empReturnToKasir,setEmpReturnToKasir]=useState(false);
  const [empToDelete,setEmpToDelete]=useState<Emp|null>(null);
  const [lastPdf,setLastPdf]=useState<{url:string;name:string;blob:Blob}|null>(null);
  const [histFilter,setHistFilter]=useState<'Semua'|'Mingguan'|'Bulanan'>('Semua');
  const [invUpdateId,setInvUpdateId]=useState<string|null>(null);
  const [invUpdate,setInvUpdate]=useState({period:'Mingguan' as 'Mingguan'|'Bulanan',date:todayStr(),stock:'',condition:'Baik',note:''});
  const [kasirEmpNames,setKasirEmpNames]=useState<string[]>([]);
  const [kasirEmpLoaded,setKasirEmpLoaded]=useState(false);
  async function loadKasirEmployees(){
    try{
      const res=await api('records.list',{collection:'kasir_emp'});
      const names:string[]=[];
      (res.records||[]).forEach((r:any)=>{ const n=String(r?.value?.name||'').trim(); if(n && n.toLowerCase()!=='owner' && !names.includes(n)) names.push(n); });
      setKasirEmpNames(names); setKasirEmpLoaded(true);
    }catch{ setKasirEmpLoaded(true); }
  }
  const workerOptions=useMemo(()=> kasirEmpLoaded ? kasirEmpNames : (()=>{ const names:string[]=[]; emps.forEach(e=>{ const n=String((e as any).name||'').trim(); if((e as any).active!==false && n && n.toLowerCase()!=='owner' && !names.includes(n)) names.push(n); }); return names; })(),[kasirEmpNames,kasirEmpLoaded,emps]);
  const lastUpdateFor=(itemId:string)=> hist.filter(h=>h.itemId===itemId || h.itemName===invs.find(i=>i.id===itemId)?.name).slice().reverse()[0];


  const visibleTxs = useMemo(()=> user?.role==='owner' ? txs : txs.filter(t=>t.createdBy===user?.username || t.employee===user?.name),[txs,user]);
  const searchQuery=search.trim();
  const searchNorm=searchQuery.toLowerCase().replace(/\s+/g,'');
  const searchResults=useMemo(()=>{
    if(!searchNorm) return [] as {plat:string;name:string;phone:string;washCount:number;lastVisit:string;lastService:string}[];
    const q=searchQuery.toLowerCase();
    const byPlat=new Map<string,{plat:string;name:string;phone:string;washCount:number;lastVisit:string;lastService:string}>();
    custs.forEach(c=>{
      const platNorm=c.plat.toLowerCase().replace(/\s+/g,'');
      if(platNorm.includes(searchNorm)||c.name.toLowerCase().includes(q)) byPlat.set(c.plat,{plat:c.plat,name:c.name,phone:c.phone||'',washCount:c.washCount,lastVisit:c.lastVisit,lastService:''});
    });
    txs.forEach(t=>{
      const platNorm=t.plat.toLowerCase().replace(/\s+/g,'');
      if(platNorm.includes(searchNorm)||(t.customerName||'').toLowerCase().includes(q)){
        const ex=byPlat.get(t.plat);
        if(ex){ if(t.date>=(ex.lastVisit||'')) ex.lastVisit=t.date; if(!ex.lastService) ex.lastService=t.service; }
        else byPlat.set(t.plat,{plat:t.plat,name:t.customerName||'-',phone:'',washCount:txs.filter(x=>x.plat===t.plat).length,lastVisit:t.date,lastService:t.service});
      }
    });
    return [...byPlat.values()].sort((a,b)=>{
      const aP=a.plat.toLowerCase().replace(/\s+/g,'').startsWith(searchNorm)?0:1;
      const bP=b.plat.toLowerCase().replace(/\s+/g,'').startsWith(searchNorm)?0:1;
      if(aP!==bP) return aP-bP;
      return b.washCount-a.washCount;
    }).slice(0,8);
  },[searchNorm,searchQuery,custs,txs]);
  const showSearchResults=searchFocused && searchQuery.length>0;
  function pickSearchResult(r:{plat:string;name:string;phone:string}){
    setReceipt(null); setSelectedDiscId(null); setKasirMsg('');
    setPlat(r.plat); setCustName(r.name==='-'?'':r.name); setCustPhone(r.phone||'');
    setSearch(''); setSearchFocused(false); go('kasir');
  }
  function goManualFromSearch(){
    setReceipt(null); setSelectedDiscId(null); setKasirMsg('');
    if(/\d/.test(searchQuery)) setPlat(searchQuery.toUpperCase()); else setCustName(searchQuery);
    setSearch(''); setSearchFocused(false); go('kasir');
  }
  const vehicleTypes=useMemo(()=>{ const s=new Set(prices.map(p=>p.vehicleType)); VEHICLE_DEFAULT.forEach(v=>s.add(v)); return [...s];},[prices]);
  const services=useMemo(()=>{ const s=new Set(prices.map(p=>p.service)); SERVICE_DEFAULT.forEach(v=>s.add(v)); return [...s];},[prices]);
  const priceNow=useMemo(()=> prices.find(p=>p.service===service && p.vehicleType===vehicle)?.price ?? 0,[prices,service,vehicle]);

  const washCountFor=(platVal:string)=> txs.filter(t=>t.plat===platVal.toUpperCase()).length;
  const eligibleDiscounts=useMemo(()=>{
    const today=todayStr();
    const list:{disc:Disc;amount:number;reason:string}[]=[];
    discs.forEach(d=>{
      if(d.active===false) return;
      const vehicleOk=d.vehicleType==='Semua'||d.vehicleType===vehicle;
      if(!vehicleOk) return;
      const amount=d.amountType==='nominal' ? Math.min(d.percent||0, priceNow) : priceNow*(d.percent||0)/100;
      if(amount<=0) return;
      if(d.kind==='count'){
        const count=washCountFor(plat)+1;
        if(count % (d.n||10)===0) list.push({disc:d,amount,reason:`${d.name} — cuci ke-${count} diskon ${discAmountLabel(d)}`});
      } else if(d.kind==='vehicle'){
        list.push({disc:d,amount,reason:`${d.name} — diskon jenis ${vehicle} ${discAmountLabel(d)}`});
      } else if(d.kind==='special' || d.kind==='date'){
        const inRange=(!d.start||today>=d.start)&&(!d.end||today<=d.end);
        if(inRange) list.push({disc:d,amount,reason:`${d.name} — diskon hari khusus ${discAmountLabel(d)}`});
      }
    });
    return list.sort((a,b)=>b.amount-a.amount);
  },[discs,plat,vehicle,priceNow,txs]);
  const effectiveDiscount=useMemo(()=>{
    if(eligibleDiscounts.length===0) return {amount:0,reason:'',disc:null as Disc|null};
    const chosen=eligibleDiscounts.find(e=>e.disc.id===selectedDiscId) || eligibleDiscounts[0];
    return {amount:chosen.amount,reason:chosen.reason,disc:chosen.disc};
  },[eligibleDiscounts,selectedDiscId]);
  const discountInfo=effectiveDiscount;
  const totalNow=Math.max(0,priceNow-discountInfo.amount);
  const changeNow=payment==='Tunai' && paid ? Math.max(0, Number(paid||0)-totalNow) : 0;
  const paidNum=Number(paid||0);

  async function reloadAll(){
    try{
      const [a,b,c,d,e,f,g,h]=await Promise.all([
        api('records.list',{collection:'kasir_tx'}), api('records.list',{collection:'kasir_customer'}), api('records.list',{collection:'kasir_emp'}),
        api('records.list',{collection:'kasir_price'}), api('records.list',{collection:'kasir_disc'}), api('records.list',{collection:'kasir_inv'}),
        api('records.list',{collection:'kasir_appr'}), api('records.list',{collection:'kasir_hist'}),
      ]);
      const map=(x:any)=>x.records.map((r:any)=>({...r.value,_id:r.id}));
      const t=map(a); setTxs(t);
      const cu=map(b); setCusts(cu);
      const em=map(c); setEmps(em.map((e:any)=>({...e,active:e.active!==false})));
      const pr=map(d); if(pr.length) setPrices(pr);
      const di=map(e); if(di.length) setDiscs(di.map(normalizeDisc));
      const iv=map(f); setInvs(iv);
      setApprs(map(g)); setHist(map(h));
      const s=await api('records.list',{collection:'kasir_settings'}).catch(()=>({records:[]}));
      if(s.records?.length){ const v=s.records[0].value; const nb:Brand={appName:v.appName||'WashPro',company:v.company||'WashPro Cuci Motor',address:v.address||'',phone:v.phone||'',photoUrl:'',password:v.password||'owner123',logoId:v.logoId||'toko-peach'}; setBrand(nb); setBrandDraft(nb); }
    }catch(e){ /* preview tanpa backend: pakai data lokal */ }
    setLoaded(true);
  }
  useEffect(()=>{reloadAll(); loadKasirEmployees();},[]);
  useEffect(()=>{ if(view==='kasir'){ reloadAll(); loadKasirEmployees(); } },[view]);
  useEffect(()=>{ if(worker && workerOptions.length>0 && !workerOptions.includes(worker)) setWorker(''); },[workerOptions]);

  async function saveOne(collection:string, value:any, existingId?:string){
    if(existingId){ return api('records.replace',{collection,id:existingId,value}); }
    return api('records.create',{collection,value,idempotency_key:collection+'-'+uid()});
  }
  async function deleteOne(collection:string, id:string){ await api('records.delete',{collection,id}); }

  async function doLogin(){
    setLoginErr('');
    if(loginU==='owner' && loginP===brand.password){ setUser({username:'owner',name:'Owner',role:'owner'}); setView('kasir'); return; }
    const e=emps.find(x=>x.username===loginU && x.password===loginP);
    if(e){ setUser({username:e.username,name:e.name,role:'karyawan',menus:e.menus}); setView(e.menus.includes('kasir')?'kasir':(e.menus[0]||'kasir')); return; }
    setLoginErr('Username atau password salah. Coba owner / owner123.');
  }
  function canSee(m:string){ if(!user||user.role==='owner') return true; return (user.menus||[]).includes(m); }
  function go(v:string){ if(!canSee(v)) {setNotice('Menu ini tidak diizinkan untuk akun ini.'); return;} setView(v); setDrawer(false); window.scrollTo({top:0}); }

  function periodRange(p:string){
    const now=new Date(); const iso=(d:Date)=>d.toISOString().slice(0,10);
    if(p==='hari') return {start:todayStr(),end:todayStr()};
    if(p==='minggu'){ const d=new Date(); d.setDate(d.getDate()-6); return {start:iso(d),end:todayStr()}; }
    if(p==='bulan') return {start:todayStr().slice(0,7)+'-01',end:todayStr()};
    if(p==='tahun') return {start:todayStr().slice(0,4)+'-01-01',end:todayStr()};
    return {start:customStart,end:customEnd};
  }
  function rekapRange(){ if(rekapPeriod==='hari') return {start:todayStr(),end:todayStr()}; if(rekapPeriod==='7') { const d=new Date(); d.setDate(d.getDate()-6); return {start:d.toISOString().slice(0,10),end:todayStr()}; } if(rekapPeriod==='bulan') return {start:todayStr().slice(0,7)+'-01',end:todayStr()}; return {start:rekapStart,end:rekapEnd}; }
  const repRange=periodRange(period);
  const filteredTxs=visibleTxs.filter(t=>t.date>=repRange.start && t.date<=repRange.end);
  const omzet=filteredTxs.reduce((s,t)=>s+t.total,0);
  const avg=filteredTxs.length? omzet/filteredTxs.length:0;
  const byPay=useMemo(()=>{ const o:Record<string,number>={}; filteredTxs.forEach(t=>o[t.payment]=(o[t.payment]||0)+t.total); return o;},[filteredTxs]);
  const byService=useMemo(()=>{ const o:Record<string,{n:number,v:number}>={}; filteredTxs.forEach(t=>{o[t.service]=o[t.service]||{n:0,v:0}; o[t.service].n++; o[t.service].v+=t.total}); return o;},[filteredTxs]);
  const byEmp=useMemo(()=>{ const o:Record<string,{n:number,v:number}>={}; filteredTxs.forEach(t=>{const k=t.kasir_input||(t.createdBy==='owner'?'Owner':(t.createdBy||'-')); o[k]=o[k]||{n:0,v:0}; o[k].n++; o[k].v+=t.total}); return o;},[filteredTxs]);
  const byWorker=useMemo(()=>{ const o:Record<string,{n:number,v:number}>={}; filteredTxs.forEach(t=>{const k=t.pekerja_cuci||t.employee||'-'; o[k]=o[k]||{n:0,v:0}; o[k].n++; o[k].v+=t.total}); return o;},[filteredTxs]);
  const maxDay=useMemo(()=>{ const o:Record<string,number>={}; filteredTxs.forEach(t=>o[t.date]=(o[t.date]||0)+t.total); return Math.max(1,...Object.values(o));},[filteredTxs]);
  const daily=useMemo(()=>{ const o:Record<string,number>={}; filteredTxs.forEach(t=>o[t.date]=(o[t.date]||0)+t.total); return Object.entries(o).sort();},[filteredTxs]);

  const rekapR=rekapRange();
  const rekapRows=useMemo(()=>{
    const map=new Map<string,{plat:string;name:string;count:number;total:number;last:string}>();
    visibleTxs.filter(t=>t.date>=rekapR.start && t.date<=rekapR.end).forEach(t=>{ const k=t.plat; const cur=map.get(k)||{plat:t.plat,name:t.customerName||'-',count:0,total:0,last:t.date}; cur.count++; cur.total+=t.total; cur.last=t.date; if(t.customerName) cur.name=t.customerName; map.set(k,cur); });
    return [...map.values()].sort((a,b)=>b.count-a.count);
  },[visibleTxs,rekapR.start,rekapR.end]);

  async function handlePay(){
    if(!plat.trim()){setKasirMsg('Isi plat nomor dulu.'); return;}
    if(!priceNow){setKasirMsg('Harga untuk kombinasi ini belum diatur. Tambah di Harga & Diskon.'); return;}
    if(payment==='Tunai' && paidNum<totalNow){setKasirMsg('Uang dibayarkan kurang dari total.'); return;}
    if(workerOptions.length===0){setKasirMsg('Belum ada karyawan. Tambah karyawan dulu di menu Karyawan.'); return;}
    if(!worker || !workerOptions.includes(worker)){setKasirMsg('Pilih karyawan yang mengerjakan dulu.'); return;}
    setBusy(true); setKasirMsg('');
    const now=new Date(); const date=todayStr(); const time=now.toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'});
    const kasirName=user?.name||'Owner';
    const tx:Tx={id:uid(),plat:plat.toUpperCase().trim(),customerName:custName||'-',vehicleType:vehicle,service,employee:worker,kasir_input:kasirName,pekerja_cuci:worker,price:priceNow,discount:discountInfo.amount,discountReason:discountInfo.reason,total:totalNow,payment,paid:payment==='Tunai'?paidNum:totalNow,change:payment==='Tunai'?changeNow:0,date,time,createdBy:user?.username||'owner'} as Tx & {karyawan_mengerjakan:string};
    (tx as any).karyawan_mengerjakan=worker;
    try{
      await api('records.create',{collection:'kasir_tx',value:tx,idempotency_key:'tx-'+tx.id});
      const exist=custs.find(c=>c.plat===tx.plat);
      if(exist){
        const upd={...exist,washCount:exist.washCount+1,lastVisit:date,name:custName||exist.name,phone:custPhone||exist.phone};
        const all=await api('records.list',{collection:'kasir_customer'}); const rec=all.records.find((r:any)=>r.value.plat===tx.plat);
        if(rec) await api('records.replace',{collection:'kasir_customer',id:rec.id,value:upd});
      } else {
        await api('records.create',{collection:'kasir_customer',value:{id:uid(),plat:tx.plat,name:custName||'Customer '+tx.plat,phone:custPhone,washCount:1,lastVisit:date},idempotency_key:'cust-'+tx.id});
      }
      await reloadAll(); setReceipt(tx); setKasirMsg('Transaksi berhasil disimpan.');
    }catch(e){ setReceipt(tx); setKasirMsg('Transaksi tersimpan di layar ini. Koneksi penyimpanan belum tersedia, coba muat ulang nanti.'); }
    setBusy(false);
  }
  function newTx(){ setReceipt(null); setPlat(''); setCustName(''); setCustPhone(''); setPaid(''); setKasirMsg(''); setSelectedDiscId(null); }

  async function saveBrand(){
    setBusy(true);
    try{
      const all=await api('records.list',{collection:'kasir_settings'});
      if(all.records.length) await api('records.replace',{collection:'kasir_settings',id:all.records[0].id,value:brandDraft});
      else await api('records.create',{collection:'kasir_settings',value:brandDraft,idempotency_key:'brand-'+uid()});
      setBrand(brandDraft); setNotice('Pengaturan brand berhasil disimpan.');
    }catch(e){ setBrand(brandDraft); setNotice('Brand diperbarui di layar ini. Penyimpanan akan tersinkron saat koneksi tersedia.'); }
    setBusy(false);
  }
  async function changePassword(){
    if(oldPass!==brand.password){ setNotice('Password lama salah.'); return; }
    if(newPass.length<4){ setNotice('Password baru minimal 4 karakter.'); return; }
    if(newPass!==confirmPass){ setNotice('Konfirmasi password tidak sama.'); return; }
    const nb={...brand,password:newPass}; setBrandDraft(nb);
    try{ const all=await api('records.list',{collection:'kasir_settings'}); if(all.records.length) await api('records.replace',{collection:'kasir_settings',id:all.records[0].id,value:nb}); else await api('records.create',{collection:'kasir_settings',value:nb,idempotency_key:'brand-pw-'+uid()}); }catch{}
    setBrand(nb); setOldPass(''); setNewPass(''); setConfirmPass(''); setNotice('Password berhasil diganti. Gunakan password baru saat login berikutnya.');
  }

  async function loadSample(){
    setBusy(true);
    const sampleTxs:Tx[]=[
      {id:uid(),plat:'B 1234 ABC',customerName:'Andi',vehicleType:'Matic',service:'Cuci Biasa',employee:'Raka',price:18000,discount:0,discountReason:'',total:18000,payment:'Tunai',paid:20000,change:2000,date:todayStr(),time:'09:12',isSample:true,createdBy:'owner'},
      {id:uid(),plat:'B 5678 DEF',customerName:'Sari',vehicleType:'Sport',service:'Cuci + Wax',employee:'Raka',price:40000,discount:4000,discountReason:'Promo periode diskon 10%',total:36000,payment:'QRIS',paid:36000,change:0,date:todayStr(),time:'10:40',isSample:true,createdBy:'owner'},
      {id:uid(),plat:'B 1234 ABC',customerName:'Andi',vehicleType:'Matic',service:'Cuci Detail',employee:'Dewi',price:60000,discount:0,discountReason:'',total:60000,payment:'Transfer',paid:60000,change:0,date:todayStr(),time:'13:05',isSample:true,createdBy:'owner'},
    ];
    let saved=0; let error:string|null=null;
    try{
      for(const r of sampleTxs){ await api('records.create',{collection:'kasir_tx',value:r,idempotency_key:'sample-tx-'+r.id}); saved++; }
      await api('records.create',{collection:'kasir_customer',value:{id:uid(),plat:'B 1234 ABC',name:'Andi',phone:'0812-0001-1111',washCount:2,lastVisit:todayStr(),isSample:true},idempotency_key:'sample-c1-'+uid()}); saved++;
      await api('records.create',{collection:'kasir_customer',value:{id:uid(),plat:'B 5678 DEF',name:'Sari',phone:'0812-0002-2222',washCount:1,lastVisit:todayStr(),isSample:true},idempotency_key:'sample-c2-'+uid()}); saved++;
      await api('records.create',{collection:'kasir_emp',value:{id:uid(),name:'Raka',username:'raka',password:'raka123',role:'Karyawan',menus:['kasir','transaksi','persetujuan'],isSample:true},idempotency_key:'sample-e1-'+uid()}); saved++;
      await api('records.create',{collection:'kasir_emp',value:{id:uid(),name:'Dewi',username:'dewi',password:'dewi123',role:'Karyawan',menus:['kasir','transaksi'],isSample:true},idempotency_key:'sample-e2-'+uid()}); saved++;
      await api('records.create',{collection:'kasir_inv',value:{id:uid(),type:'bahan',name:'Shampo Motor (contoh)',condition:'Baik',location:'Rak A',stock:8,unit:'botol',minStock:10,price:35000,isSample:true},idempotency_key:'sample-i1-'+uid()}); saved++;
      await api('records.create',{collection:'kasir_inv',value:{id:uid(),type:'alat',name:'Steam Washer (contoh)',condition:'Baik',location:'Area Cuci 1',stock:1,unit:'unit',minStock:1,price:2500000,isSample:true},idempotency_key:'sample-i2-'+uid()}); saved++;
    }catch(e){ error=e instanceof Error?e.message:String(e); }
    let reloadError:string|null=null; try{ await reloadAll(); }catch(e){ reloadError=e instanceof Error?e.message:String(e); }
    setNotice(`Data contoh: tersimpan ${saved}, sisa ${12-saved}. ${error||reloadError||'Selesai.'}`); setBusy(false);
  }
  async function deleteSample(){
    setBusy(true);
    try{
      for(const [col,list] of [['kasir_tx',txs],['kasir_customer',custs],['kasir_emp',emps],['kasir_inv',invs]] as any){
        const all=await api('records.list',{collection:col});
        for(const r of all.records){ if(r.value.isSample) await api('records.delete',{collection:col,id:r.id}); }
      }
      await reloadAll(); setNotice('Data contoh berhasil dihapus. Data asli aman.');
    }catch(e){ setNotice('Gagal menghapus sebagian data contoh. Coba lagi.'); }
    setBusy(false);
  }
  async function resetAll(){
    setBusy(true);
    try{ for(const col of ['kasir_tx','kasir_customer','kasir_emp','kasir_price','kasir_disc','kasir_inv','kasir_appr','kasir_hist','kasir_settings']){ const all=await api('records.list',{collection:col}); for(const r of all.records) await api('records.delete',{collection:col,id:r.id}); }
      setTxs([]); setCusts([]); setEmps([]); setPrices(DEFAULT_PRICES); setDiscs([]); setInvs([]); setApprs([]); setHist([]); setNotice('Semua data berhasil direset.'); }catch(e){ setNotice('Reset belum selesai karena koneksi. Coba lagi.'); }
    setBusy(false);
  }

  function exportCSV(){
    const head='Tanggal,Plat,Customer,Layanan,Jenis,Karyawan,Metode,Total\n';
    const rows=filteredTxs.map(t=>`${t.date},${t.plat},${t.customerName},${t.service},${t.vehicleType},${t.employee},${t.payment},${t.total}`).join('\n');
    downloadBlob(new Blob([head+rows],{type:'text/csv'}),'laporan-keuangan.csv'); setNotice('File Excel (CSV) berhasil diunduh.');
  }
  function downloadPdfFile(blob:Blob,name:string){
    try{
      if(!blob || blob.size===0) throw new Error('File PDF kosong');
      const url=URL.createObjectURL(blob);
      setLastPdf({url,name,blob});
      const a=document.createElement('a');
      a.href=url; a.download=name;
      document.body.appendChild(a); a.click(); a.remove();
      setNotice('File PDF terdownload — cek folder Download: '+name);
    }catch(e){
      setNotice('Gagal membuat PDF: '+(e instanceof Error?e.message:String(e)));
    }
  }
  function openLastPdf(){
    if(!lastPdf) return;
    try{
      const w=window.open(lastPdf.url,'_blank');
      if(!w){ setNotice('Tab baru diblokir. Gunakan link Klik di sini untuk membuka PDF di bawah tombol Download.'); }
    }catch(e){ setNotice('Gagal membuka PDF: '+(e instanceof Error?e.message:String(e))); }
  }
  async function saveInvUpdate(item:Inv){
    if(invUpdate.stock==='' || Number(invUpdate.stock)<0){ setNotice('Isi jumlah baru dengan angka 0 atau lebih.'); return; }
    if(!invUpdate.date){ setNotice('Pilih tanggal update.'); return; }
    setBusy(true);
    const beforeStock=item.stock; const beforeCond=item.condition;
    const afterStock=Number(invUpdate.stock); const afterCond=item.type==='alat'?invUpdate.condition:item.condition;
    const updated={...item,stock:afterStock,condition:afterCond};
    const histVal:Hist={id:uid(),text:`Update ${invUpdate.period.toLowerCase()} ${item.name}: stok ${beforeStock} -> ${afterStock}${item.type==='alat' ? `, kondisi ${beforeCond} -> ${afterCond}` : ''}${invUpdate.note?` — ${invUpdate.note}`:''} (oleh ${user?.name||'Owner'})`,date:invUpdate.date,time:new Date().toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'}),itemId:item.id,itemName:item.name,period:invUpdate.period,beforeStock,afterStock,beforeCondition:beforeCond,afterCondition:afterCond,note:invUpdate.note,by:user?.name||'Owner'};
    try{
      const all=await api('records.list',{collection:'kasir_inv'}); const rec=all.records.find((r:any)=>r.value.id===item.id);
      if(rec) await api('records.replace',{collection:'kasir_inv',id:rec.id,value:updated});
      await api('records.create',{collection:'kasir_hist',value:histVal,idempotency_key:'hist-upd-'+histVal.id});
      await reloadAll();
    }catch{ setInvs(invs.map(x=>x.id===item.id?updated:x)); setHist([...hist,histVal]); }
    setInvUpdateId(null); setNotice(`Update ${invUpdate.period.toLowerCase()} ${item.name} tersimpan. Stok ${beforeStock} → ${afterStock}.`); setBusy(false);
  }
  function downloadReportPdf(){
    try{
      const lines=[`${brand.company} | ${brand.address} | ${brand.phone}`,`Logo: ${logoLabel(brand.logoId)}`,'',`Periode: ${fmtDate(repRange.start)} s/d ${fmtDate(repRange.end)}`,`Total Omzet: ${rupiah(omzet)}`,`Jumlah Transaksi: ${filteredTxs.length}`,`Rata-rata per Transaksi: ${rupiah(avg)}`,'','-- Per Metode Bayar --',...Object.entries(byPay).map(([k,v])=>`${k}: ${rupiah(v)}`),'','-- Per Layanan --',...Object.entries(byService).map(([k,v])=>`${k}: ${v.n}x = ${rupiah(v.v)}`),'','-- Per Kasir (penginput) --',...Object.entries(byEmp).map(([k,v])=>`${k}: ${v.n}x = ${rupiah(v.v)}`),'','-- Per Pekerja Cuci --',...Object.entries(byWorker).map(([k,v])=>`${k}: ${v.n}x = ${rupiah(v.v)}`),'','-- Rincian Transaksi --',...filteredTxs.map(t=>`${t.date} ${t.time} | ${t.plat} | ${t.service} | Kasir ${t.kasir_input||t.createdBy} | Pekerja ${t.pekerja_cuci||t.employee} | ${rupiah(t.total)}`),'','',`Jakarta, ${fmtDate(todayStr())}`,'','Owner',`(${brand.company})`];
      const blob=makePdf('LAPORAN KEUANGAN',lines);
      downloadPdfFile(blob,'Laporan-Keuangan-'+todayStr()+'.pdf');
    }catch(e){ setNotice('Gagal membuat PDF Laporan: '+(e instanceof Error?e.message:String(e))); }
  }
  function downloadRekapPdf(){
    try{
      const lines=[`${brand.company} | ${brand.address} | ${brand.phone}`,`Logo: ${logoLabel(brand.logoId)}`,'',`Periode: ${fmtDate(rekapR.start)} s/d ${fmtDate(rekapR.end)}`,`Total Customer: ${rekapRows.length}`,`Total Cuci: ${rekapRows.reduce((s,r)=>s+r.count,0)}`,`Jumlah Transaksi: ${rekapRows.reduce((s,r)=>s+r.count,0)}`,`Total Omzet: ${rupiah(rekapRows.reduce((s,r)=>s+r.total,0))}`,'','-- Rekap per Plat --',...rekapRows.map(r=>`${r.plat} | ${r.name} | ${r.count}x | ${rupiah(r.total)} | Terakhir ${fmtDate(r.last)}`)];
      const blob=makePdf('REKAP CUCI',lines);
      downloadPdfFile(blob,'Rekap-Cuci-'+todayStr()+'.pdf');
    }catch(e){ setNotice('Gagal membuat PDF Rekap: '+(e instanceof Error?e.message:String(e))); }
  }
  function downloadInvPdf(){
    const lines=[`${brand.company} | ${brand.address}`,'',`Tanggal: ${fmtDate(todayStr())}`,'','-- Alat & Bahan --',...invs.map(i=>`${i.name} | ${i.type} | ${i.condition} | Stok ${i.stock} ${i.unit} | Min ${i.minStock} | ${rupiah(i.price)} | ${i.location}`),'','-- Riwayat --',...hist.slice(0,40).map(h=>`${h.date} ${h.time} - ${h.text}`)];
    downloadPdfFile(makePdf('LAPORAN INVENTORI',lines),'laporan-inventori.pdf');
  }
  function downloadReceiptPdf(){
    if(!receipt) return;
    const lines=[`${brand.company}`,`${brand.address}`,`Telp: ${brand.phone}`,'',`No Struk: ${receipt.id.slice(-6).toUpperCase()}`, `Tanggal: ${fmtDate(receipt.date)} ${receipt.time}`,`Plat: ${receipt.plat}`,`Customer: ${receipt.customerName}`,`Jenis: ${receipt.vehicleType}`,`Layanan: ${receipt.service}`,`Karyawan: ${receipt.employee}`,'',`Harga: ${rupiah(receipt.price)}`,`Diskon: -${rupiah(receipt.discount)}`, receipt.discountReason?`Alasan: ${receipt.discountReason}`:'',`TOTAL: ${rupiah(receipt.total)}`,`Metode: ${receipt.payment}`,`Dibayar: ${rupiah(receipt.paid)}`,`Kembalian: ${rupiah(receipt.change)}`,'','Terima kasih atas kunjungan Anda.'];
    downloadPdfFile(makePdf('STRUK CUCI MOTOR',lines),'struk-'+receipt.plat.replace(/\s/g,'')+'.pdf');
  }

  async function saveDisc(){
    const finalName=discForm.name.trim();
    if(!finalName){ setNotice('Nama diskon wajib diisi.'); return; }
    if(!discForm.amount || Number(discForm.amount)<=0){ setNotice('Nilai diskon wajib diisi dan lebih dari 0.'); return; }
    if(discForm.amountType==='percent' && Number(discForm.amount)>100){ setNotice('Diskon persen maksimal 100%.'); return; }
    if(discForm.kind==='special' && discForm.start && discForm.end && discForm.end<discForm.start){ setNotice('Tanggal selesai tidak boleh sebelum tanggal mulai.'); return; }
    if(discForm.kind==='count' && (!discForm.n || Number(discForm.n)<1)){ setNotice('Kelipatan jumlah cuci minimal 1.'); return; }
    const val:Disc={id:discForm.id||uid(),name:finalName,kind:discForm.kind,percent:Number(discForm.amount),amountType:discForm.amountType,vehicleType:discForm.vehicleType,start:discForm.kind==='special'?discForm.start:'',end:discForm.kind==='special'?discForm.end:'',n:Number(discForm.n||10),active:discForm.active,preset:''};
    try{
      const all=await api('records.list',{collection:'kasir_disc'});
      const rec=all.records.find((r:any)=>r.value.id===val.id);
      if(rec) await api('records.replace',{collection:'kasir_disc',id:rec.id,value:val});
      else await api('records.create',{collection:'kasir_disc',value:val,idempotency_key:'disc-'+val.id});
      await reloadAll();
    }catch{ setDiscs(discForm.id?discs.map(x=>x.id===discForm.id?val:x):[...discs,val]); }
    setNotice(discForm.id?'Diskon berhasil diperbarui.':'Diskon berhasil ditambahkan & aktif di Kasir.');
    setDiscForm({id:'',name:'',kind:'vehicle',amountType:'percent',amount:'',vehicleType:'Semua',start:'',end:'',n:'10',preset:'Natal',active:true});
  }
  function editDisc(d:Disc){
    setDiscForm({id:d.id,name:d.name,kind:(d.kind==='date'?'special':d.kind),amountType:(d.amountType||'percent'),amount:String(d.percent),vehicleType:d.vehicleType,start:(d.start||''),end:(d.end||''),n:String(d.n||10),preset:'Kustom',active:(d.active!==false)});
    window.scrollTo({top:0});
  }
  async function toggleDisc(d:Disc){
    const val={...d,active:d.active===false?true:false};
    try{ const all=await api('records.list',{collection:'kasir_disc'}); const rec=all.records.find((r:any)=>r.value.id===d.id); if(rec) await api('records.replace',{collection:'kasir_disc',id:rec.id,value:val}); await reloadAll(); }catch{ setDiscs(discs.map(x=>x.id===d.id?val:x)); }
    setNotice(val.active?`Diskon ${d.name} diaktifkan.`:`Diskon ${d.name} dinonaktifkan.`);
  }
  async function deleteDisc(d:Disc){
    setBusy(true);
    try{
      const all=await api('records.list',{collection:'kasir_disc'});
      const rec=all.records.find((r:any)=>r.value.id===d.id || r.id===(d as any)._id);
      if(rec){ await api('records.delete',{collection:'kasir_disc',id:rec.id}); }
      setDiscs(prev=>prev.filter(x=>x.id!==d.id));
      await reloadAll();
      setDiscs(prev=>prev.filter(x=>x.id!==d.id));
      setNotice('Diskon berhasil dihapus.');
    }catch(e){
      setDiscs(prev=>prev.filter(x=>x.id!==d.id));
      setNotice('Diskon dihapus dari daftar. Coba muat ulang jika masih muncul.');
    }
    if(selectedDiscId===d.id) setSelectedDiscId(null);
    setDiscToDelete(null);
    setBusy(false);
  }
  async function deleteTransactionWithCustomer(tx:Tx, reason:string){
    setBusy(true);
    try{
      const allT=await api('records.list',{collection:'kasir_tx'});
      const recT=allT.records.find((r:any)=>r.value.id===tx.id);
      if(recT) await api('records.delete',{collection:'kasir_tx',id:recT.id});
      // Kurangi jumlah cuci customer untuk plat ini; customer tetap ada walau jadi 0.
      try{
        const allC=await api('records.list',{collection:'kasir_customer'});
        const recC=allC.records.find((r:any)=>r.value.plat===tx.plat);
        if(recC){
          const cur=recC.value;
          const remainingTxs=txs.filter(t=>t.id!==tx.id && t.plat===tx.plat);
          const upd={...cur,washCount:Math.max(0,(Number(cur.washCount)||0)-1),lastVisit:remainingTxs.length?remainingTxs[remainingTxs.length-1].date:cur.lastVisit};
          await api('records.replace',{collection:'kasir_customer',id:recC.id,value:upd});
        }
      }catch{}
      setTxs(prev=>prev.filter(t=>t.id!==tx.id));
      await reloadAll();
      setTxs(prev=>prev.filter(t=>t.id!==tx.id));
      setNotice('Transaksi berhasil dihapus. Jumlah cuci & riwayat customer ikut berkurang.');
    }catch(e){
      setTxs(prev=>prev.filter(t=>t.id!==tx.id));
      setCusts(prev=>prev.map(c=>c.plat===tx.plat?{...c,washCount:Math.max(0,c.washCount-1)}:c));
      setNotice('Transaksi dihapus dari daftar dan jumlah cuci customer dikurangi.');
    }
    setDelTx(null); setBusy(false);
  }

  if(!user){
    return (
      <div style={{boxSizing:'border-box',paddingTop:'12px',minHeight:'100dvh',background:'var(--navy)'}} className="flex flex-col overflow-x-clip">
        <div className="flex-1 flex flex-col justify-center px-5 py-8 max-w-md mx-auto w-full">
          <div className="text-center mb-7">
            <div className="mx-auto w-fit"><BusinessPhoto size={84} className="!rounded-[26px]" logoId={brand.logoId} /></div>
            <h1 className="text-white text-[30px] font-extrabold mt-4 leading-tight">{brand.appName}</h1>
            <p className="text-white/70 text-[14px] mt-1">{brand.company}</p>
            <p className="text-white/50 text-[12px] mt-2">{brand.address}</p>
          </div>
          <div className="bg-white rounded-[24px] p-5">
            <h2 className="text-[18px] font-extrabold">Masuk ke Aplikasi</h2>
            <p className="text-[13px] text-[#667085] mt-1">Akun demo owner: <b>owner</b> / <b>owner123</b></p>
            <label className="label mt-5">Username</label><input className="field" value={loginU} onChange={e=>setLoginU(e.target.value)} placeholder="Username" />
            <label className="label mt-4">Password</label><input className="field" type="password" value={loginP} onChange={e=>setLoginP(e.target.value)} placeholder="Password" onKeyDown={e=>{if(e.key==='Enter') doLogin()}} />
            {loginErr && <div className="mt-3 bg-red-50 text-[#B42318] text-[13px] font-semibold p-3 rounded-xl">{loginErr}</div>}
            <button onClick={doLogin} className="btn w-full bg-[var(--orange)] text-white mt-5 !py-[14px]">Masuk <ChevronRight size={18}/></button>
            <div className="mt-4 text-center text-[11px] text-[#667085]"><span className="bg-[#F2F4F7] rounded-lg py-2 px-3 inline-block">Owner: owner / owner123</span></div>
          </div>
          <p className="text-center text-white/45 text-[11px] mt-5">Data transaksi tersimpan otomatis lewat layanan penyimpanan aplikasi.</p>
        </div>
      </div>
    );
  }

  const lowStock=invs.filter(i=>i.type==='bahan' && i.stock<=i.minStock);
  const todayTxs=visibleTxs.filter(t=>t.date===todayStr());
  const todayOmzet=todayTxs.reduce((s,t)=>s+t.total,0);
  const PAYMENTS=[{id:'Tunai',Icon:Banknote},{id:'QRIS',Icon:QrCode},{id:'Transfer',Icon:CreditCard}];
  const BOTTOM=[{id:'kasir',label:'Kasir',Icon:ReceiptText},{id:'transaksi',label:'Transaksi',Icon:Calculator},{id:'laporan',label:'Laporan',Icon:TrendingUp},{id:'lainnya',label:'Lainnya',Icon:Menu}];

  return (
    <div data-safe-area-inset-root style={{boxSizing:'border-box',paddingTop:'var(--safe-area-inset-top)',minHeight:'100dvh',background:'var(--bg)'}} className="overflow-x-clip pb-[86px]">
      <header data-safe-area-sticky-top style={{top:'var(--safe-area-inset-top)'}} className="sticky z-30 bg-[var(--navy)] text-white">
        <div className="relative w-full max-w-[640px] min-[901px]:max-w-[980px] mx-auto px-4 pt-3 pb-3" onBlur={(e)=>{ if(!e.currentTarget.contains(e.relatedTarget as Node)) setSearchFocused(false); }}>
          <div className="flex items-center gap-3">
            <button aria-label="Buka menu" onClick={()=>setDrawer(true)} className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center shrink-0"><Menu size={21}/></button>
            <div className="shrink-0 overflow-hidden rounded-xl"><BusinessPhoto size={40} className="!rounded-xl" logoId={brand.logoId} /></div>
            <div className="min-w-0 flex-1"><div className="font-extrabold text-[16px] leading-tight truncate">{brand.appName}</div><div className="text-[11px] text-white/65 truncate">{brand.company} • {user.name}</div></div>
            <button onClick={()=>{setUser(null); setLoginU('owner'); setLoginP('');}} aria-label="Keluar" className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center shrink-0"><LogOut size={18}/></button>
          </div>
          <div className="flex items-center gap-2 mt-3">
            <div className="relative flex-1 min-w-0">
              <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/60 pointer-events-none" />
              <input type="text" value={search} onChange={e=>setSearch(e.target.value)} onFocus={()=>setSearchFocused(true)} placeholder="Cari plat / customer..." aria-label="Cari plat / customer" className="w-full bg-[var(--navy-2)] border border-white/15 rounded-xl text-white placeholder:text-white/55 text-[14px] font-medium pl-10 pr-9 py-2.5 outline-none focus:border-white/40" />
              {search && <button type="button" aria-label="Hapus pencarian" onClick={()=>{setSearch(''); setSearchFocused(false);}} className="absolute right-2 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-white/15 flex items-center justify-center"><X size={14}/></button>}
            </div>
            <button onClick={()=>go('kasir')} className="bg-[var(--orange)] rounded-xl px-4 py-2.5 text-[13px] font-extrabold flex items-center gap-1 shrink-0"><Plus size={17}/> Kasir</button>
          </div>
          {showSearchResults && (
            <div className="absolute left-4 right-4 top-full z-50 mt-2 bg-white text-[var(--text)] rounded-2xl border border-[var(--line)] shadow-[0_16px_40px_rgba(15,36,64,.22)] overflow-hidden max-h-[320px] overflow-y-auto">
              {searchResults.length>0 ? (
                <div className="py-1">
                  {searchResults.map(r=>(
                    <button key={r.plat} type="button" onClick={()=>pickSearchResult(r)} className="w-full flex items-center gap-3 px-3 py-3 text-left hover:bg-[#F2F4F7] active:bg-[var(--orange-2)]">
                      <span className="w-10 h-10 rounded-xl bg-[var(--orange-2)] flex items-center justify-center text-[var(--navy)] shrink-0"><Bike size={19}/></span>
                      <span className="flex-1 min-w-0"><span className="block font-extrabold text-[14px] truncate">{r.plat}</span><span className="block text-[12px] text-[#667085] truncate [overflow-wrap:anywhere]">{r.name}{r.phone?` • ${r.phone}`:''}</span></span>
                      <span className="shrink-0 text-right"><span className="block text-[12px] font-extrabold text-[var(--orange)]">{r.washCount}x cuci</span>{r.lastVisit && <span className="block text-[11px] text-[#667085]">{fmtDate(r.lastVisit)}</span>}</span>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="p-4">
                  <p className="text-[13px] font-bold">Tidak ditemukan — lanjut isi manual di Kasir</p>
                  <p className="text-[12px] text-[#667085] mt-1 [overflow-wrap:anywhere]">Tidak ada plat / customer “{searchQuery}” yang cocok.</p>
                  <button type="button" onClick={goManualFromSearch} className="btn w-full bg-[var(--orange)] text-white mt-3">Isi Manual</button>
                </div>
              )}
            </div>
          )}
        </div>
      </header>

      <main className="w-full max-w-[640px] min-[901px]:max-w-[980px] mx-auto px-4 pt-4">
        {notice && <div className="mb-4 bg-[#ECFDF3] border border-[#ABEFC6] text-[#067647] text-[13px] font-semibold p-3 rounded-2xl flex gap-2"><CheckCircle2 size={18}/><span className="flex-1 [overflow-wrap:anywhere]">{notice}</span><button onClick={()=>setNotice('')} aria-label="Tutup pemberitahuan"><X size={16}/></button></div>}
        {lowStock.length>0 && view!=='inventori' && <button onClick={()=>go('inventori')} className="w-full mb-4 bg-[#FFFAEB] border border-[#FEDF89] text-[#B54708] text-[13px] font-bold p-3 rounded-2xl flex items-center gap-2 text-left"><AlertTriangle size={18}/><span className="flex-1">Stok menipis: {lowStock.map(i=>i.name).join(', ')}</span><ChevronRight size={16}/></button>}

        {view==='dashboard' && <div>
          <h1 className="text-[26px] font-extrabold leading-tight">Dashboard</h1><p className="text-[13px] text-[#667085] mt-1">Ringkasan hari ini, {fmtDate(todayStr())}</p>
          <div className="grid grid-cols-2 min-[901px]:grid-cols-4 gap-3 mt-4">
            <div className="card p-4 bg-[var(--navy)] !border-[var(--navy)] text-white"><div className="text-[11px] text-white/65 font-bold">OMZET HARI INI</div><div className="text-[22px] font-extrabold mt-1">{rupiah(todayOmzet)}</div><div className="text-[12px] text-white/70 mt-1">{todayTxs.length} transaksi</div></div>
            <div className="card p-4"><div className="flex items-center gap-2 text-[#667085]"><Receipt size={16}/><span className="text-[11px] font-bold">TOTAL TRANSAKSI</span></div><div className="text-[22px] font-extrabold mt-1">{visibleTxs.length}</div><div className="text-[12px] text-[#667085] mt-1">{custs.length} customer</div></div>
            <div className="card p-4"><div className="flex items-center gap-2 text-[#667085]"><Users size={16}/><span className="text-[11px] font-bold">CUSTOMER</span></div><div className="text-[22px] font-extrabold mt-1">{custs.length}</div><div className="text-[12px] text-[#667085] mt-1">plat terdaftar</div></div>
            <div className="card p-4"><div className="flex items-center gap-2 text-[#667085]"><AlertTriangle size={16}/><span className="text-[11px] font-bold">PERLU PERHATIAN</span></div><div className="text-[22px] font-extrabold mt-1 text-[var(--orange)]">{lowStock.length + apprs.filter(a=>a.status==='Menunggu').length}</div><div className="text-[12px] text-[#667085] mt-1">stok & persetujuan</div></div>
          </div>
          <h2 className="font-extrabold mt-6 mb-3">Aksi cepat</h2>
          <div className="grid grid-cols-4 gap-2">
            {[{id:'kasir',Icon:ReceiptText,label:'Kasir'},{id:'transaksi',Icon:Calculator,label:'Transaksi'},{id:'laporan',Icon:TrendingUp,label:'Laporan'},{id:'inventori',Icon:Package,label:'Inventori'}].map(a=><button key={a.id} onClick={()=>go(a.id)} className="card py-4 px-1 flex flex-col items-center gap-1"><a.Icon size={24} strokeWidth={2} className="text-[var(--navy)]" /><span className="text-[11px] font-bold">{a.label}</span></button>)}
          </div>
          <h2 className="font-extrabold mt-6 mb-3">Transaksi terbaru</h2>
          <div className="space-y-2">{visibleTxs.slice(-5).reverse().map(t=><div key={t.id} className="card p-3 flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-[var(--orange-2)] flex items-center justify-center text-[var(--navy)]"><Bike size={20} /></div><div className="flex-1 min-w-0"><div className="font-bold text-[14px] truncate">{t.plat} • {t.service}</div><div className="text-[12px] text-[#667085]">{fmtDate(t.date)} {t.time} • {t.employee}</div></div><div className="text-right"><div className="font-extrabold text-[14px]">{rupiah(t.total)}</div><div className="text-[11px] text-[#667085]">{t.payment}</div></div></div>)}
          {visibleTxs.length===0 && <p className="text-[13px] text-[#667085] bg-white rounded-2xl p-4 border">Belum ada transaksi. Mulai dari Kasir atau isi data contoh di Pengaturan.</p>}</div>
        </div>}

        {view==='kasir' && <div>
          <h1 className="text-[26px] font-extrabold">Kasir</h1><p className="text-[13px] text-[#667085] mt-1">Harga muncul otomatis sesuai jenis & layanan.</p>
          {receipt ? (
            <div className="mt-4">
              <div className="bg-[#ECFDF3] border border-[#ABEFC6] rounded-2xl p-4 flex gap-2 items-center"><CheckCircle2 className="text-[#067647] shrink-0"/><div><div className="font-extrabold">Pembayaran berhasil!</div><div className="text-[13px] text-[#475467]">Struk siap dibagikan / diunduh.</div></div></div>
              <div className="card mt-3 p-0 overflow-hidden">
                <div className="receipt p-5 text-[13px] leading-relaxed">
                  <div className="text-center"><div className="flex justify-center"><BusinessPhoto size={48} logoId={brand.logoId} /></div><div className="font-bold text-[16px] mt-1">{brand.company}</div><div className="text-[11px]">{brand.address}</div><div className="text-[11px]">Telp: {brand.phone}</div></div>
                  <div className="border-t border-dashed my-3"></div>
                  <div className="flex justify-between"><span>No:</span><b>{receipt.id.slice(-6).toUpperCase()}</b></div>
                  <div className="flex justify-between"><span>Tanggal:</span><span>{fmtDate(receipt.date)} {receipt.time}</span></div>
                  <div className="flex justify-between"><span>Plat:</span><b>{receipt.plat}</b></div>
                  <div className="flex justify-between"><span>Customer:</span><span>{receipt.customerName}</span></div>
                  <div className="flex justify-between"><span>Jenis:</span><span>{receipt.vehicleType}</span></div>
                  <div className="flex justify-between"><span>Layanan:</span><span>{receipt.service}</span></div>
                  <div className="flex justify-between"><span>Kasir:</span><span>{receipt.kasir_input||receipt.createdBy}</span></div>
                  <div className="flex justify-between"><span>Pekerja Cuci:</span><span>{receipt.pekerja_cuci||receipt.employee}</span></div>
                  <div className="border-t border-dashed my-3"></div>
                  <div className="flex justify-between"><span>Harga</span><span>{rupiah(receipt.price)}</span></div>
                  {receipt.discount>0 && <><div className="flex justify-between text-[#B54708]"><span>Diskon</span><span>-{rupiah(receipt.discount)}</span></div><div className="text-[11px] text-[#667085] [overflow-wrap:anywhere]">{receipt.discountReason}</div></>}
                  <div className="flex justify-between text-[16px] font-bold mt-2"><span>TOTAL</span><span>{rupiah(receipt.total)}</span></div>
                  <div className="flex justify-between mt-1"><span>Bayar ({receipt.payment})</span><span>{rupiah(receipt.paid)}</span></div>
                  <div className="flex justify-between"><span>Kembalian</span><b>{rupiah(receipt.change)}</b></div>
                  <div className="border-t border-dashed my-3"></div>
                  <div className="text-center text-[11px]">Terima kasih atas kunjungan Anda.<br/>Motor bersih, hati senang.</div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2 mt-3"><button onClick={downloadReceiptPdf} className="btn bg-[var(--navy)] text-white"><Download size={17}/> Unduh Struk PDF</button><button onClick={newTx} className="btn bg-[var(--orange)] text-white"><Plus size={17}/> Transaksi Baru</button></div>{lastPdf && <a href={lastPdf.url} target="_blank" rel="noopener" download={lastPdf.name} className="btn w-full bg-white border mt-2"><FileText size={17}/> Buka File / Lihat File — {lastPdf.name}</a>}
              {kasirMsg && <p className="text-[12px] text-[#667085] mt-2">{kasirMsg}</p>}
            </div>
          ) : (
            <div className="mt-4 space-y-4">
              <div className="card p-4">
                <label className="label">Plat Nomor *</label><input className="field mono !text-[18px] font-bold uppercase" value={plat} onChange={e=>setPlat(e.target.value.toUpperCase())} placeholder="B 1234 ABC" />
                <div className="mt-4 space-y-4">
                  <div>
                    <label className="label">Nama Pelanggan</label>
                    <input className="field" value={custName} onChange={e=>setCustName(e.target.value)} placeholder="Nama pelanggan" />
                  </div>
                  <div>
                    <label className="label">Nomor HP</label>
                    <input className="field" value={custPhone} onChange={e=>setCustPhone(e.target.value)} placeholder="08..." inputMode="tel" />
                  </div>
                </div>
                {plat && <div className="mt-3 bg-[#F2F4F7] rounded-xl p-3 text-[12px] font-semibold">Plat {plat} sudah cuci <b className="text-[var(--orange)]">{washCountFor(plat)}x</b> • Cuci berikutnya ke-{washCountFor(plat)+1}</div>}
                <label className="label mt-4">Jenis Kendaraan</label><div className="flex flex-wrap gap-2">{vehicleTypes.map(v=><button key={v} onClick={()=>setVehicle(v)} className={`px-3 py-2 rounded-full text-[13px] font-bold border ${vehicle===v?'bg-[var(--navy)] text-white border-[var(--navy)]':'bg-white border-[var(--line)]'}`}>{v}</button>)}</div>
                <label className="label mt-4">Layanan</label><div className="grid grid-cols-1 min-[901px]:grid-cols-2 gap-2">{services.map(s=>{ const pr=prices.find(p=>p.service===s&&p.vehicleType===vehicle)?.price; return <button key={s} onClick={()=>setService(s)} className={`w-full min-h-[44px] flex items-center justify-between p-3 rounded-2xl border text-left ${service===s?'border-[var(--orange)] bg-[var(--orange-2)]':'border-[var(--line)] bg-white'}`}><span className="flex items-center gap-2 min-w-0"><span className="w-8 h-8 rounded-lg bg-white flex items-center justify-center text-[var(--navy)] shrink-0"><ServiceIcon service={s} /></span><span className="font-bold text-[14px] [overflow-wrap:anywhere]">{s}</span></span><span className="font-extrabold text-[14px] shrink-0 ml-2">{pr?rupiah(pr):'Belum ada harga'}</span></button>})}</div>
                <label className="label mt-4">Karyawan yang Mengerjakan</label>
                {workerOptions.length===0 ? <><p className="text-[12px] text-[#B42318] font-semibold mt-2">Belum ada karyawan</p><button type="button" onClick={()=>{setEmpForm({id:'',name:'',username:'',password:'',role:'Karyawan',menus:['kasir','transaksi']}); setShowEmpForm(true); setEmpReturnToKasir(true); go('karyawan');}} className="btn bg-[var(--orange)] text-white mt-2 w-full"><Plus size={16}/> Tambah Karyawan</button></> : <>
                  <div className="grid grid-cols-2 min-[901px]:grid-cols-4 gap-2">
                    {workerOptions.map(n=>{
                      const isSelected=worker===n;
                      return <button key={n} type="button" onClick={()=>setWorker(n)} aria-pressed={isSelected} className={`min-h-[52px] px-3 py-3 rounded-2xl border text-[14px] font-extrabold flex items-center justify-center gap-2 text-center leading-tight [overflow-wrap:anywhere] ${isSelected?'bg-[var(--navy)] text-white border-[var(--navy)] shadow-[0_8px_20px_rgba(15,36,64,.22)]':'bg-white border-[var(--line)] text-[var(--text)] active:bg-[var(--orange-2)]'}`}>
                        <span className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ${isSelected?'bg-[var(--orange)] border-[var(--orange)] text-white':'border-[#D0D5DD] text-transparent'}`}><CheckCircle2 size={13} /></span>
                        <span className="[overflow-wrap:anywhere]">{n}</span>
                      </button>;
                    })}
                  </div>
                  <p className="text-[12px] text-[#667085] mt-2">{workerOptions.length} karyawan terbaca dari menu Karyawan</p>
                </>}
                <button type="button" onClick={loadKasirEmployees} className="text-[12px] font-bold text-[var(--navy)] mt-1 flex items-center gap-1"><RefreshCw size={13}/> Muat ulang daftar karyawan</button>
              </div>
              <div className="card p-4">
                <div className="flex justify-between text-[13px]"><span>Pekerja Cuci (karyawan_mengerjakan)</span><b className="[overflow-wrap:anywhere] text-right">{worker||'Belum dipilih'}</b></div>
                <div className="flex justify-between text-[13px] mt-2"><span>Harga {service} • {vehicle}</span><b>{rupiah(priceNow)}</b></div>
                {discountInfo.amount>0 ? <div className="mt-2 bg-[#FFFAEB] border border-[#FEDF89] rounded-xl p-3"><div className="flex justify-between text-[13px] font-bold text-[#B54708]"><span className="flex items-center gap-1"><BadgePercent size={16}/> Diskon otomatis</span><span>-{rupiah(discountInfo.amount)}</span></div><div className="text-[12px] text-[#93370D] mt-1 [overflow-wrap:anywhere]">{discountInfo.reason}</div>
                {eligibleDiscounts.length>1 && <div className="mt-3 border-t border-[#FEDF89] pt-3"><p className="text-[12px] font-bold text-[#7A2E0E]">{eligibleDiscounts.length} diskon memenuhi syarat. Diskon terbesar dipilih otomatis — pilih lain di bawah:</p><div className="space-y-2 mt-2">{eligibleDiscounts.map((e,i)=><button key={e.disc.id} onClick={()=>setSelectedDiscId(e.disc.id)} className={`w-full flex items-center gap-2 p-2 rounded-xl border text-left text-[12px] ${effectiveDiscount.disc?.id===e.disc.id?'bg-white border-[#B54708]':'bg-white/60 border-[#FEDF89]'}`}><span className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${effectiveDiscount.disc?.id===e.disc.id?'bg-[#B54708] border-[#B54708] text-white':'border-[#D0D5DD]'}`}>{effectiveDiscount.disc?.id===e.disc.id && <CheckCircle2 size={12}/>}</span><span className="flex-1 font-semibold [overflow-wrap:anywhere]">{e.disc.name} • -{rupiah(e.amount)} {i===0 && <span className="chip bg-[#067647] text-white ml-1 !py-0.5">Terbesar</span>}</span></button>)}</div></div>}
                </div> : <div className="text-[12px] text-[#667085] mt-2">Tidak ada diskon yang berlaku untuk transaksi ini.</div>}
                <div className="flex justify-between items-center mt-3 pt-3 border-t border-dashed"><span className="font-extrabold">TOTAL</span><span className="text-[24px] font-extrabold text-[var(--orange)]">{rupiah(totalNow)}</span></div>
                <label className="label mt-4">Metode Bayar</label><div className="grid grid-cols-3 gap-2">{PAYMENTS.map(p=><button key={p.id} onClick={()=>setPayment(p.id)} className={`py-3 rounded-xl border font-bold text-[13px] flex items-center justify-center gap-1 ${payment===p.id?'bg-[var(--navy)] text-white border-[var(--navy)]':'bg-white'}`}><p.Icon size={16}/> {p.id}</button>)}</div>
                {payment==='Tunai' && <div className="mt-3"><label className="label">Uang Dibayarkan *</label><input className="field mono !text-[18px] font-bold" inputMode="numeric" value={formatDigits(paid)} onChange={e=>setPaid(parseDigits(e.target.value))} placeholder="0"/><div className="flex justify-between mt-2 text-[13px]"><span className="text-[#667085]">Kembalian</span><b className={paidNum>=totalNow?'text-[#067647]':'text-[#B42318]'}>{paid?rupiah(changeNow):'—'}</b></div>{paid && paidNum<totalNow && <p className="text-[12px] text-[#B42318] font-semibold mt-1">Uang kurang {rupiah(totalNow-paidNum)}.</p>}<div className="flex gap-2 mt-2">{[totalNow,50000,100000].map(v=><button key={v} onClick={()=>setPaid(String(v))} className="flex-1 bg-[#F2F4F7] rounded-lg py-2 text-[12px] font-bold">{rupiah(v)}</button>)}</div></div>}
                {payment!=='Tunai' && <div className="mt-3 bg-[#F2F4F7] rounded-xl p-3 text-[13px] flex gap-2">{payment==='QRIS'?<QrCode size={18}/>:<CreditCard size={18}/>} {payment==='QRIS'?'Tampilkan QR ke customer untuk pembayaran.':'Konfirmasi transfer sudah masuk sebelum menyelesaikan.'}</div>}
                {kasirMsg && <p className="text-[13px] font-semibold text-[#B42318] mt-3">{kasirMsg}</p>}
                <button disabled={busy} onClick={handlePay} className="btn w-full bg-[var(--orange)] text-white mt-4 !py-[15px] text-[16px]"><Banknote size={19}/> Bayar {rupiah(totalNow)}</button>
              </div>
            </div>
          )}
        </div>}

        {view==='transaksi' && <div>
          <h1 className="text-[26px] font-extrabold">Transaksi</h1><p className="text-[13px] text-[#667085] mt-1">{visibleTxs.length} transaksi • Total {rupiah(visibleTxs.reduce((s,t)=>s+t.total,0))}</p>
          <div className="space-y-2 mt-4">{visibleTxs.filter(t=>!search||t.plat.includes(search.toUpperCase())||t.customerName.toLowerCase().includes(search.toLowerCase())).slice().reverse().map(t=>(
            <div key={t.id} className="card p-3"><div className="flex items-start gap-3"><div className="w-11 h-11 rounded-xl bg-[var(--navy)] text-white flex flex-col items-center justify-center leading-none"><span className="text-[10px]">Rp</span><span className="text-[12px] font-extrabold">{(t.total/1000).toFixed(0)}k</span></div><div className="flex-1 min-w-0"><div className="font-bold text-[14px] truncate">{t.plat} • {t.service}</div><div className="text-[12px] text-[#667085]">{t.customerName} • {t.vehicleType}</div><div className="text-[12px] text-[#667085]">Kasir: {t.kasir_input||t.createdBy} • Pekerja: {t.pekerja_cuci||t.employee}</div><div className="text-[12px] text-[#667085]">{fmtDate(t.date)} {t.time} • {t.payment} {t.discount>0 && <span className="text-[#B54708] font-bold">• Diskon {rupiah(t.discount)}</span>}</div></div><div className="text-right shrink-0"><div className="font-extrabold">{rupiah(t.total)}</div>{user?.role==='karyawan' ? <button onClick={()=>{setDelTx(t); setDelReason('');}} className="text-[11px] font-bold text-[#B42318] bg-red-50 px-2 py-1.5 rounded-lg mt-1 flex items-center gap-1 justify-center"><Trash2 size={12}/> Ajukan Hapus</button> : <button onClick={()=>{setDelTx(t); setDelReason('');}} className="text-[11px] font-bold text-white bg-[#E02424] px-2 py-1.5 rounded-lg mt-1 flex items-center gap-1 justify-center"><Trash2 size={12}/> Hapus</button>}</div></div></div>
          ))}{visibleTxs.length===0 && <p className="card p-4 text-[13px] text-[#667085]">Belum ada transaksi.</p>}</div>
          {delTx && <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 pt-[max(1rem,var(--safe-area-inset-top))] pb-6"><div className="min-h-full flex items-end sm:items-center justify-center px-3"><div className="bg-white w-full max-w-md rounded-[24px] p-5"><h3 className="font-extrabold text-[18px]">{user?.role==='karyawan'?'Ajukan Hapus Transaksi':'Hapus Transaksi'}</h3><p className="text-[13px] text-[#667085] mt-1 [overflow-wrap:anywhere]">{delTx.plat} • {delTx.service} • {rupiah(delTx.total)}</p><label className="label mt-4">Alasan</label><textarea className="field" rows={3} value={delReason} onChange={e=>setDelReason(e.target.value)} placeholder="Contoh: Salah input plat / transaksi ganda" /><p className="text-[12px] text-[#667085] mt-1">{user?.role==='karyawan'?'Alasan wajib diisi untuk pengajuan ke owner.':'Alasan opsional. Menghapus juga mengurangi jumlah cuci & riwayat customer plat ini.'}</p><div className="grid grid-cols-2 gap-2 mt-4"><button onClick={()=>setDelTx(null)} className="btn bg-[#F2F4F7]">Batal</button><button disabled={busy} onClick={async()=>{ if(user?.role==='karyawan' && !delReason.trim()){setNotice('Isi alasan dulu.');return;} if(user?.role==='karyawan'){ try{ await api('records.create',{collection:'kasir_appr',value:{id:uid(),txId:delTx.id,plat:delTx.plat,reason:delReason,by:user.name,status:'Menunggu',date:todayStr()},idempotency_key:'appr-'+delTx.id+'-'+uid()}); await reloadAll(); setNotice('Pengajuan hapus terkirim ke owner.'); }catch{ setNotice('Pengajuan tersimpan di layar ini.'); } setDelTx(null); } else { const tx=delTx; setDelTx(null); await deleteTransactionWithCustomer(tx,delReason); } }} className="btn bg-[#E02424] text-white">{user?.role==='karyawan'?'Kirim Pengajuan':'Ya, Hapus'}</button></div></div></div></div>}
        </div>}

        {view==='customer' && <div>
          <div className="flex items-start justify-between gap-2"><div><h1 className="text-[26px] font-extrabold">Customer</h1><p className="text-[13px] text-[#667085] mt-1">Tersimpan otomatis dari transaksi.</p></div><button onClick={()=>{setCustForm({id:'',plat:'',name:'',phone:''}); setShowCustForm(true);}} className="btn bg-[var(--orange)] text-white shrink-0"><Plus size={16}/> Tambah</button></div>
          {showCustForm && <div className="card p-4 mt-4"><label className="label">Plat Nomor</label><input className="field mono uppercase" value={custForm.plat} onChange={e=>setCustForm({...custForm,plat:e.target.value.toUpperCase()})}/><label className="label mt-3">Nama</label><input className="field" value={custForm.name} onChange={e=>setCustForm({...custForm,name:e.target.value})}/><label className="label mt-3">No HP</label><input className="field" value={custForm.phone} onChange={e=>setCustForm({...custForm,phone:e.target.value})}/><div className="grid grid-cols-2 gap-2 mt-3"><button onClick={()=>setShowCustForm(false)} className="btn bg-[#F2F4F7]">Batal</button><button onClick={async()=>{ if(!custForm.plat||!custForm.name){setNotice('Plat & nama wajib diisi.');return;} const val={id:custForm.id||uid(),plat:custForm.plat,name:custForm.name,phone:custForm.phone,washCount:custs.find(c=>c.id===custForm.id)?.washCount||0,lastVisit:custs.find(c=>c.id===custForm.id)?.lastVisit||todayStr()}; try{ const all=await api('records.list',{collection:'kasir_customer'}); const rec=all.records.find((r:any)=>r.value.id===val.id); if(rec) await api('records.replace',{collection:'kasir_customer',id:rec.id,value:val}); else await api('records.create',{collection:'kasir_customer',value:val,idempotency_key:'cust-'+val.id}); await reloadAll(); }catch{ setCusts(custForm.id?custs.map(c=>c.id===custForm.id?val as any:c):[...custs,val as any]); } setShowCustForm(false); setNotice('Customer berhasil disimpan.'); }} className="btn bg-[var(--navy)] text-white">Simpan</button></div></div>}
          <div className="space-y-2 mt-4">{custs.filter(c=>!search||c.plat.includes(search.toUpperCase())||c.name.toLowerCase().includes(search.toLowerCase())).map(c=>(
            <div key={c.id} className="card p-3"><div className="flex gap-3"><div className="w-11 h-11 rounded-full bg-[var(--orange-2)] flex items-center justify-center font-extrabold">{c.name.charAt(0)||'C'}</div><div className="flex-1 min-w-0"><div className="font-bold truncate">{c.name} • <span className="mono">{c.plat}</span></div><div className="text-[12px] text-[#667085]">{c.phone||'No HP belum diisi'} • Terakhir {fmtDate(c.lastVisit)}</div><div className="mt-1"><span className="chip bg-[#ECFDF3] text-[#067647]">{c.washCount}x cuci</span></div></div><div className="flex flex-col gap-1 shrink-0"><button onClick={()=>{setCustForm({id:c.id,plat:c.plat,name:c.name,phone:c.phone}); setShowCustForm(true);}} className="text-[11px] font-bold bg-[#F2F4F7] px-2 py-1 rounded-lg flex items-center gap-1"><Edit3 size={12}/> Edit</button><button onClick={()=>setSelectedCust(selectedCust?.id===c.id?null:c)} className="text-[11px] font-bold bg-[#F2F4F7] px-2 py-1 rounded-lg">Riwayat</button></div></div>
            {selectedCust?.id===c.id && <div className="mt-3 border-t pt-3 space-y-1">{txs.filter(t=>t.plat===c.plat).slice().reverse().map(t=><div key={t.id} className="flex justify-between text-[12px]"><span>{fmtDate(t.date)} • {t.service}</span><b>{rupiah(t.total)}</b></div>)}{txs.filter(t=>t.plat===c.plat).length===0 && <p className="text-[12px] text-[#667085]">Belum ada riwayat cuci.</p>}</div>}
            </div>))}{custs.length===0 && <p className="card p-4 text-[13px] text-[#667085]">Belum ada customer.</p>}</div>
        </div>}

        {view==='harga' && <div>
          <h1 className="text-[26px] font-extrabold">Harga & Diskon</h1>
          <h2 className="font-extrabold mt-5">Harga per Layanan & Jenis</h2>
          <div className="card p-4 mt-2"><div className="grid grid-cols-2 gap-3"><div><label className="label">Layanan</label><select className="field" value={priceForm.service} onChange={e=>setPriceForm({...priceForm,service:e.target.value})}>{services.map(s=><option key={s}>{s}</option>)}</select></div><div><label className="label">Jenis Kendaraan</label><select className="field" value={priceForm.vehicleType} onChange={e=>setPriceForm({...priceForm,vehicleType:e.target.value})}>{vehicleTypes.map(s=><option key={s}>{s}</option>)}</select></div></div><label className="label mt-3">Harga (Rp)</label><input className="field mono" inputMode="numeric" value={formatDigits(priceForm.price)} onChange={e=>setPriceForm({...priceForm,price:parseDigits(e.target.value)})} placeholder="18.000"/><button onClick={async()=>{ if(!priceForm.price){setNotice('Isi harga dulu.');return;} const exist=prices.find(p=>p.service===priceForm.service&&p.vehicleType===priceForm.vehicleType); const val={id:exist?.id||uid(),service:priceForm.service,vehicleType:priceForm.vehicleType,price:Number(priceForm.price)}; try{ const all=await api('records.list',{collection:'kasir_price'}); const rec=all.records.find((r:any)=>r.value.id===val.id); if(rec) await api('records.replace',{collection:'kasir_price',id:rec.id,value:val}); else await api('records.create',{collection:'kasir_price',value:val,idempotency_key:'price-'+val.id}); await reloadAll(); }catch{ setPrices(exist?prices.map(p=>p.id===exist.id?val:p):[...prices,val]); } setNotice('Harga berhasil disimpan.'); setPriceForm({...priceForm,price:''}); }} className="btn w-full bg-[var(--navy)] text-white mt-3">Simpan / Perbarui Harga</button>
          <div className="flex gap-2 mt-4"><input className="field" value={newVehicle} onChange={e=>setNewVehicle(e.target.value)} placeholder="Jenis baru: misal Trail"/><button onClick={()=>{ if(!newVehicle.trim())return; const v=newVehicle.trim(); if(!vehicleTypes.includes(v)){ setPrices([...prices,{id:uid(),service:'Cuci Biasa',vehicleType:v,price:20000}]); setNotice('Jenis '+v+' ditambahkan. Atur harganya di atas.'); } setNewVehicle(''); }} className="btn bg-[var(--orange)] text-white shrink-0">+ Jenis</button></div>
          <div className="flex gap-2 mt-2"><input className="field" value={newService} onChange={e=>setNewService(e.target.value)} placeholder="Layanan baru: misal Cuci Helm"/><button onClick={()=>{ if(!newService.trim())return; const v=newService.trim(); if(!services.includes(v)){ setPrices([...prices,{id:uid(),service:v,vehicleType:'Matic',price:20000}]); setNotice('Layanan '+v+' ditambahkan.'); } setNewService(''); }} className="btn bg-[var(--orange)] text-white shrink-0">+ Layanan</button></div></div>
          <div className="mt-3 overflow-x-auto"><table className="w-full bg-white rounded-2xl overflow-hidden border text-[13px] min-w-[520px]"><thead className="bg-[var(--navy)] text-white"><tr><th className="text-left p-3">Layanan</th>{vehicleTypes.map(v=><th key={v} className="text-right p-3">{v}</th>)}</tr></thead><tbody>{services.map(s=><tr key={s} className="border-t"><td className="p-3 font-bold">{s}</td>{vehicleTypes.map(v=>{ const p=prices.find(x=>x.service===s&&x.vehicleType===v); return <td key={v} className="p-3 text-right mono">{p?rupiah(p.price):'-'}</td>})}</tr>)}</tbody></table></div>

          <h2 className="font-extrabold mt-6">Diskon Otomatis</h2>
          <p className="text-[13px] text-[#667085] mt-1">Pilih jenis diskon, lalu atur nilai dan berlakunya. Jika beberapa diskon memenuhi syarat di Kasir, diskon terbesar dipakai otomatis — kasir bisa memilih diskon lain.</p>
          <div className="card p-4 mt-2">
            <div className="flex items-center justify-between"><h3 className="font-extrabold">{discForm.id?'Edit Diskon':'Tambah Diskon'}</h3>{discForm.id && <button onClick={()=>setDiscForm({id:'',name:'',kind:'vehicle',amountType:'percent',amount:'',vehicleType:'Semua',start:'',end:'',n:'10',preset:'Natal',active:true})} className="text-[12px] font-bold bg-[#F2F4F7] px-3 py-1.5 rounded-lg">Batal Edit</button>}</div>
            <label className="label mt-4">Jenis Diskon</label>
            <div className="grid grid-cols-3 gap-2">
              {[{id:'vehicle',label:'Jenis Kendaraan',Icon:Bike},{id:'count',label:'Jumlah Cuci',Icon:RefreshCw},{id:'special',label:'Hari Khusus',Icon:Gift}].map(o=><button key={o.id} onClick={()=>setDiscForm({...discForm,kind:o.id})} className={`py-3 px-1 rounded-xl border font-bold text-[12px] flex flex-col items-center gap-1 ${discForm.kind===o.id?'bg-[var(--navy)] text-white border-[var(--navy)]':'bg-white'}`}><o.Icon size={18}/> {o.label}</button>)}
            </div>
            <div className="mt-3"><label className="label">Nama Diskon</label><input className="field" value={discForm.name} onChange={e=>setDiscForm({...discForm,name:e.target.value})} placeholder={discForm.kind==='vehicle'?'Contoh: Diskon Matic Hemat':discForm.kind==='count'?'Contoh: Cuci ke-10 Hemat 50%':'Contoh: Promo Tumpek Landep, Natal, Promo Grand Opening'} /></div>
            {discForm.kind==='special' && <div className="mt-2"><p className="text-[12px] font-bold text-[#344054] mb-2">Pilihan cepat — klik untuk mengisi Nama Diskon (tetap bisa diubah):</p><div className="grid grid-cols-3 gap-2">{SPECIAL_PRESETS.filter(p=>p!=='Kustom').map(p=><button type="button" key={p} onClick={()=>setDiscForm({...discForm,name:p})} className={`min-h-[40px] px-2 py-2 rounded-xl text-[12px] font-bold border leading-tight break-words text-center ${discForm.name===p?'bg-[var(--navy)] text-white border-[var(--navy)]':'bg-white border-[var(--line)]'}`}>{p}</button>)}</div></div>}
            <div className="grid grid-cols-2 gap-3 mt-3"><div><label className="label">Jenis Nilai Diskon</label><select className="field" value={discForm.amountType} onChange={e=>setDiscForm({...discForm,amountType:e.target.value as 'percent'|'nominal'})}><option value="percent">Persen (%)</option><option value="nominal">Nominal (Rp)</option></select></div><div><label className="label">{discForm.amountType==='percent'?'Besar Diskon (%)':'Besar Diskon (Rp)'}</label><input className="field" inputMode="numeric" value={discForm.amountType==='nominal' ? formatDigits(discForm.amount) : discForm.amount} onChange={e=>setDiscForm({...discForm,amount:parseDigits(e.target.value)})} placeholder={discForm.amountType==='percent'?'20':'5.000'}/></div></div>
            {discForm.kind==='count' && <div className="mt-3"><label className="label">Berlaku Setiap Cuci Ke- (N)</label><input className="field" inputMode="numeric" value={discForm.n} onChange={e=>setDiscForm({...discForm,n:e.target.value.replace(/[^0-9]/g,'')})}/><p className="text-[12px] text-[#667085] mt-1">Contoh: N = 10 berarti diskon aktif pada cuci ke-10, ke-20, ke-30, dan seterusnya untuk plat yang sama.</p></div>}
            {discForm.kind==='special' && <div className="space-y-3 mt-3"><div><label className="label">Tanggal Mulai</label><input type="date" className="field" value={discForm.start} onChange={e=>setDiscForm({...discForm,start:e.target.value})}/></div><div><label className="label">Tanggal Selesai</label><input type="date" className="field" value={discForm.end} onChange={e=>setDiscForm({...discForm,end:e.target.value})}/></div></div>}
            <label className="label mt-3">Berlaku untuk Jenis Kendaraan</label><select className="field" value={discForm.vehicleType} onChange={e=>setDiscForm({...discForm,vehicleType:e.target.value})}><option>Semua</option>{vehicleTypes.map(v=><option key={v}>{v}</option>)}</select>
            <label className="label mt-3">Status</label><div className="grid grid-cols-2 gap-2"><button onClick={()=>setDiscForm({...discForm,active:true})} className={`py-2.5 rounded-xl border font-bold text-[13px] ${discForm.active?'bg-[#ECFDF3] border-[#ABEFC6] text-[#067647]':'bg-white'}`}>Aktif</button><button onClick={()=>setDiscForm({...discForm,active:false})} className={`py-2.5 rounded-xl border font-bold text-[13px] ${!discForm.active?'bg-[#F2F4F7] border-[var(--line)] text-[#667085]':'bg-white'}`}>Tidak Aktif</button></div>
            <button onClick={saveDisc} className="btn w-full bg-[var(--orange)] text-white mt-4">{discForm.id?'Perbarui Diskon':'Tambah Diskon'}</button>
          </div>
          <div className="space-y-2 mt-3">{discs.map(d=>{
            const TypeIcon=d.kind==='vehicle'?Bike:d.kind==='count'?RefreshCw:Gift;
            const isActive=d.active!==false;
            return <div key={d.id} className="card p-3"><div className="flex items-start gap-3"><div className="w-11 h-11 rounded-xl bg-[var(--orange-2)] flex items-center justify-center font-extrabold text-[var(--orange)] shrink-0"><TypeIcon size={20}/></div><div className="flex-1 min-w-0"><div className="flex flex-wrap items-center gap-1.5"><span className="font-bold text-[14px] [overflow-wrap:anywhere]">{d.name}</span><span className={`chip ${isActive?'bg-[#ECFDF3] text-[#067647]':'bg-[#F2F4F7] text-[#667085]'}`}>{isActive?'Aktif':'Tidak Aktif'}</span></div><div className="mt-1 flex flex-wrap gap-1"><span className="chip bg-[#F2F4F7] text-[#344054]">{discTypeLabel(d.kind)}</span><span className="chip bg-[var(--orange-2)] text-[#B54708]">{discAmountLabel(d)}</span><span className="chip bg-[#F2F4F7] text-[#344054]">{d.vehicleType==='Semua'?'Semua jenis':'Jenis: '+d.vehicleType}</span></div><div className="text-[12px] text-[#667085] mt-1">{d.kind==='count'?`Setiap cuci ke-${d.n} per plat` : d.kind==='special' ? ((d.start||d.end)?`${fmtDate(d.start)} s/d ${fmtDate(d.end)}`:'Tanggal belum diatur') : 'Berlaku setiap transaksi untuk jenis tersebut'}</div></div><div className="flex flex-col gap-1 shrink-0"><button onClick={()=>editDisc(d)} className="text-[11px] font-bold bg-[#F2F4F7] px-2 py-1.5 rounded-lg flex items-center justify-center gap-1"><Edit3 size={12}/> Edit</button><button onClick={()=>toggleDisc(d)} className={`text-[11px] font-bold px-2 py-1.5 rounded-lg flex items-center justify-center gap-1 ${isActive?'bg-[#FFFAEB] text-[#B54708]':'bg-[#ECFDF3] text-[#067647]'}`}><Power size={12}/> {isActive?'Nonaktifkan':'Aktifkan'}</button><button onClick={()=>setDiscToDelete(d)} className="text-[11px] font-bold text-[#B42318] bg-red-50 px-2 py-1.5 rounded-lg flex items-center justify-center gap-1"><Trash2 size={12}/> Hapus</button></div></div></div>})}{discs.length===0 && <p className="card p-4 text-[13px] text-[#667085]">Belum ada diskon. Tambah diskon di atas.</p>}</div>
        </div>}

        {view==='rekap' && <div>
          <h1 className="text-[26px] font-extrabold">Rekap Cuci</h1>
          <div className="card p-3 mt-4 flex gap-2 overflow-x-auto no-scrollbar">{[['hari','Hari Ini'],['7','7 Hari'],['bulan','Bulan Ini'],['custom','Custom']].map(([id,lb])=><button key={id} onClick={()=>setRekapPeriod(id)} className={`px-4 py-2 rounded-full text-[13px] font-bold whitespace-nowrap ${rekapPeriod===id?'bg-[var(--navy)] text-white':'bg-[#F2F4F7]'}`}>{lb}</button>)}</div>
          {rekapPeriod==='custom' && <div className="card p-3 mt-2 grid grid-cols-2 gap-2"><input type="date" className="field" value={rekapStart} onChange={e=>setRekapStart(e.target.value)}/><input type="date" className="field" value={rekapEnd} onChange={e=>setRekapEnd(e.target.value)}/></div>}
          <div className="grid grid-cols-2 gap-3 mt-4"><div className="card p-4"><div className="text-[11px] font-bold text-[#667085]">TOTAL CUCI</div><div className="text-[24px] font-extrabold">{rekapRows.reduce((s,r)=>s+r.count,0)}x</div></div><div className="card p-4"><div className="text-[11px] font-bold text-[#667085]">TOTAL OMZET</div><div className="text-[20px] font-extrabold text-[var(--orange)]">{rupiah(rekapRows.reduce((s,r)=>s+r.total,0))}</div></div></div>
          <button onClick={()=>setPreviewDoc('rekap')} className="btn w-full bg-[var(--navy)] text-white mt-3"><FileText size={17}/> Lihat Preview Rekap</button>
          <div className="space-y-2 mt-4">{rekapRows.map(r=><div key={r.plat} className="card p-3 flex items-center gap-3"><div className="w-11 h-11 rounded-xl bg-[var(--navy)] text-white flex items-center justify-center font-extrabold text-[12px]">{r.count}x</div><div className="flex-1 min-w-0"><div className="font-bold truncate">{r.plat} • {r.name}</div><div className="text-[12px] text-[#667085]">Terakhir: {fmtDate(r.last)}</div></div><div className="font-extrabold">{rupiah(r.total)}</div></div>)}{rekapRows.length===0 && <p className="card p-4 text-[13px] text-[#667085]">Tidak ada cuci pada periode ini.</p>}</div>
        </div>}

        {view==='laporan' && <div>
          <h1 className="text-[26px] font-extrabold">Laporan Keuangan</h1>
          <div className="card p-3 mt-4 flex gap-2 overflow-x-auto no-scrollbar">{[['hari','Harian'],['minggu','Mingguan'],['bulan','Bulanan'],['tahun','Tahunan'],['custom','Bebas']].map(([id,lb])=><button key={id} onClick={()=>setPeriod(id)} className={`px-4 py-2 rounded-full text-[13px] font-bold whitespace-nowrap ${period===id?'bg-[var(--navy)] text-white':'bg-[#F2F4F7]'}`}>{lb}</button>)}</div>
          {period==='custom' && <div className="card p-3 mt-2 grid grid-cols-2 gap-2"><input type="date" className="field" value={customStart} onChange={e=>setCustomStart(e.target.value)}/><input type="date" className="field" value={customEnd} onChange={e=>setCustomEnd(e.target.value)}/></div>}
          <p className="text-[12px] text-[#667085] mt-2">Periode: {fmtDate(repRange.start)} s/d {fmtDate(repRange.end)}</p>
          <div className="grid grid-cols-3 gap-2 mt-3"><div className="card p-3"><div className="text-[10px] font-bold text-[#667085]">OMZET</div><div className="font-extrabold text-[15px] mt-1 [overflow-wrap:anywhere]">{rupiah(omzet)}</div></div><div className="card p-3"><div className="text-[10px] font-bold text-[#667085]">TRANSAKSI</div><div className="font-extrabold text-[15px] mt-1">{filteredTxs.length}x</div></div><div className="card p-3"><div className="text-[10px] font-bold text-[#667085]">RATA-RATA</div><div className="font-extrabold text-[15px] mt-1 [overflow-wrap:anywhere]">{rupiah(avg)}</div></div></div>
          <div className="card p-4 mt-3"><div className="flex justify-between items-center"><h2 className="font-extrabold flex items-center gap-2"><TrendingUp size={18}/> Grafik Omzet</h2><span className="text-[11px] text-[#667085]">Per tanggal</span></div><div className="mt-4 flex items-end gap-2 h-[120px]">{daily.length===0 ? <p className="text-[13px] text-[#667085]">Belum ada data pada periode ini.</p> : daily.map(([d,v])=><div key={d} className="flex-1 flex flex-col items-center gap-1"><div className="w-full bg-[var(--orange)] rounded-t-lg min-h-[6px]" style={{height:Math.max(6,(v/maxDay)*96)}}></div><span className="text-[9px] text-[#667085]">{new Date(d+'T00:00:00').getDate()}/{new Date(d+'T00:00:00').getMonth()+1}</span><span className="text-[9px] font-bold [overflow-wrap:anywhere]">{(v/1000).toFixed(0)}k</span></div>)}</div></div>
          <div className="grid sm:grid-cols-3 gap-3 mt-3">
            <div className="card p-4"><h3 className="font-extrabold text-[14px] flex items-center gap-1"><Wallet size={16}/> Per Metode Bayar</h3><div className="mt-2 space-y-2">{Object.entries(byPay).map(([k,v])=><div key={k} className="flex justify-between text-[13px]"><span>{k}</span><b>{rupiah(v)}</b></div>)}{Object.keys(byPay).length===0 && <p className="text-[12px] text-[#667085]">Tidak ada data.</p>}</div></div>
            <div className="card p-4"><h3 className="font-extrabold text-[14px] flex items-center gap-1"><Sparkles size={16}/> Per Layanan</h3><div className="mt-2 space-y-2">{Object.entries(byService).map(([k,v])=><div key={k} className="flex justify-between text-[13px]"><span>{k} ({v.n}x)</span><b>{rupiah(v.v)}</b></div>)}{Object.keys(byService).length===0 && <p className="text-[12px] text-[#667085]">Tidak ada data.</p>}</div></div>
            <div className="card p-4"><h3 className="font-extrabold text-[14px] flex items-center gap-1"><UserRound size={16}/> Per Kasir (penginput)</h3><div className="mt-2 space-y-2">{Object.entries(byEmp).map(([k,v])=><div key={k} className="flex justify-between text-[13px]"><span>{k} ({v.n}x)</span><b>{rupiah(v.v)}</b></div>)}{Object.keys(byEmp).length===0 && <p className="text-[12px] text-[#667085]">Tidak ada data.</p>}</div></div>
            <div className="card p-4"><h3 className="font-extrabold text-[14px] flex items-center gap-1"><UserRound size={16}/> Per Pekerja Cuci</h3><div className="mt-2 space-y-2">{Object.entries(byWorker).map(([k,v])=><div key={k} className="flex justify-between text-[13px]"><span>{k} ({v.n}x)</span><b>{rupiah(v.v)}</b></div>)}{Object.keys(byWorker).length===0 && <p className="text-[12px] text-[#667085]">Tidak ada data.</p>}</div></div>
          </div>
          <div className="grid grid-cols-2 gap-2 mt-4"><button onClick={exportCSV} className="btn bg-white border border-[var(--line)]"><FileText size={17}/> Export Excel (CSV)</button><button onClick={()=>setPreviewDoc('laporan')} className="btn bg-[var(--navy)] text-white"><FileText size={17}/> Lihat Preview PDF</button></div>
          <div className="card p-4 mt-3"><h3 className="font-extrabold">Rincian Transaksi</h3><div className="mt-2 space-y-2">{filteredTxs.slice().reverse().map(t=><div key={t.id} className="flex justify-between text-[13px] border-b border-dashed pb-2"><span className="min-w-0"><b>{t.plat}</b> • {t.service}<br/><span className="text-[#667085] text-[12px]">{fmtDate(t.date)} • Kasir {t.kasir_input||t.createdBy} • Pekerja {t.pekerja_cuci||t.employee} • {t.payment}</span></span><b className="shrink-0 ml-2">{rupiah(t.total)}</b></div>)}{filteredTxs.length===0 && <p className="text-[12px] text-[#667085]">Tidak ada transaksi.</p>}</div></div>
        </div>}

        {view==='karyawan' && <div>
          <h1 className="text-[26px] font-extrabold">Karyawan</h1><p className="text-[13px] text-[#667085] mt-1">Owner mengatur menu yang boleh dibuka. Nama di sini langsung menjadi pilihan di dropdown Kasir.</p>
          <div className="flex flex-wrap gap-2 mt-4"><button onClick={()=>{setEmpForm({id:'',name:'',username:'',password:'',role:'Karyawan',menus:['kasir','transaksi']}); setShowEmpForm(true);}} className="btn bg-[var(--orange)] text-white"><Plus size={16}/> Tambah Karyawan</button><button disabled={busy} onClick={addSampleEmployees} className="btn bg-white border border-[var(--line)]"><Users size={16}/> Isi 2 Karyawan Contoh</button></div>
          {showEmpForm && <div className="card p-4 mt-4"><h2 className="font-extrabold">{empForm.id?'Edit Karyawan':'Tambah Karyawan'}</h2><label className="label mt-3">Nama Lengkap</label><input className="field" value={empForm.name} onChange={e=>setEmpForm({...empForm,name:e.target.value})} placeholder="Nama karyawan"/><div className="grid grid-cols-2 gap-3 mt-3"><div><label className="label">Username</label><input className="field" value={empForm.username} onChange={e=>setEmpForm({...empForm,username:e.target.value})} placeholder="username"/></div><div><label className="label">Password</label><input className="field" value={empForm.password} onChange={e=>setEmpForm({...empForm,password:e.target.value})} placeholder="password"/></div></div><label className="label mt-3">Role</label><select className="field" value={empForm.role} onChange={e=>setEmpForm({...empForm,role:e.target.value})}><option>Karyawan</option><option>Kasir</option><option>Admin</option></select>
          <label className="label mt-4">Menu yang Boleh Dibuka</label><div className="grid grid-cols-2 gap-2">{MENUS.map(m=><label key={m.id} className="flex items-center gap-2 bg-[#F2F4F7] rounded-xl px-3 py-2 text-[13px] font-semibold"><input type="checkbox" checked={empForm.menus.includes(m.id)} onChange={()=>setEmpForm({...empForm,menus:empForm.menus.includes(m.id)?empForm.menus.filter(x=>x!==m.id):[...empForm.menus,m.id]})} className="accent-[#FF7A00] w-4 h-4"/><m.Icon size={16}/>{m.label}</label>)}</div>
          <div className="grid grid-cols-2 gap-2 mt-4"><button onClick={()=>{ setEmpForm({id:'',name:'',username:'',password:'',role:'Karyawan',menus:['kasir','transaksi']}); setShowEmpForm(false); if(empReturnToKasir){ setEmpReturnToKasir(false); setView('kasir'); } }} className="btn bg-[#F2F4F7]">Batal</button><button disabled={busy} onClick={async()=>{ if(!empForm.name.trim()){setNotice('Nama karyawan wajib diisi. Isi nama dulu sebelum menyimpan.');return;} if(!empForm.username.trim()||!empForm.password){setNotice('Username & password wajib diisi.');return;} const val={id:empForm.id||uid(),name:empForm.name.trim(),username:empForm.username.trim(),password:empForm.password,role:empForm.role,menus:empForm.menus,active:true}; const shouldReturn=empReturnToKasir; setBusy(true); try{ const all=await api('records.list',{collection:'kasir_emp'}); const rec=all.records.find((r:any)=>r.value.id===val.id); if(rec) await api('records.replace',{collection:'kasir_emp',id:rec.id,value:val}); else await api('records.create',{collection:'kasir_emp',value:val,idempotency_key:'emp-'+val.id}); await reloadAll(); }catch(e){ setBusy(false); setNotice('Karyawan belum tersimpan ke kasir_emp. Periksa koneksi lalu coba lagi.'); return; } setBusy(false); setEmpForm({id:'',name:'',username:'',password:'',role:'Karyawan',menus:['kasir','transaksi']}); setShowEmpForm(false); setEmpReturnToKasir(false); if(shouldReturn){ setView('kasir'); setNotice('Karyawan '+val.name+' berhasil disimpan ke kasir_emp. Dropdown pekerja di Kasir sudah diperbarui.'); } else setNotice('Karyawan '+val.name+' berhasil disimpan ke kasir_emp.'); }} className="btn bg-[var(--navy)] text-white">Simpan Karyawan</button></div></div>}
          <div className="space-y-2 mt-4">{emps.map(e=><div key={e.id} className="card p-3 flex gap-3"><div className="w-11 h-11 rounded-full bg-[var(--navy)] text-white flex items-center justify-center font-extrabold">{e.name.charAt(0)}</div><div className="flex-1 min-w-0"><div className="font-bold truncate">{e.name} <span className="chip bg-[#F2F4F7] ml-1">{e.role}</span></div><div className="text-[12px] text-[#667085]">@{e.username} • {e.menus.length} menu diizinkan</div><div className="text-[11px] text-[#667085] mt-1 [overflow-wrap:anywhere]">{e.menus.map(id=>MENUS.find(m=>m.id===id)?.label).join(', ')}</div></div><div className="flex flex-col gap-1 shrink-0"><button onClick={()=>{setEmpForm({id:e.id,name:e.name,username:e.username,password:e.password,role:e.role,menus:e.menus}); setShowEmpForm(true);}} className="text-[12px] font-bold bg-[#F2F4F7] px-3 py-1 rounded-lg h-fit flex items-center gap-1"><Edit3 size={13}/> Edit</button><button onClick={()=>setEmpToDelete(e)} className="text-[12px] font-bold text-[#B42318] bg-red-50 px-3 py-1 rounded-lg h-fit flex items-center gap-1"><Trash2 size={13}/> Hapus</button></div></div>)}{emps.length===0 && <p className="card p-4 text-[13px] text-[#667085]">Belum ada karyawan. Tambah di atas atau isi data contoh.</p>}</div>
          <div className="card p-4 mt-3 bg-[#FFFBEB]"><p className="text-[13px] font-semibold text-[#7A2E0E]">Karyawan hanya melihat transaksi yang ia input sendiri. Owner melihat semua transaksi.</p></div>
        </div>}

        {view==='persetujuan' && <div>
          <h1 className="text-[26px] font-extrabold">Persetujuan</h1><p className="text-[13px] text-[#667085] mt-1">Pengajuan hapus transaksi dari karyawan.</p>
          <div className="space-y-2 mt-4">{apprs.map(a=>{ const tx=txs.find(t=>t.id===a.txId); return <div key={a.id} className="card p-4"><div className="flex justify-between gap-2"><div className="font-bold">{a.plat} • {tx?.service||'Transaksi'}</div><span className={`chip ${a.status==='Menunggu'?'bg-[#FFFAEB] text-[#B54708]':a.status==='Disetujui'?'bg-[#ECFDF3] text-[#067647]':'bg-red-50 text-[#B42318]'}`}>{a.status}</span></div><p className="text-[13px] text-[#475467] mt-1 [overflow-wrap:anywhere]">Alasan: {a.reason}</p><p className="text-[12px] text-[#667085]">Diajukan oleh {a.by} • {fmtDate(a.date)} {tx && <span>• {rupiah(tx.total)}</span>}</p>{user?.role==='owner' && a.status==='Menunggu' && <div className="grid grid-cols-2 gap-2 mt-3"><button onClick={async()=>{ try{ const all=await api('records.list',{collection:'kasir_appr'}); const rec=all.records.find((r:any)=>r.value.id===a.id); if(rec) await api('records.replace',{collection:'kasir_appr',id:rec.id,value:{...a,status:'Ditolak'}}); await reloadAll(); }catch{ setApprs(apprs.map(x=>x.id===a.id?{...x,status:'Ditolak'}:x)); } setNotice('Pengajuan ditolak. Transaksi tetap tersimpan.'); }} className="btn bg-[#F2F4F7]">Tolak</button><button onClick={async()=>{ try{ const allA=await api('records.list',{collection:'kasir_appr'}); const recA=allA.records.find((r:any)=>r.value.id===a.id); if(recA) await api('records.replace',{collection:'kasir_appr',id:recA.id,value:{...a,status:'Disetujui'}}); const allT=await api('records.list',{collection:'kasir_tx'}); const recT=allT.records.find((r:any)=>r.value.id===a.txId); if(recT) await api('records.delete',{collection:'kasir_tx',id:recT.id}); try{ const allC=await api('records.list',{collection:'kasir_customer'}); const recC=allC.records.find((r:any)=>r.value.plat===a.plat); if(recC) await api('records.replace',{collection:'kasir_customer',id:recC.id,value:{...recC.value,washCount:Math.max(0,(Number(recC.value.washCount)||0)-1)}}); }catch{} await reloadAll(); setTxs(prev=>prev.filter(t=>t.id!==a.txId)); }catch{ setApprs(apprs.map(x=>x.id===a.id?{...x,status:'Disetujui'}:x)); setTxs(txs.filter(t=>t.id!==a.txId)); } setNotice('Pengajuan disetujui. Transaksi berhasil dihapus.'); }} className="btn bg-[var(--orange)] text-white">Setujui & Hapus</button></div>}</div>})}{apprs.length===0 && <p className="card p-4 text-[13px] text-[#667085]">Belum ada pengajuan hapus.</p>}</div>
        </div>}

        {view==='inventori' && <div>
          <h1 className="text-[26px] font-extrabold">Inventori</h1>
          <div className="grid grid-cols-2 gap-3 mt-4"><div className="card p-4"><div className="text-[11px] font-bold text-[#667085]">TOTAL JUMLAH PERALATAN</div><div className="text-[24px] font-extrabold">{invs.filter(i=>i.type==='alat').reduce((s,i)=>s+(Number(i.stock)||0),0)} unit</div><div className="text-[12px] text-[#667085]">{invs.filter(i=>i.type==='alat').length} jenis alat</div></div><div className="card p-4"><div className="text-[11px] font-bold text-[#667085]">TOTAL STOK BAHAN</div><div className="text-[24px] font-extrabold">{invs.filter(i=>i.type==='bahan').reduce((s,i)=>s+(Number(i.stock)||0),0)}</div><div className="text-[12px] text-[#667085]">{invs.filter(i=>i.type==='bahan').length} jenis bahan</div></div></div>
          <div className="grid grid-cols-2 gap-2 mt-4"><button onClick={()=>setInvTab('alat')} className={`py-3 rounded-2xl font-extrabold flex items-center justify-center gap-2 ${invTab==='alat'?'bg-[var(--navy)] text-white':'bg-white border'}`}><Wrench size={18}/> Alat ({invs.filter(i=>i.type==='alat').length})</button><button onClick={()=>setInvTab('bahan')} className={`py-3 rounded-2xl font-extrabold flex items-center justify-center gap-2 ${invTab==='bahan'?'bg-[var(--navy)] text-white':'bg-white border'}`}><SprayCan size={18}/> Bahan ({invs.filter(i=>i.type==='bahan').length})</button></div>
          <div className="flex gap-2 mt-3"><button onClick={()=>{setInvForm({id:'',type:invTab,name:'',condition:'Baik',location:'Gudang',stock:'',unit:'pcs',minStock:'5',price:''}); setShowInvForm(true);}} className="btn flex-1 bg-[var(--orange)] text-white"><Plus size={16}/> Tambah {invTab==='alat'?'Alat':'Bahan'}</button><button onClick={downloadInvPdf} className="btn bg-white border border-[var(--line)]"><Download size={16}/> PDF</button></div>
          {showInvForm && <div className="card p-4 mt-3"><label className="label">Nama</label><input className="field" value={invForm.name} onChange={e=>setInvForm({...invForm,name:e.target.value})} placeholder="Nama alat / bahan"/>{invForm.type==='alat' ? <><div className="grid grid-cols-2 gap-2 mt-3"><div><label className="label">Jumlah Peralatan</label><input className="field" inputMode="numeric" value={invForm.stock} onChange={e=>setInvForm({...invForm,stock:e.target.value.replace(/[^0-9]/g,'')})} placeholder="2"/></div><div><label className="label">Satuan</label><input className="field" value={invForm.unit} onChange={e=>setInvForm({...invForm,unit:e.target.value})} placeholder="unit"/></div></div><label className="label mt-3">Kondisi</label><select className="field" value={invForm.condition} onChange={e=>setInvForm({...invForm,condition:e.target.value})}><option>Baik</option><option>Perlu Perbaikan</option><option>Rusak</option></select><label className="label mt-3">Lokasi</label><input className="field" value={invForm.location} onChange={e=>setInvForm({...invForm,location:e.target.value})}/></> : <><div className="grid grid-cols-3 gap-2 mt-3"><div><label className="label">Stok</label><input className="field" inputMode="numeric" value={invForm.stock} onChange={e=>setInvForm({...invForm,stock:e.target.value.replace(/[^0-9]/g,'')})}/></div><div><label className="label">Satuan</label><input className="field" value={invForm.unit} onChange={e=>setInvForm({...invForm,unit:e.target.value})}/></div><div><label className="label">Stok Min.</label><input className="field" inputMode="numeric" value={invForm.minStock} onChange={e=>setInvForm({...invForm,minStock:e.target.value.replace(/[^0-9]/g,'')})}/></div></div><label className="label mt-3">Harga (Rp)</label><input className="field mono" inputMode="numeric" value={formatDigits(invForm.price)} onChange={e=>setInvForm({...invForm,price:parseDigits(e.target.value)})} placeholder="0"/><label className="label mt-3">Lokasi</label><input className="field" value={invForm.location} onChange={e=>setInvForm({...invForm,location:e.target.value})}/></>}
          <div className="grid grid-cols-2 gap-2 mt-3"><button onClick={()=>setShowInvForm(false)} className="btn bg-[#F2F4F7]">Batal</button><button onClick={async()=>{ if(!invForm.name){setNotice('Nama wajib diisi.');return;} const val={id:invForm.id||uid(),type:invForm.type,name:invForm.name,condition:invForm.condition,location:invForm.location,stock:Number(invForm.stock||1),unit:invForm.unit,minStock:Number(invForm.minStock||0),price:Number(invForm.price||0)}; try{ const all=await api('records.list',{collection:'kasir_inv'}); const rec=all.records.find((r:any)=>r.value.id===val.id); if(rec) await api('records.replace',{collection:'kasir_inv',id:rec.id,value:val}); else await api('records.create',{collection:'kasir_inv',value:val,idempotency_key:'inv-'+val.id}); await api('records.create',{collection:'kasir_hist',value:{id:uid(),text:`${invForm.id?'Ubah':'Tambah'} ${val.type}: ${val.name} — stok ${val.stock} ${val.unit}, kondisi ${val.condition}`,date:todayStr(),time:new Date().toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'})},idempotency_key:'hist-'+uid()}); await reloadAll(); }catch{ setInvs(invForm.id?invs.map(x=>x.id===invForm.id?val:x):[...invs,val]); } setShowInvForm(false); setNotice('Inventori berhasil disimpan.'); }} className="btn bg-[var(--navy)] text-white">Simpan</button></div></div>}
          <div className="space-y-2 mt-4">{invs.filter(i=>i.type===invTab).map(i=><div key={i.id} className="card p-3"><div className="flex gap-3"><div className="w-11 h-11 rounded-xl bg-[#F2F4F7] flex items-center justify-center text-[var(--navy)]">{i.type==='alat'?<Wrench size={20}/>:<SprayCan size={20}/>}</div><div className="flex-1 min-w-0"><div className="font-bold truncate">{i.name}</div><div className="text-[13px] mt-1"><span className="text-[#667085]">Jumlah: </span><b>{i.stock} {i.unit||'unit'}</b>{i.type==='bahan' && i.stock<=i.minStock && <span className="text-[#B42318] font-bold"> • Menipis!</span>}</div><div className="text-[12px] text-[#667085] mt-0.5">Kondisi: <span className={`font-bold ${i.condition==='Baik'?'text-[#067647]':i.condition==='Perlu Perbaikan'?'text-[#B54708]':'text-[#B42318]'}`}>{i.condition}</span></div><div className="text-[12px] text-[#667085]">Lokasi: {i.location}{i.type==='bahan' && <> • {rupiah(i.price)} / {i.unit}</>}</div></div><button onClick={()=>{setInvForm({id:i.id,type:i.type,name:i.name,condition:i.condition,location:i.location,stock:String(i.stock),unit:i.unit,minStock:String(i.minStock),price:String(i.price)}); setShowInvForm(true);}} className="shrink-0 text-[12px] font-bold bg-[#F2F4F7] px-3 py-1 rounded-lg h-fit">Edit</button></div>
          {(()=>{ const lu=lastUpdateFor(i.id); return lu ? <p className="text-[12px] text-[#667085] mt-2">Terakhir update: {fmtDate(lu.date)} • {lu.period||'—'} • Stok {lu.beforeStock} → {lu.afterStock}{lu.beforeCondition ? ` • Kondisi ${lu.beforeCondition} → ${lu.afterCondition}` : ''} • {lu.by||''}</p> : null; })()}
          <div className="flex gap-2 mt-2"><button onClick={()=>{ setInvUpdateId(invUpdateId===i.id?null:i.id); setInvUpdate({period:'Mingguan',date:todayStr(),stock:String(i.stock),condition:i.condition,note:''}); }} className="flex-1 bg-[var(--navy)] text-white rounded-lg py-2 text-[12px] font-bold">Update Stok / Kondisi</button><button onClick={async()=>{ const val={...i,stock:i.stock+1}; try{ const all=await api('records.list',{collection:'kasir_inv'}); const rec=all.records.find((r:any)=>r.value.id===i.id); if(rec) await api('records.replace',{collection:'kasir_inv',id:rec.id,value:val}); await reloadAll(); }catch{ setInvs(invs.map(x=>x.id===i.id?val:x)); } }} className="flex-1 bg-[#ECFDF3] text-[#067647] rounded-lg py-2 text-[12px] font-bold">+ Tambah Jumlah</button><button onClick={async()=>{ if(i.stock<=0)return; const val={...i,stock:i.stock-1}; try{ const all=await api('records.list',{collection:'kasir_inv'}); const rec=all.records.find((r:any)=>r.value.id===i.id); if(rec) await api('records.replace',{collection:'kasir_inv',id:rec.id,value:val}); await reloadAll(); }catch{ setInvs(invs.map(x=>x.id===i.id?val:x)); } }} className="flex-1 bg-[#FFFAEB] text-[#B54708] rounded-lg py-2 text-[12px] font-bold">− Kurangi Jumlah</button></div>
          {invUpdateId===i.id && <div className="mt-3 bg-[#F9FAFB] border rounded-2xl p-3"><div className="font-extrabold text-[13px]">Update {i.type==='alat'?'Stok / Kondisi':'Stok'} — {i.name}</div><p className="text-[12px] text-[#667085] mt-1">Sebelumnya: {i.stock} {i.unit}{i.type==='alat' ? ` • Kondisi ${i.condition}` : ''} • Oleh: {user?.name||'Owner'}</p><div className="grid grid-cols-2 gap-2 mt-3"><div><label className="label">Periode Update</label><select className="field" value={invUpdate.period} onChange={e=>setInvUpdate({...invUpdate,period:e.target.value as 'Mingguan'|'Bulanan'})}><option>Mingguan</option><option>Bulanan</option></select></div><div><label className="label">Tanggal Update</label><input type="date" className="field" value={invUpdate.date} onChange={e=>setInvUpdate({...invUpdate,date:e.target.value})} /></div></div><div className="grid grid-cols-2 gap-2 mt-2"><div><label className="label">Jumlah Baru</label><input className="field" inputMode="numeric" value={invUpdate.stock} onChange={e=>setInvUpdate({...invUpdate,stock:e.target.value.replace(/[^0-9]/g,'')})} /></div>{i.type==='alat' && <div><label className="label">Kondisi Baru</label><select className="field" value={invUpdate.condition} onChange={e=>setInvUpdate({...invUpdate,condition:e.target.value})}><option>Baik</option><option>Perlu Perbaikan</option><option>Rusak</option></select></div>}</div><label className="label mt-2">Catatan</label><textarea className="field" rows={2} value={invUpdate.note} onChange={e=>setInvUpdate({...invUpdate,note:e.target.value})} placeholder="Contoh: Stok opname mingguan, ada yang pecah" /><div className="grid grid-cols-2 gap-2 mt-3"><button onClick={()=>setInvUpdateId(null)} className="btn bg-white border">Batal</button><button disabled={busy} onClick={()=>saveInvUpdate(i)} className="btn bg-[var(--orange)] text-white">Simpan Update</button></div></div>}
          </div>)}{invs.filter(i=>i.type===invTab).length===0 && <p className="card p-4 text-[13px] text-[#667085]">Belum ada {invTab}. Tambah di atas.</p>}</div>
          <h2 className="font-extrabold mt-6 mb-2">Riwayat Perubahan</h2>
          <div className="flex gap-2 mb-2">{(['Semua','Mingguan','Bulanan'] as const).map(f=><button key={f} onClick={()=>setHistFilter(f)} className={`px-3 py-1.5 rounded-full text-[12px] font-bold ${histFilter===f?'bg-[var(--navy)] text-white':'bg-white border'}`}>{f}</button>)}</div>
          <div className="card p-3 space-y-2">{hist.filter(h=>histFilter==='Semua'||h.period===histFilter).slice().reverse().slice(0,20).map(h=><div key={h.id} className="flex gap-2 text-[12px]"><span className="text-[#667085] shrink-0">{fmtDate(h.date)} {h.time}</span><span className="[overflow-wrap:anywhere]">{h.text}{h.period && <span className="chip bg-[#F2F4F7] ml-1">{h.period}</span>}</span></div>)}{hist.filter(h=>histFilter==='Semua'||h.period===histFilter).length===0 && <p className="text-[12px] text-[#667085]">Belum ada riwayat.</p>}</div>
        </div>}

        {view==='pengaturan' && <div>
          <h1 className="text-[26px] font-extrabold">Pengaturan</h1>
          <div className="card p-4 mt-4"><h2 className="font-extrabold flex items-center gap-2"><Store size={18}/> Foto Usaha & Nama Aplikasi</h2><label className="label mt-4">Galeri Logo</label><p className="text-[12px] text-[#667085]">Klik salah satu logo di bawah — langsung jadi preview. Klik Simpan Brand untuk menyimpan.</p><div className="grid grid-cols-4 gap-2 mt-3">{LOGO_OPTIONS.map(opt=><button key={opt.id} type="button" onClick={()=>setBrandDraft({...brandDraft,logoId:opt.id})} aria-pressed={brandDraft.logoId===opt.id} aria-label={`Pilih logo ${opt.label}`} className={`p-2 rounded-2xl border flex flex-col items-center gap-1.5 ${brandDraft.logoId===opt.id?'border-[var(--orange)] bg-[var(--orange-2)] ring-2 ring-[var(--orange)]':'bg-white border-[var(--line)]'}`}><LogoMark logoId={opt.id} size={48} /><span className="text-[10px] font-bold leading-tight text-center [overflow-wrap:anywhere]">{opt.label}</span>{brandDraft.logoId===opt.id && <span className="text-[10px] font-extrabold text-[var(--orange)]">Terpilih</span>}</button>)}</div><div className="mt-3 bg-[#F2F4F7] rounded-2xl p-3 flex items-center gap-3"><LogoMark logoId={brandDraft.logoId} size={48} /><div><div className="font-extrabold text-[13px]">Preview logo: {logoLabel(brandDraft.logoId)}</div><div className="text-[12px] text-[#667085]">Logo ini tampil di header, struk, dan kop laporan setelah Simpan Brand.</div></div></div><label className="label mt-4">Pilih Foto Logo</label><div className="w-full bg-[#F9FAFB] border rounded-2xl p-4 flex flex-col items-center justify-center text-center"><BusinessPhoto size={64} className="!rounded-2xl" logoId={brandDraft.logoId} /><p className="text-[13px] font-bold mt-3">Logo terpilih: {logoLabel(brandDraft.logoId)}</p><p className="text-[12px] text-[#667085] mt-1">Upload foto belum tersedia.</p><p className="text-[12px] text-[#667085] mt-1">Jika foto dari galeri HP tidak masuk, pilih logo dari galeri di atas — itu yang tersimpan.</p></div><label className="label mt-4">Nama Aplikasi</label><input className="field" value={brandDraft.appName} onChange={e=>setBrandDraft({...brandDraft,appName:e.target.value})}/><label className="label mt-3">Nama Perusahaan</label><input className="field" value={brandDraft.company} onChange={e=>setBrandDraft({...brandDraft,company:e.target.value})}/><label className="label mt-3">Alamat</label><textarea className="field" rows={2} value={brandDraft.address} onChange={e=>setBrandDraft({...brandDraft,address:e.target.value})}/><label className="label mt-3">Telepon</label><input className="field" value={brandDraft.phone} onChange={e=>setBrandDraft({...brandDraft,phone:e.target.value})}/>
          <p className="text-[12px] text-[#667085] mt-3">Simpan Brand menyimpan nama aplikasi, nama usaha, alamat, dan telepon dalam satu simpan. Upload foto belum didukung.</p>
          <div className="mt-3 bg-[#F2F4F7] rounded-2xl p-3 flex items-center gap-3"><BusinessPhoto size={40} logoId={brandDraft.logoId} /><div><div className="font-extrabold">{brandDraft.appName}</div><div className="text-[12px] text-[#667085]">{brandDraft.company}</div></div><span className="ml-auto text-[11px] font-bold bg-white px-2 py-1 rounded-full">Preview</span></div>
          <button disabled={busy} onClick={saveBrand} className="btn w-full bg-[var(--navy)] text-white mt-4">Simpan Brand</button></div>
          <div className="card p-4 mt-3"><h2 className="font-extrabold">Ganti Password</h2><p className="text-[12px] text-[#667085] mt-1">Akun: <b>owner</b> — ganti password setelah login pertama.</p><label className="label mt-3">Password Lama</label><input type="password" className="field" value={oldPass} onChange={e=>setOldPass(e.target.value)}/><label className="label mt-3">Password Baru</label><input type="password" className="field" value={newPass} onChange={e=>setNewPass(e.target.value)}/><label className="label mt-3">Konfirmasi Password Baru</label><input type="password" className="field" value={confirmPass} onChange={e=>setConfirmPass(e.target.value)}/><button onClick={changePassword} className="btn w-full bg-[var(--orange)] text-white mt-4">Ganti Password</button></div>
          <div className="card p-4 mt-3"><h2 className="font-extrabold">Data Contoh & Reset</h2><div className="grid grid-cols-2 gap-2 mt-3"><button disabled={busy} onClick={loadSample} className="btn bg-[#ECFDF3] text-[#067647]">Isi Data Contoh</button><button disabled={busy} onClick={deleteSample} className="btn bg-[#FFFAEB] text-[#B54708]">Hapus Data Contoh</button></div>{!confirmReset ? <button onClick={()=>{setConfirmReset(true); setNotice('Tekan sekali lagi untuk mengonfirmasi reset semua data.');}} className="btn w-full bg-red-50 text-[#B42318] mt-2"><Trash2 size={16}/> Reset Semua Data</button> : <div className="flex gap-2 mt-2"><button onClick={()=>setConfirmReset(false)} className="btn flex-1 bg-[#F2F4F7]">Batal</button><button onClick={()=>{setConfirmReset(false); resetAll();}} className="btn flex-1 bg-[#E02424] text-white">Ya, Reset Semua</button></div>}<p className="text-[12px] text-[#667085] mt-2">Hapus data contoh hanya menghapus data bertanda contoh. Data asli tetap aman.</p></div>
          <div className="card p-4 mt-3 flex items-center gap-3"><div className="w-10 h-10 rounded-full bg-[var(--navy)] text-white flex items-center justify-center font-extrabold">O</div><div className="flex-1"><div className="font-bold">Masuk sebagai {user.name}</div><div className="text-[12px] text-[#667085]">@{user.username} • {user.role}</div></div><button onClick={()=>setUser(null)} className="btn bg-[#F2F4F7] !py-2">Keluar</button></div>
        </div>}
      </main>

      {empToDelete && <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 pt-[max(1rem,var(--safe-area-inset-top))] pb-6"><div className="min-h-full flex items-end sm:items-center justify-center px-3"><div className="bg-white w-full max-w-md rounded-[24px] p-5"><h3 className="font-extrabold text-[18px]">Hapus Karyawan?</h3><p className="text-[13px] text-[#667085] mt-1 [overflow-wrap:anywhere]">Karyawan “{empToDelete.name}” akan dihapus dari data Karyawan dan tidak lagi tampil di dropdown pekerja Kasir. Transaksi lama tetap tersimpan.</p><div className="grid grid-cols-2 gap-2 mt-4"><button onClick={()=>setEmpToDelete(null)} className="btn bg-[#F2F4F7]">Batal</button><button disabled={busy} onClick={async()=>{ const target=empToDelete; setBusy(true); try{ const all=await api('records.list',{collection:'kasir_emp'}); const rec=all.records.find((r:any)=>r.value.id===target.id); if(rec) await api('records.delete',{collection:'kasir_emp',id:rec.id}); await reloadAll(); }catch{ setEmps(prev=>prev.filter(x=>x.id!==target.id)); } if(worker===target.name) setWorker(''); setEmpToDelete(null); setNotice('Karyawan '+target.name+' berhasil dihapus. Dropdown pekerja di Kasir sudah diperbarui.'); setBusy(false); }} className="btn bg-[#E02424] text-white">Ya, Hapus</button></div></div></div></div>}

      {discToDelete && <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 pt-[max(1rem,var(--safe-area-inset-top))] pb-6"><div className="min-h-full flex items-end sm:items-center justify-center px-3"><div className="bg-white w-full max-w-md rounded-[24px] p-5"><h3 className="font-extrabold text-[18px]">Hapus Diskon?</h3><p className="text-[13px] text-[#667085] mt-1 [overflow-wrap:anywhere]">Diskon “{discToDelete.name}” ({discAmountLabel(discToDelete)}) akan dihapus permanen dari daftar dan database.</p><div className="grid grid-cols-2 gap-2 mt-4"><button onClick={()=>setDiscToDelete(null)} className="btn bg-[#F2F4F7]">Batal</button><button disabled={busy} onClick={()=>deleteDisc(discToDelete)} className="btn bg-[#E02424] text-white">Ya, Hapus</button></div></div></div></div>}

      {previewDoc && <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 pt-[max(1rem,var(--safe-area-inset-top))] pb-6"><div className="min-h-full flex items-start sm:items-center justify-center px-3"><div className="bg-white w-full max-w-2xl rounded-[24px] p-5">
        <div className="flex items-start justify-between gap-2"><h3 className="font-extrabold text-[18px]">Preview Dokumen</h3><button onClick={()=>setPreviewDoc(null)} aria-label="Tutup preview" className="w-9 h-9 rounded-xl bg-[#F2F4F7] flex items-center justify-center shrink-0"><X size={18}/></button></div>
        <div className="border rounded-2xl mt-4 p-4 bg-white">
          <div className="flex items-center gap-3 pb-3 border-b"><BusinessPhoto size={56} logoId={brand.logoId} /><div className="min-w-0"><div className="font-extrabold text-[16px] [overflow-wrap:anywhere]">{brand.company}</div><div className="text-[12px] text-[#667085] [overflow-wrap:anywhere]">{brand.address}</div><div className="text-[12px] text-[#667085]">Telp: {brand.phone}</div></div></div>
          {previewDoc==='rekap' ? <div>
            <h4 className="text-center font-extrabold text-[17px] mt-3">REKAP CUCI</h4><p className="text-center text-[12px] text-[#667085]">Periode: {fmtDate(rekapR.start)} s/d {fmtDate(rekapR.end)}</p>
            <div className="grid grid-cols-3 gap-2 mt-3 text-center"><div className="bg-[#F2F4F7] rounded-xl p-2"><div className="text-[10px] font-bold text-[#667085]">CUSTOMER</div><div className="font-extrabold">{rekapRows.length}</div></div><div className="bg-[#F2F4F7] rounded-xl p-2"><div className="text-[10px] font-bold text-[#667085]">TOTAL CUCI</div><div className="font-extrabold">{rekapRows.reduce((s,r)=>s+r.count,0)}x</div></div><div className="bg-[#F2F4F7] rounded-xl p-2"><div className="text-[10px] font-bold text-[#667085]">OMZET</div><div className="font-extrabold text-[13px]">{rupiah(rekapRows.reduce((s,r)=>s+r.total,0))}</div></div></div>
            <div className="mt-3 overflow-x-auto"><table className="w-full text-[12px] min-w-[460px]"><thead><tr className="border-b text-left text-[#667085]"><th className="py-2">Plat</th><th>Customer</th><th className="text-right">Cuci</th><th className="text-right">Total</th><th className="text-right">Terakhir</th></tr></thead><tbody>{rekapRows.map(r=><tr key={r.plat} className="border-b"><td className="py-2 font-bold">{r.plat}</td><td>{r.name}</td><td className="text-right">{r.count}x</td><td className="text-right font-bold">{rupiah(r.total)}</td><td className="text-right">{fmtDate(r.last)}</td></tr>)}</tbody></table>{rekapRows.length===0 && <p className="text-[12px] text-[#667085] py-3">Tidak ada cuci pada periode ini.</p>}</div>
          </div> : <div>
            <h4 className="text-center font-extrabold text-[17px] mt-3">LAPORAN KEUANGAN</h4><p className="text-center text-[12px] text-[#667085]">Periode: {fmtDate(repRange.start)} s/d {fmtDate(repRange.end)}</p>
            <div className="grid grid-cols-3 gap-2 mt-3 text-center"><div className="bg-[#F2F4F7] rounded-xl p-2"><div className="text-[10px] font-bold text-[#667085]">OMZET</div><div className="font-extrabold text-[13px]">{rupiah(omzet)}</div></div><div className="bg-[#F2F4F7] rounded-xl p-2"><div className="text-[10px] font-bold text-[#667085]">TRANSAKSI</div><div className="font-extrabold">{filteredTxs.length}x</div></div><div className="bg-[#F2F4F7] rounded-xl p-2"><div className="text-[10px] font-bold text-[#667085]">RATA-RATA</div><div className="font-extrabold text-[13px]">{rupiah(avg)}</div></div></div>
            <div className="mt-3 text-[13px]"><p className="font-extrabold">Per Metode Bayar</p>{Object.entries(byPay).map(([k,v])=><div key={k} className="flex justify-between py-1 border-b border-dashed"><span>{k}</span><b>{rupiah(v)}</b></div>)}{Object.keys(byPay).length===0 && <p className="text-[12px] text-[#667085]">Tidak ada data.</p>}</div>
            <div className="mt-3 text-[13px]"><p className="font-extrabold">Per Layanan</p>{Object.entries(byService).map(([k,v])=><div key={k} className="flex justify-between py-1 border-b border-dashed"><span>{k} ({v.n}x)</span><b>{rupiah(v.v)}</b></div>)}</div>
            <div className="mt-3"><p className="font-extrabold text-[13px]">Rincian Transaksi</p><div className="overflow-x-auto"><table className="w-full text-[12px] min-w-[460px]"><thead><tr className="border-b text-left text-[#667085]"><th className="py-2">Tanggal</th><th>Plat / Layanan</th><th className="text-right">Total</th></tr></thead><tbody>{filteredTxs.slice().reverse().map(t=><tr key={t.id} className="border-b"><td className="py-1.5">{fmtDate(t.date)} {t.time}</td><td><b>{t.plat}</b> • {t.service} • {t.payment}</td><td className="text-right font-bold">{rupiah(t.total)}</td></tr>)}</tbody></table>{filteredTxs.length===0 && <p className="text-[12px] text-[#667085] py-3">Tidak ada transaksi.</p>}</div></div>
          </div>}
          <p className="text-[11px] text-[#667085] mt-4 text-center">File PDF yang diunduh berisi isi yang sama dengan preview ini.</p>
        </div>
        <div className="grid grid-cols-2 gap-2 mt-4 relative z-10"><button type="button" onClick={()=>setPreviewDoc(null)} className="btn bg-[#F2F4F7]">Tutup</button><button type="button" onClick={()=>{ if(previewDoc==='rekap') downloadRekapPdf(); else downloadReportPdf(); }} className="btn bg-[var(--orange)] text-white"><Download size={17}/> Download PDF</button></div>{lastPdf && <div className="mt-2 space-y-2 relative z-10"><button type="button" onClick={openLastPdf} className="btn w-full bg-[var(--navy)] text-white"><FileText size={17}/> Buka PDF</button><a href={lastPdf.url} target="_blank" rel="noopener" className="btn w-full bg-white border border-[var(--line)] text-[var(--navy)]"><FileText size={17}/> Klik di sini untuk membuka PDF</a><p className="text-[11px] text-[#667085] text-center [overflow-wrap:anywhere]">{lastPdf.name}</p></div>}
      </div></div></div>}

      {drawer && <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 pt-[max(1rem,var(--safe-area-inset-top))]"><div className="min-h-full flex"><div className="bg-white w-[86%] max-w-[340px] rounded-r-[24px] p-4 flex flex-col">
        <div className="flex items-center gap-3 pb-4 border-b"><BusinessPhoto size={44} className="!rounded-2xl" logoId={brand.logoId} /><div className="flex-1 min-w-0"><div className="font-extrabold truncate">{brand.appName}</div><div className="text-[12px] text-[#667085] truncate">{brand.company}</div></div><button onClick={()=>setDrawer(false)} aria-label="Tutup menu" className="w-9 h-9 rounded-xl bg-[#F2F4F7] flex items-center justify-center"><X size={18}/></button></div>
        <div className="py-3 space-y-1">{MENUS.map((m,i)=><button key={m.id} onClick={()=>go(m.id)} className={`w-full flex items-center gap-3 px-3 py-3 rounded-2xl text-left ${view===m.id?'bg-[var(--navy)] text-white':'hover:bg-[#F2F4F7]'}`}><m.Icon size={20} strokeWidth={2.2}/><span className="flex-1 font-bold text-[14px]">{m.label}</span>{i===0 && <span className="chip bg-[var(--orange)] text-white !py-1">Utama</span>}{view===m.id && <ChevronRight size={16}/>}</button>)}</div>
        <div className="mt-auto bg-[var(--orange-2)] rounded-2xl p-3"><div className="font-extrabold text-[13px] flex items-center gap-1"><Wallet size={16}/> Omzet hari ini</div><div className="font-extrabold text-[18px] text-[var(--orange)]">{rupiah(todayOmzet)}</div><div className="text-[12px] text-[#667085]">{todayTxs.length} transaksi</div></div>
      </div><button aria-label="Tutup" onClick={()=>setDrawer(false)} className="flex-1"></button></div></div>}

      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-[var(--line)]" style={{paddingBottom:'env(safe-area-inset-bottom)'}}>
        <div className="w-full max-w-[640px] min-[901px]:max-w-[980px] mx-auto grid grid-cols-4">
          {BOTTOM.map(b=><button key={b.id} onClick={()=>{ if(b.id==='lainnya') setDrawer(true); else go(b.id); }} className={`py-2 flex flex-col items-center gap-0.5 ${view===b.id?'text-[var(--orange)]':'text-[#667085]'}`}><b.Icon size={21} strokeWidth={2.2}/><span className="text-[11px] font-bold">{b.label}</span>{view===b.id && <span className="w-6 h-1 rounded-full bg-[var(--orange)]"></span>}</button>)}
        </div>
      </nav>
    </div>
  );
}
