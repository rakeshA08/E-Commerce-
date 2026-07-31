const sizePrices = {"1":649,"0.5":355,"5":2950};
const sizeMrp = {"1":840,"0.5":460,"5":3800};
const sizeLabel = {"1":"1 L bottle","0.5":"500 ml bottle","5":"5 L jar"};
let qty = 1, cartState = [], toastTimer;

const fmt = n => '₹' + Math.round(n).toLocaleString('en-IN');

function updatePrice(){
  const size = document.getElementById('sizeSelect').value;
  const price = sizePrices[size], mrp = sizeMrp[size];
  document.getElementById('priceNow').textContent = fmt(price);
  document.getElementById('priceMrp').textContent = fmt(mrp);
  document.getElementById('priceOff').textContent = Math.round((1-price/mrp)*100)+'% off';
  document.getElementById('totalPrice').textContent = fmt(price*qty);
}

function changeQty(delta){
  qty = Math.max(1, Math.min(20, qty+delta));
  document.getElementById('qtyVal').textContent = qty;
  updatePrice();
}

function addToCart(){
  const size = document.getElementById('sizeSelect').value;
  const existing = cartState.find(i => i.size===size);
  if(existing) existing.qty += qty;
  else cartState.push({size, qty, price:sizePrices[size], label:sizeLabel[size]});
  renderCart();
  showToast('Added to cart — '+document.getElementById('totalPrice').textContent);
}

function buyNow(){ addToCart(); openCheckout(); }

function renderCart(){
  const itemsEl = document.getElementById('cartItems');
  document.getElementById('cartCount').textContent = cartState.reduce((s,i)=>s+i.qty,0);
  if(!cartState.length){
    itemsEl.innerHTML = '<div class="cart-empty">Your cart is empty. Add a bottle to get started.</div>';
    document.getElementById('cartCheckoutBtn').disabled = true;
    document.getElementById('cartSubtotal').textContent = fmt(0);
    document.getElementById('checkoutTotal').textContent = fmt(0);
    return;
  }
  document.getElementById('cartCheckoutBtn').disabled = false;
  let subtotal = 0;
  itemsEl.innerHTML = cartState.map((item,idx)=>{
    const t = item.price*item.qty; subtotal += t;
    return `<div class="cart-line">
      <div class="cart-line-info">
        <div class="cart-line-name">${item.label}</div>
        <div class="cart-line-meta">${fmt(item.price)} each</div>
        <button class="cart-line-remove" onclick="removeLine(${idx})">Remove</button>
      </div>
      <div class="cart-line-right">
        <div class="cart-line-qty">
          <button onclick="changeLineQty(${idx},-1)">−</button>
          <span>${item.qty}</span>
          <button onclick="changeLineQty(${idx},1)">+</button>
        </div>
        <div class="cart-line-price mono">${fmt(t)}</div>
      </div>
    </div>`;
  }).join('');
  document.getElementById('cartSubtotal').textContent = fmt(subtotal);
  document.getElementById('checkoutTotal').textContent = fmt(subtotal);
}

function changeLineQty(idx,delta){
  cartState[idx].qty = Math.max(1,Math.min(20,cartState[idx].qty+delta));
  renderCart();
}
function removeLine(idx){ cartState.splice(idx,1); renderCart(); showToast('Item removed from cart'); }

function openCart(){ renderCart(); document.getElementById('cartDrawer').classList.add('open'); document.getElementById('overlay').classList.add('show'); }
function closeCart(){ document.getElementById('cartDrawer').classList.remove('open'); document.getElementById('overlay').classList.remove('show'); }

function openCheckout(){
  if(!cartState.length){ showToast('Add something to your cart first'); return; }
  closeCart();
  document.getElementById('checkoutForm').style.display = 'block';
  document.getElementById('confirmView').style.display = 'none';
  document.getElementById('checkoutOverlay').classList.add('show');
}
function closeCheckout(){ document.getElementById('checkoutOverlay').classList.remove('show'); }

