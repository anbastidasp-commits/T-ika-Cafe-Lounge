const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
const img = p => `https://confiasalud.pe/wp-content/uploads/${p}${/\.\w+$/.test(p) ? '' : '.jpg'}`;
const fill = (sel, list, tpl) => $(sel).insertAdjacentHTML('beforeend', list.map(tpl).join(''));
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const MAP = q => `https://www.google.com/maps?q=${encodeURIComponent(q)}`;

const docs = [
  ['Dr. Hermógenes Palacios', 'Fertilidad y ginecología', '2022/12/Hermogenes_palacios_perfil'],
  ['Dra. Paola Cano', 'Otorrinolaringología', '2022/12/Paola-Cano-Completo'],
  ['Dr. Hugo Vila', 'Gastroenterología', '2022/12/Hugo-Vila-Palacios1'],
  ['Dra. Anshirly Castro', 'Ginecología', '2024/07/ANSHIRLEY_LAGONES_2'],
  ['Dr. Orlando Ricaldi', 'Ginecología', '2023/01/Ricaldi']
];
const cards = [
  ['🩺', 'Consulta especializada', 'Más de 40 especialidades médicas y quirúrgicas.', 'Desde S/ 80'],
  ['🧸', 'Pediatría', 'Control de niño sano, vacunas, neonatología y UCI pediátrica.', 'Emergencia 24 h'],
  ['🌷', 'Ginecología y fertilidad', 'Control prenatal, medicina materno fetal y mamografía.', 'Unidad especializada'],
  ['🧲', 'Diagnóstico por imágenes', 'Resonancia, tomografía, ecografía, rayos X y densitometría.', 'Equipos propios'],
  ['🧪', 'Laboratorio clínico', 'Resultados en línea con certificación ISO 9001:2015.', 'Desde S/ 15'],
  ['🚑', 'Emergencia y UCI', 'Atención inmediata, ambulancia y hospitalización.', 'Abierto 24 horas']
];
const places = [
  ['Sede principal', 'Av. Huancavelica 745', 'Emergencia, hospitalización, UCI, imágenes y laboratorio.', 'Emergencia 24 horas'],
  ['Sede Trujillo', 'Jr. Trujillo 993', 'Consultorios externos y unidades especializadas.', 'Lun a sáb · 8:00 a 20:00']
];

fill('#menu', [
  ['Especialidades', '#especialidades', cards.map(c => [c[1], c[3]]), ['2022/05/uci-1', 'Cuidados intensivos']],
  ['Médicos', '#medicos', docs.map(d => [d[0], d[1]]), ['2022/05/cirugia-general', 'Cirugía general']],
  ['Precios', '#precios'],
  ['Sedes', '#sedes', places.map(p => [p[0], p[1]]), ['2022/12/ambulancia.jpeg', 'Ambulancia 24 h']],
  ['Contacto', '#contacto']
], ([n, h, items, pic]) => `<div><a href="${h}">${n}${items ? ' <small>⌄</small>' : ''}</a>${items ? `<div class="drop"><ul>${items.map(([a, b]) => `<li><a href="${h}"><b>${a}</b><small>${b}</small></a></li>`).join('')}</ul><a class="tile" href="${h}"><img loading="lazy" src="${img(pic[0])}" alt=""><b>${pic[1]}</b></a></div>` : ''}</div>`);

fill('#slides', ['2022/05/11_RESONADOR', '2022/12/ambulancia.jpeg', '2022/05/uci-1'], p => `<img src="${img(p)}" alt="">`);
fill('#faces', docs.slice(0, 4), d => `<img src="${img(d[2])}" alt="">`);
fill('#picks', docs.slice(0, 3), d => `<button><img src="${img(d[2])}" alt=""><span><b>${d[0]}</b><small>${d[1]}</small></span><i></i></button>`);
fill('#feats', [['◷', 'Emergencia 24 horas', 'Todos los días del año, con ambulancia propia.'], ['◎', '+40 especialidades', 'Interconsultas sin salir de la clínica.'], ['✓', 'Calidad certificada', 'Laboratorio con ISO 9001:2015.'], ['⛨', 'Convenios', 'Seguros y EPS verificados antes de tu cita.']],
  ([i, t, d], n) => `<div data-r style="--d:${n}"><i>${i}</i><b>${t}</b><p>${d}</p></div>`);
