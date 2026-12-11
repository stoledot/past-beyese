export type ProductStatus = 'draft' | 'published' | 'archived';
export interface ProductImage { id:number; object_key:string; alt_text:string|null; position:number; is_cover:number; url?:string }
export interface Product 
{ 
    id:number; 
    public_id:string; 
    name:string; 
    slug:string; 
    description:string|null; 
    subname:string|null; 
    price_cents:number; 
    currency:string; 
    type:string; 
    cover_key:string|null; 
    status:ProductStatus; 
    stock:number|null; 
    created_at:number; 
    updated_at:number; 
    images?:ProductImage[] 
}

export interface ProductInput { 
    name:string; 
    slug?:string; 
    description?:string|null; 
    subname?:string|null; 
    price_cents:number; 
    currency?:string; 
    type?:string; 
    status?:ProductStatus; 
    stock?:number|null 
}

export interface ProductCateogry
{
    id: number;
    name: string;
    description: string;
    tags: string;
    parent_id:number;
    slug: string;
    created_at: number;
    updated_at: number;
}

export interface ProductCateogryInput
{
    name: string;
    description: string;
    tags: string;
    parent_id:number;
    slug: string;
}