function validateField(id,errId,testFn){
  const el = document.getElementById(id), err = document.getElementById(errId);
  const ok = testFn(el.value.trim());
  el.classList.toggle('error',!ok); err.classList.toggle('show',!ok);
  return ok;
}

function submitOrder(){
  const ok = [
    validateField('fName','errName',v=>v.length>=3),
    validateField('fPhone','errPhone',v=>/^[6-9]\d{9}$/.test(v)),
    validateField('fPincode','errPincode',v=>/^\d{6}$/.test(v)),
    validateField('fAddress','errAddress',v=>v.length>=8)
  ].every(Boolean);
  if(!ok) return;
  document.getElementById('orderId').textContent = 'UC-'+Math.floor(100000+Math.random()*900000);
  document.getElementById('checkoutForm').style.display = 'none';
  document.getElementById('confirmView').style.display = 'block';
  cartState = []; renderCart();
}

function openExportForm(){
  document.getElementById('exportForm').style.display = 'block';
  document.getElementById('exportConfirmView').style.display = 'none';
  document.getElementById('exportOverlay').classList.add('show');
}
function closeExportForm(){ document.getElementById('exportOverlay').classList.remove('show'); }

function submitExportEnquiry(){
  const ok = [
    validateField('eCompany','errCompany',v=>v.length>=2),
    validateField('eEmail','errEmail',v=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)),
    validateField('eCountry','errCountry',v=>v.length>=2),
    validateField('eCases','errCases',v=>/^\d+$/.test(v)&&parseInt(v)>=1)
  ].every(Boolean);
  if(!ok) return;
  document.getElementById('enquiryId').textContent = 'UC-EX-'+Math.floor(100000+Math.random()*900000);
  document.getElementById('exportForm').style.display = 'none';
  document.getElementById('exportConfirmView').style.display = 'block';
}

function downloadSpecSheet(){
  const text = [
    'UZHAVAN CHEKKU — WOOD-PRESSED GROUNDNUT OIL','Product spec sheet','',
    'Extraction method: Wood cold-press, under 40°C','Smoke point: ~160°C',
    'Free fatty acid: < 0.5%','Shelf life: 9 months from pressing',
    'Packaging: UV-tinted glass, tamper seal','Certification: FSSAI, in conversion to organic',
    'Allergen note: Contains groundnut','HS code: 1508.10','',
    'FOB Tuticorin pricing (12 x 1L case):','1-5 cases: $68.00 / case',
    '6-20 cases: $61.50 / case','21-100 cases: $54.00 / case','100+ cases: quote on request','',
    'Contact: trade@uzhavanchekku.example'
  ].join('\n');
  const a = Object.assign(document.createElement('a'),{href:URL.createObjectURL(new Blob([text],{type:'text/plain'})),download:'uzhavan-chekku-spec-sheet.txt'});
  document.body.appendChild(a); a.click(); document.body.removeChild(a);
  showToast('Spec sheet downloaded');
}

function subscribeNewsletter(e){
  e.preventDefault();
  const input = document.getElementById('newsletterEmail'), msg = document.getElementById('newsletterMsg');
  const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim());
  input.classList.toggle('error',!valid);
  if(!valid){ msg.textContent='Enter a valid email address.'; msg.style.color='#E7A79B'; return false; }
  msg.textContent="You're on the list — watch for restock alerts."; msg.style.color='rgba(247,241,228,0.6)'; input.value='';
  return false;
}

function setMarket(mode){
  const isExport = mode==='export';
  document.getElementById('retailView').style.display = isExport?'none':'block';
  document.getElementById('exportPanel').classList.toggle('show',isExport);
  document.getElementById('exportBuyRow').style.display = isExport?'flex':'none';
  document.getElementById('btnExport').classList.toggle('active',isExport);
  document.getElementById('btnRetail').classList.toggle('active',!isExport);
}

function showToast(msg){
  const t = document.getElementById('toast');
  t.textContent = msg; t.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(()=>t.classList.remove('show'),2400);
}

renderCart();

let angle = 0;
(function spin(){ angle+=0.15; document.getElementById('wheelSpin').style.transform='rotate('+angle+'deg)'; requestAnimationFrame(spin); })();