fill('#cards', cards, ([i, t, d, f], n) => `<a class="card${n == 5 ? ' on' : ''}" href="#contacto" data-r style="--d:${n % 3}"><i>${i}</i><h3>${t}</h3><p>${d}</p><span>${f}<u>→</u></span></a>`);
fill('#team', docs, ([n, r, p], i) => `<article class="doc" data-r style="--d:${i % 3}"><img loading="lazy" src="${img(p)}" alt="${n}"><div><small>${r}</small><b>${n}</b></div></article>`);
$('#team').insertAdjacentHTML('beforeend', `<article class="doc more" data-r style="--d:2"><h3>Más de 135 especialistas más en Huancayo</h3><a class="btn" href="https://confiasalud.pe/staff-medico/" target="_blank" rel="noopener">Ver staff médico</a></article>`);
fill('#quotes', [
  ['Llegamos de madrugada con mi hijo con fiebre alta y en minutos ya lo estaban atendiendo.', 'Mamá de un paciente, El Tambo'],
  ['Me hice la resonancia y la consulta el mismo día. No tuve que viajar a Lima.', 'Paciente de Jauja'],
  ['La doctora me explicó todo con calma y me anotó cada indicación.', 'Paciente de Chilca']
], ([q, a]) => `<blockquote>“${q}”<cite>${a} · testimonio ilustrativo</cite></blockquote>`);
fill('#insurers', ['Rímac', 'Pacífico', 'Mapfre', 'Sanitas', 'La Positiva', 'Interseguro', 'Saludpol', 'Oncosalud'], s => `<li>${s}</li>`);
const prices = {
  Consultas: [['Consulta especializada', 'Primera evaluación con historia clínica.', 80], ['Consulta pediátrica', 'Control y orientación a padres.', 70], ['Control prenatal', 'Con ginecólogo y ecografía básica.', 120]],
  Laboratorio: [['Hemograma completo', 'Resultado el mismo día.', 25], ['Glucosa', 'En ayunas.', 15], ['Perfil lipídico', 'Colesterol y triglicéridos.', 45]],
  Imágenes: [['Ecografía', 'Abdominal, pélvica u obstétrica.', 90], ['Tomografía', 'Sin contraste.', 320], ['Resonancia magnética', 'Una región, con informe.', 550]]
};
fill('#tabs', Object.keys(prices), k => `<button>${k}</button>`);
fill('#places', places, ([n, a, d, h], i) => `<article class="place" data-r style="--d:${i}"><iframe loading="lazy" title="Mapa ${n}" src="${MAP(a + ', El Tambo, Huancayo')}&output=embed"></iframe><h3>${n}</h3><p>${d}</p><dl><dt>Dirección</dt><dd>${a}, El Tambo</dd><dt>Horario</dt><dd>${h}</dd></dl><a class="btn dark" href="#contacto">Reservar aquí</a><a class="link" href="${MAP(a + ', El Tambo, Huancayo')}" target="_blank" rel="noopener">Cómo llegar</a></article>`);
fill('#posts', [['Pediatría', '¿Por qué mi hijo amanece con fiebre alta?', '2025/11/BLOG-FIEBRE-ALTA_Mesa-de-trabajo-1-scaled'], ['Adulto mayor', 'Cuidado integral en un solo paquete preventivo', '2026/03/Paquete-adulto-mayor-resolucion-mejorada-scaled'], ['Prevención', '¿Cómo saber si tengo una ETS? Señales y pruebas', '2026/02/BLOG-ETS']],
  ([c, t, p], i) => `<a class="post" href="https://confiasalud.pe/" target="_blank" rel="noopener" data-r style="--d:${i}"><figure><img loading="lazy" src="${img(p)}" alt=""></figure><small>${c}</small><h3>${t}</h3></a>`);
fill('#faqs', [['¿Atienden pacientes nuevos?', 'Sí. Escríbenos al 970 606 507 y te asignamos el primer turno disponible.'], ['¿Qué seguros aceptan?', 'Rímac, Pacífico, Mapfre, Sanitas, La Positiva, Interseguro y Saludpol, entre otros. Confirma tu plan antes.'], ['¿Puedo elegir a mi médico?', 'Sí, puedes pedir a tu especialista al reservar.'], ['¿La emergencia atiende de noche?', 'Sí, las 24 horas, todos los días.'], ['¿Hacen análisis en la clínica?', 'Sí, con laboratorio propio y resultados en línea.']],
  ([q, a], i) => `<div class="q" data-r style="--d:${i}"><button aria-expanded="false">${q}<i>+</i></button><div><p>${a}</p></div></div>`);
