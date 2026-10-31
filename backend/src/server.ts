import 'dotenv/config';
import express from 'express'; import cors from 'cors'; import bcrypt from 'bcryptjs'; import jwt from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client'; import { z } from 'zod';

const app=express(); 
const prisma=new PrismaClient(); 
const port=Number(process.env.PORT||4000); 
const secret=process.env.JWT_SECRET||'dev-secret';

app.use(cors()); 
app.use(express.json());

function auth(req:any,res:any,next:any){
  const h=req.headers.authorization; 
  if(!h?.startsWith('Bearer ')) 
    return res.status(401).json({error:'Unauthorized'}); 
  try{
    req.user=jwt.verify(h.slice(7),secret); 
    next()
  }
  catch{
    return res.status(401).json({error:'Invalid token'})
  }
}
function role(...roles:string[]){
  return (req:any,res:any,next:any)=>roles.includes(req.user?.role)?next():res.status(403).json({error:'Forbidden'})
}

app.get('/api/health',(_,res)=>res.json({ok:true}));
app.post('/api/auth/register',async(req,res)=>{
  try{
    const b=z.object({email:z.string().email(),password:z.string().min(8),fullName:z.string().min(1)}).parse(req.body); 
    const hash=await bcrypt.hash(b.password,12); 
    const u=await prisma.user.create({data:{email:b.email,password_hash:hash,full_name:b.fullName,role:'CUSTOMER'}});
    res.status(201).json({id:u.id,email:u.email,fullName:u.full_name})
  }
  catch(e:any){
    res.status(400).json({error:e.message})
  }
});

app.post('/api/auth/login',async(req,res)=>{
  try{
    const b=z.object({email:z.string().email(),password:z.string()}).parse(req.body); 
    const u=await prisma.user.findUnique({where:{email:b.email}}); 
    if(!u||!(await bcrypt.compare(b.password,u.password_hash))) 
      return res.status(401).json({error:'Invalid credentials'}); 
    const token=jwt.sign({id:u.id,email:u.email,role:u.role},secret,{expiresIn:'2h'}); 
    res.json({token,user:{id:u.id,email:u.email,fullName:u.full_name,role:u.role}})
  }
  catch(e:any){
    res.status(400).json({error:e.message})
  }
});

app.get('/api/products',async(_,res)=>{
  const p=await prisma.product.findMany({include:{category:true}}); 
  res.json(p)
});

app.get('/api/products/:id/price-at',async(req,res)=>{
  const t=req.query.time; 
  if(typeof t!=='string') 
    return res.status(400).json({error:'time required'}); 
  const rows=await prisma.$queryRawUnsafe<any[]>('SELECT sp_get_product_price_at($1,$2::timestamptz) AS price',Number(req.params.id),t); 
  res.json(rows[0])
});

app.get('/api/audit/ledger',auth,role('MANAGER','ADMIN'),async(_,res)=>res.json(await prisma.ledger_transaction.findMany({orderBy:{id:'desc'},take:100}))); 

app.listen(port,()=>console.log(`ChronoCommerce API on :${port}`));
