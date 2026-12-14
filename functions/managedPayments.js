import {createHash} from 'node:crypto';

export const MANAGED_PAYMENTS_API_VERSION = '2026-02-25.preview';
const fail = () => { throw Error('Managed Payments Product does not match quote'); };
const resourceId = value => typeof value === 'string' ? value : value?.id;

// A quoted SKU can differ by sale price, scaled gold or already-owned pieces.
// It is shared across captains; no customer identity is put on the Product.
export function managedProductSpec(order) {
  const specification = {account:order.stripeAccountId,mode:order.stripeMode,product:order.productId,name:order.name,description:order.description,amount:order.amount,currency:order.currency,rewards:order.rewards,taxCode:order.taxCode,taxBehavior:order.taxBehavior};
  const key = createHash('sha256').update(JSON.stringify(specification)).digest('hex');
  const parameters = {id:`slf_${key.slice(0,40)}`,name:`Starlight Fishing · ${order.name}`,description:order.description,tax_code:order.taxCode,
    images:[`https://starlightfishing.com/checkout/${order.productId}.png`],url:'https://starlightfishing.com/',
    default_price_data:{currency:order.currency,unit_amount:order.amount,tax_behavior:order.taxBehavior},
    metadata:{integration:'starlight-fishing',catalogProductId:order.productId,quoteKey:key},expand:['default_price']};
  return {key,parameters,idempotencyKey:`slf_product_${key}`};
}

export async function ensureManagedProduct(db, stripe, order, fields) {
  const specification = managedProductSpec(order), ref = db.doc(`stripeProducts/${specification.key}`);
  const operation = await db.runTransaction(async tx => {
    const saved = await tx.get(ref);
    if (saved.exists) return saved.data();
    const result = {...specification,createdAt:fields.serverTimestamp(),status:'reserved'};
    tx.create(ref,result);
    return result;
  });
  if (operation.parameters.id !== specification.parameters.id) fail();
  if (operation.status === 'ready') return {productId:operation.productId,priceId:operation.priceId};
  let product;
  try { product = await stripe.products.retrieve(operation.parameters.id,{expand:['default_price']},{apiVersion:MANAGED_PAYMENTS_API_VERSION}); }
  catch (error) {
    if (error.statusCode !== 404) throw error;
    product = await stripe.products.create(operation.parameters,{idempotencyKey:operation.idempotencyKey,apiVersion:MANAGED_PAYMENTS_API_VERSION});
  }
  const price = typeof product.default_price === 'string' ? await stripe.prices.retrieve(product.default_price,{}, {apiVersion:MANAGED_PAYMENTS_API_VERSION}) : product.default_price;
  if (product.id !== operation.parameters.id || !product.active || resourceId(product.tax_code) !== order.taxCode || product.metadata?.quoteKey !== specification.key
    || !price?.active || price.type !== 'one_time' || price.recurring || price.unit_amount !== order.amount || price.currency !== order.currency
    || price.tax_behavior !== order.taxBehavior || resourceId(price.product) !== product.id || !/^price_[\w]+$/.test(price.id || '')) fail();
  await db.runTransaction(async tx => {
    const saved = await tx.get(ref), current = saved.data();
    if (current?.parameters.id !== product.id || (current.priceId && current.priceId !== price.id)) fail();
    tx.update(ref,{productId:product.id,priceId:price.id,status:'ready',confirmedAt:fields.serverTimestamp()});
  });
  return {productId:product.id,priceId:price.id};
}