const ext = (t, h) => `<a href="${h}" target="_blank" rel="noopener">${t}</a>`;
fill('#cols', [
  ['Atención', cards.map(c => `<a href="#especialidades">${c[1]}</a>`)],
  ['Síguenos', [ext('Facebook', 'https://www.facebook.com/clinicaconfiasalud'), ext('Instagram', 'https://www.instagram.com/clinicaconfiasalud/'), ext('YouTube', 'https://www.youtube.com/@clinicaconfiasalud2023'), ext('WhatsApp', 'https://wa.me/51970606507')]],
  ['Sedes', places.map(p => ext(p[1] + ', El Tambo', MAP(p[1] + ', El Tambo, Huancayo')))],
  ['Contacto', ['<a href="tel:+5164247087">(064) 247087</a>', '<a href="tel:+51970606507">970 606 507</a>', ext('confiasalud.pe', 'https://confiasalud.pe/')]]
], ([t, l]) => `<div><small>${t}</small>${l.join('')}</div>`);

$$('img[data-src]').forEach(i => i.src = img(i.dataset.src));
$$('.btn').forEach(b => b.insertAdjacentHTML('beforeend', '<u></u>'));

/* split headings into words */
const split = el => [...el.childNodes].forEach(n => {
  if (n.nodeType != 3) return split(n);
  n.replaceWith(...n.textContent.split(/(\s+)/).map(w => w.trim() ? Object.assign(document.createElement('span'), { className: 'w', textContent: w }) : w));
});
split($('[data-words]')); split($('#scrub'));
$$('[data-words] .w').forEach((w, i) => w.style.setProperty('--d', i));

/* reveal on view */
const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && (e.target.classList.add('in'), io.unobserve(e.target))), { threshold: .12 });
$$('[data-r]').forEach(e => io.observe(e));
requestAnimationFrame(() => document.body.classList.add('ready'));

/* scroll: nav, word scrub, parallax */
const words = $$('#scrub .w');
const onScroll = () => {
  $('#nav').classList.toggle('solid', scrollY > 40);
  const r = $('#scrub').getBoundingClientRect(), p = (innerHeight * .9 - r.top) / (r.height + innerHeight * .35);
  words.forEach((w, i) => w.style.opacity = calm ? 1 : Math.min(1, Math.max(.14, (p * words.length - i) / 4)));
  if (!calm) $$('.par img').forEach(i => { const b = i.parentNode.getBoundingClientRect(); i.style.translate = `0 ${(b.top + b.height / 2 - innerHeight / 2) * -.07}px`; });
};
addEventListener('scroll', onScroll, { passive: true }); onScroll();
if (window.Lenis && !calm) new Lenis({ autoRaf: true, anchors: true });

/* hero + testimonials share one rotator */
const rotator = (groups, ms, dur) => {
  let n = 0, t;
  const go = i => {
    n = (i + groups[0].length) % groups[0].length;
    groups.forEach(g => g.forEach((el, k) => { el.classList.remove('on'); if (k == n) { void el.offsetWidth; el.classList.add('on'); } }));
    clearTimeout(t); if (!calm) t = setTimeout(go, ms, n + 1);
    if (dur) document.documentElement.style.setProperty(dur, ms + 'ms');
  };
  go(0); return { go, step: d => go(n + d) };
};
const hero = rotator([$$('#slides img'), $$('#picks button')], 5500, '--slide');
$$('#picks button').forEach((b, i) => b.onclick = () => hero.go(i));
fill('#dots', $$('blockquote'), () => '<button aria-label="Testimonio"></button>');
const quotes = rotator([$$('blockquote'), $$('#dots button')], 6500);
$$('[data-go]').forEach(b => b.onclick = () => quotes.step(+b.dataset.go));
$$('#dots button').forEach((b, i) => b.onclick = () => quotes.go(i));

/* price tabs */
const tabs = $$('#tabs button');
const tab = b => {
  tabs.forEach(x => x.classList.toggle('on', x == b));
  Object.assign($('#tabs i').style, { left: b.offsetLeft + 'px', width: b.offsetWidth + 'px' });
  $('#rows').innerHTML = prices[b.textContent].map(([t, d, s], i) => `<div class="price" style="--d:${i}"><span><b>${t}</b><small>${d}</small></span><strong>S/ ${s}</strong></div>`).join('');
};
tabs.forEach(b => b.onclick = () => tab(b));
document.fonts.ready.then(() => tab($('#tabs .on') || tabs[0]));
addEventListener('resize', () => tab($('#tabs .on')));

$$('.q button').forEach(b => b.onclick = () => b.setAttribute('aria-expanded', b.parentNode.classList.toggle('open')));
$('#burger').onclick = () => $('#nav').classList.toggle('menu');
$('#menu').onclick = e => e.target.closest('a') && $('#nav').classList.remove('menu');
$('#form').onsubmit = e => {
  e.preventDefault();
  const { n, m } = e.target.elements;
  open('https://wa.me/51970606507?text=' + encodeURIComponent(`Hola, soy ${n.value}. Quiero una cita: ${m.value}`), '_blank', 'noopener');
};
