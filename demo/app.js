import { formatMoney, matchesSearch, parseQuantity, setCartItem, cartTotals } from '../src/commerce.js';

const products = [
  { id: 'coffee', ar: 'قهوة عربية ٢٥٠ غرام', en: 'Arabic coffee 250 g', icon: '☕', price: 3200 },
  { id: 'dates', ar: 'تمر فاخر ٥٠٠ غرام', en: 'Premium dates 500 g', icon: '🌴', price: 4500 },
  { id: 'tea', ar: 'شاي أخضر ١٠٠ غرام', en: 'Green tea 100 g', icon: '🍵', price: 1850 }
];
const labels = {
  ar: { heading:'مكونات متجر دون تعقيد', intro:'نموذج تجريبي لواجهة متجر عربية وإنجليزية.', search:'البحث عن منتج', placeholder:'مثال: قهوة 250', cart:'السلة', close:'إغلاق', add:'أضف للسلة', qty:'الكمية', total:'الإجمالي', empty:'سلتك فارغة', noResults:'لا توجد نتائج مطابقة.', remove:'حذف', added:'تم تحديث السلة.', invalid:'أدخل كمية صحيحة من ١ إلى ٩٩.', notice:'نموذج محلي فقط — لا يتم إرسال طلبات فعلية.', skip:'تجاوز إلى المنتجات', catalog:'المنتجات' },
  en: { heading:'Commerce UI, without complexity', intro:'A bilingual storefront component demo.', search:'Find a product', placeholder:'Try coffee 250', cart:'Cart', close:'Close', add:'Add to cart', qty:'Quantity', total:'Subtotal', empty:'Your cart is empty.', noResults:'No matching products.', remove:'Remove', added:'Cart updated.', invalid:'Enter a whole quantity from 1 to 99.', notice:'Local demo only — no real orders are placed.', skip:'Skip to products', catalog:'Products' }
};
let language = 'ar', cart = [];
const $ = id => document.getElementById(id);
const L = () => labels[language];
const money = price => formatMoney(price, { locale: language === 'ar' ? 'ar-SA' : 'en-SA' });
const number = value => new Intl.NumberFormat(language === 'ar' ? 'ar-SA' : 'en-SA').format(value);
const element = (tag, className, text) => { const e = document.createElement(tag); if(className) e.className=className; if(text !== undefined) e.textContent=text; return e; };
function renderCatalog(){
  const grid = $('catalog'); grid.replaceChildren();
  const matching = products.filter(p => matchesSearch(p.ar+' '+p.en, $('query').value));
  for (const p of matching){
    const card=element('article','rk-card');
    const visual=element('div','sample',p.icon); visual.setAttribute('aria-hidden','true');
    const title=element('h2','rk-title',p[language]);
    const price=element('bdi','rk-price',money(p.price));
    const label=element('label','rk-quantity'); label.append(element('span','',L().qty));
    const input=element('input','rk-input'); input.inputMode='numeric'; input.value='1'; label.append(input);
    const button=element('button','rk-button',L().add); button.type='button';
    button.addEventListener('click',()=>{
      const qty=parseQuantity(input.value,{min:1});
      const previous=cart.find(line=>line.id===p.id)?.quantity??0;
      if(qty===null || qty+previous>99){ $('status').textContent=L().invalid; input.focus(); return; }
      cart=setCartItem(cart,p,qty+previous); $('status').textContent=L().added; renderCart();
    });
    card.append(visual,title,price,label,button); grid.append(card);
  }
  if(!matching.length) grid.append(element('p','rk-muted',L().noResults));
}
function renderCart(){
  const {units,subtotal}=cartTotals(cart);
  $('open-cart').textContent=L().cart+' · '+number(units);
  const lines=$('cart-lines'); lines.replaceChildren();
  if(!cart.length) lines.append(element('p','rk-muted',L().empty));
  for(const item of cart){
    const row=element('div','rk-line');
    row.append(element('strong','',item[language]+' × '+number(item.quantity)),element('bdi','rk-price',money(item.price*item.quantity)));
    const remove=element('button','rk-button rk-button-secondary',L().remove);
    remove.type='button'; remove.setAttribute('aria-label',L().remove+' '+item[language]);
    remove.addEventListener('click',()=>{cart=setCartItem(cart,item,0); renderCart(); $('close-cart').focus();});
    row.append(remove); lines.append(row);
  }
  $('subtotal').textContent=L().total+': '+money(subtotal);
}
function renderLanguage(){
  document.documentElement.lang=language;
  document.documentElement.dir=language==='ar'?'rtl':'ltr';
  $('language').textContent=language==='ar'?'English':'العربية';
  $('heading').textContent=L().heading; $('intro').textContent=L().intro;
  $('search-label').textContent=L().search; $('query').placeholder=L().placeholder;
  $('cart-heading').textContent=L().cart; $('close-cart').textContent=L().close;
  $('notice').textContent=L().notice; $('status').textContent='';
  document.querySelector('.rk-skip').textContent=L().skip;
  $('catalog').setAttribute('aria-label',L().catalog);
  renderCatalog(); renderCart();
}
$('language').addEventListener('click',()=>{language=language==='ar'?'en':'ar';renderLanguage();});
$('query').addEventListener('input',renderCatalog);
$('open-cart').addEventListener('click',()=>$('cart-dialog').showModal());
$('close-cart').addEventListener('click',()=>$('cart-dialog').close());
$('cart-dialog').addEventListener('close',()=>$('open-cart').focus());
renderLanguage();
