'use client'; import {useEffect,useState} from 'react';
const API=process.env.NEXT_PUBLIC_API_URL||'http://localhost:4000';
export default function Home(){
  const [products,setProducts]=useState<any[]>([]); 
  const [selected,setSelected]=useState<any>(); 
  const [time,setTime]=useState(new Date().toISOString()); 
  const [price,setPrice]=useState<any>(); 
  useEffect(()=>{fetch(API+'/api/products').then(r=>r.json()).then(setProducts)},[]); 
  async function lookup() {
  if (!selected) return;

  try {
    const url = `${API}/api/products/${selected.id}/price-at?time=${encodeURIComponent(time)}`;

    console.log("Looking up:", url);

    const r = await fetch(url);

    const data = await r.json();

    console.log("Price API response:", data);

    if (!r.ok) {
      throw new Error(data.error || "Price lookup failed");
    }

    setPrice(data);
  } catch (error) {
    console.error("Historical price lookup failed:", error);
    setPrice(null);
  }
}
  return <main>
    <header><h1>ChronoCommerce</h1><p>Bi-temporal commerce & cryptographic audit ledger</p></header>
    <section><h2>Products</h2>
    {products.map(p=><button className="card" key={p.id} onClick={()=>setSelected(p)}><b>{p.name}</b><span>{p.sku} · stock {p.stockQuantity}</span></button>)}
    </section>
    <section><h2>Time-travel price lookup</h2>
    <select value={selected?.id||''} onChange={e=>setSelected(products.find(p=>p.id===Number(e.target.value)))}><option value="">Select product</option>
    {products.map(p=><option value={p.id} key={p.id}>{p.name}</option>)}</select><input type="datetime-local" value={time.slice(0,16)} onChange={e=>setTime(new Date(e.target.value).toISOString())}/><button onClick={lookup}>Lookup historical price</button>{price&&<p className="result">Price at selected time: <strong>${Number(price.price).toFixed(2)}</strong></p>}</section></main>
}
