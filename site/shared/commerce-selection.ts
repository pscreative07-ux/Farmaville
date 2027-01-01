/** Durable, backend-neutral consultation contract for website and future app.
 * Never authoritative for stock, final price, discounts, shipping or payment. */
export type Selection = {code:string;quantity:number};
export type CatalogItem = {code:string;price:number};
export const quantityLimit=99;
export type ConsultationLine<T extends CatalogItem>={product:T;quantity:number};

export function resolveSelection<T extends CatalogItem>(catalog:readonly T[],cart:readonly Selection[]):ConsultationLine<T>[] {
 const quantities=new Map<string,number>();
 for(const row of cart){
  if(!row||typeof row.code!=="string"||!Number.isSafeInteger(row.quantity)||row.quantity<1)continue;
  quantities.set(row.code,Math.min(quantityLimit,(quantities.get(row.code)??0)+row.quantity));
 }
 return catalog.filter(p=>quantities.has(p.code)&&Number.isFinite(p.price)&&p.price>0).map(product=>({product,quantity:quantities.get(product.code)!}));
}
export function referenceSubtotalCents<T extends CatalogItem>(lines:readonly ConsultationLine<T>[]):number {
 return lines.reduce((sum,line)=>sum+Math.round(line.product.price*100)*line.quantity,0);
}
