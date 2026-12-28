const U='http://localhost:3001',L='http://localhost:3002',P='http://localhost:3003';
async function cargar(){
  const [u,l,p]=await Promise.all([
    fetch(`${U}/usuarios`).then(r=>r.json()).catch(()=>[]),
    fetch(`${L}/libros?todos=1`).then(r=>r.json()).catch(()=>[]),
    fetch(`${P}/prestamos`).then(r=>r.json()).catch(()=>[])
  ]);
  ou.textContent=JSON.stringify(u,null,2);
  ol.textContent=JSON.stringify(l,null,2);
  op.textContent=JSON.stringify(p,null,2);
}
fu.onsubmit=async e=>{e.preventDefault();await fetch(`${U}/usuarios`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({nombre:un.value,correo:uc.value})});e.target.reset();cargar();};
fl.onsubmit=async e=>{e.preventDefault();await fetch(`${L}/libros`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({titulo:lt.value,autor:la.value})});e.target.reset();cargar();};
fp.onsubmit=async e=>{e.preventDefault();const r=await fetch(`${P}/prestamos`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({usuario_id:+pu.value,libro_id:+pl.value})});const d=await r.json();if(!r.ok)alert(d.error||'Error');e.target.reset();cargar();};
cargar();
