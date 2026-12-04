import type { ProductInput } from './types';
const slugify=(s:string)=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
export function validateProduct(value:unknown):ProductInput {
 if(!value||typeof value!=='object') throw new Error('Datos de producto inválidos');
 const v=value as Record<string,unknown>, name=String(v.name??'').trim(), price=Number(v.price_cents);
 if(name.length<2||name.length>160) throw new Error('El nombre debe tener entre 2 y 160 caracteres');
 if(!Number.isSafeInteger(price)||price<0) throw new Error('El precio debe indicarse en centavos y ser positivo');
 const slug=slugify(String(v.slug||name)); if(!slug||slug.length>180) throw new Error('El slug no es válido');
 const status=['draft','published','archived'].includes(String(v.status))?v.status as ProductInput['status']:'draft';
 const stock=v.stock===''||v.stock==null?null:Number(v.stock); if(stock!==null&&(!Number.isInteger(stock)||stock<0)) throw new Error('El inventario debe ser un entero no negativo');
 return {name,slug,price_cents:price,description:String(v.description??'').trim()||null,subname:String(v.subname??'').trim()||null,currency:String(v.currency??'mxn').toLowerCase(),type:String(v.type??'physical'),status,stock};
}
