const menu=document.querySelector('.menu-toggle'),nav=document.querySelector('nav');
function closeMenu(){nav.classList.remove('open');menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','打开导航');menu.textContent='菜单 ＋'}
menu.addEventListener('click',()=>{const open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'关闭导航':'打开导航');menu.textContent=open?'关闭 ×':'菜单 ＋'});
nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeMenu));document.addEventListener('keydown',event=>{if(event.key==='Escape')closeMenu()});
document.getElementById('copy-wechat').addEventListener('click',async()=>{const status=document.getElementById('copy-status');try{await navigator.clipboard.writeText('hexx--');status.textContent='微信号 hexx-- 已复制。'}catch{status.textContent='请长按或选中复制微信号：hexx--';}});
const awardsDetails=document.querySelector('.awards details');let originalOpen=false;
window.addEventListener('beforeprint',()=>{originalOpen=awardsDetails.open;awardsDetails.open=true;});window.addEventListener('afterprint',()=>{awardsDetails.open=originalOpen;});document.querySelector('.print-button').addEventListener('click',()=>window.print());
// Motion is progressive enhancement: all content stays readable without it.
const motionPreference=window.matchMedia('(prefers-reduced-motion: reduce)');
const revealTargets=[...document.querySelectorAll('.portrait,.about-body,.section-heading,.stats,.skill-grid article,.journey,.award-row,.proof-heading,.rolls,.reel-group,.contact-title,.contact-grid')];
let revealObserver;
function configureReveals(){
 if(revealObserver)revealObserver.disconnect();
 revealTargets.forEach(el=>{el.classList.remove('reveal-pending');el.classList.add('reveal')});
 if(motionPreference.matches||!('IntersectionObserver' in window)){revealTargets.forEach(el=>el.classList.add('is-visible'));return;}
 revealObserver=new IntersectionObserver(entries=>{entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-visible');entry.target.classList.remove('reveal-pending');revealObserver.unobserve(entry.target)}})},{threshold:.08,rootMargin:'0px 0px -25px 0px'});
 revealTargets.forEach(el=>{if(!el.classList.contains('is-visible')){el.classList.add('reveal-pending');revealObserver.observe(el)}});
}
const progress=document.querySelector('.scroll-progress'),heroImage=document.querySelector('.hero-image'),header=document.querySelector('.site-header');
let scrollFrame=0;
function updateScroll(){scrollFrame=0;const distance=document.documentElement.scrollHeight-innerHeight;progress.style.transform=`scaleX(${distance>0?Math.min(1,Math.max(0,scrollY/distance)):0})`;header.classList.toggle('scrolled',scrollY>15);if(heroImage&&!motionPreference.matches){const rect=heroImage.getBoundingClientRect();if(rect.bottom>0&&rect.top<innerHeight){const amount=Math.max(0,Math.min(1,(innerHeight-rect.top)/(innerHeight+rect.height)));heroImage.style.setProperty('--hero-scale',String(1+Math.max(0,amount-.5)*.15))}}}
function queueScroll(){if(!scrollFrame)scrollFrame=requestAnimationFrame(updateScroll)}
window.addEventListener('scroll',queueScroll,{passive:true});window.addEventListener('resize',queueScroll,{passive:true});motionPreference.addEventListener('change',()=>{configureReveals();queueScroll()});
configureReveals();updateScroll();

// Keep the original links usable even without dialogs or JavaScript.
const grid = document.getElementById('work-grid');
const photos = [...grid.querySelectorAll('.frame')];
const filters = document.querySelectorAll('[data-filter]');
const number = n => String(n).padStart(2, '0');
let visiblePhotos = photos;
let selection = 0;
for (const filter of filters) {
  filter.addEventListener('click', () => {
    for (const item of filters) item.setAttribute('aria-pressed', String(item === filter));
    const key = filter.dataset.filter;
    visiblePhotos = photos.filter(photo => key === 'all' || photo.dataset.category === key);
    const rows = [];
    visiblePhotos.forEach((photo, i) => {
      if (i % 4 === 0) {
        const row = document.createElement('div');
        row.className = 'film-contact-strip';
        rows.push(row);
      }
      rows[rows.length - 1].append(photo);
    });
    grid.replaceChildren(...rows);
    document.getElementById('work-count').textContent = visiblePhotos.length + ' 张';
    queueScroll();
  });
}

const lightbox = document.getElementById('lightbox');
const image = document.getElementById('lightbox-image');
const previous = document.getElementById('previous-work');
const next = document.getElementById('next-work');
function showPhoto(index) {
  const total = visiblePhotos.length;
  selection = (index + total) % total;
  const frame = visiblePhotos[selection];
  image.src = frame.href;
  image.alt = frame.querySelector('img').alt;
  document.getElementById('lightbox-title').textContent = image.alt;
  document.getElementById('lightbox-category').textContent = frame.dataset.label;
  document.getElementById('lightbox-position').textContent = number(selection + 1) + ' / ' + number(total);
  previous.disabled = next.disabled = total === 1;
  if (!motionPreference.matches && image.animate) {
    image.animate([{opacity: .45, transform:'scale(.985)'}, {opacity:1, transform:'none'}], {duration:260});
  }
}
function useDialog(link, dialog, open) {
  link.addEventListener('click', event => {
    if (!dialog.showModal || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    dialog.showModal();
    open();
  });
}
photos.forEach(frame => useDialog(frame, lightbox, () => showPhoto(visiblePhotos.indexOf(frame))));
previous.onclick = () => showPhoto(selection - 1);
next.onclick = () => showPhoto(selection + 1);
lightbox.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft') previous.click();
  if (event.key === 'ArrowRight') next.click();
});
let startTouch;
image.addEventListener('touchstart', event => {
  startTouch = event.touches.length === 1 ? event.touches[0] : null;
}, {passive:true});
image.addEventListener('touchend', event => {
  if (!startTouch) return;
  const dx = event.changedTouches[0].clientX - startTouch.clientX;
  const dy = event.changedTouches[0].clientY - startTouch.clientY;
  if (Math.abs(dx) > Math.max(40, Math.abs(dy))) (dx < 0 ? next : previous).click();
  startTouch = null;
}, {passive:true});

const screenDialog = document.getElementById('screening');
const videos = [...screenDialog.querySelectorAll('video')];
document.querySelectorAll('#motion .frame').forEach((frame, index) => {
  const player = videos.find(video => video.src === frame.href);
  if (!player) return;
  useDialog(frame, screenDialog, () => {
    player.hidden = false;
    screenDialog.querySelector('a').href = player.src;
    document.getElementById('film-title').textContent = player.getAttribute('aria-label');
    document.getElementById('film-position').textContent = number(index+1) + ' / ' + number(videos.length);
    player.play().catch(() => { /* Native controls remain available for manual play. */ });
  });
});
screenDialog.addEventListener('close', () => {
  for (const video of videos) {
    video.pause();
    video.hidden = true;
  }
});
for (const dialog of [lightbox, screenDialog]) {
  dialog.querySelector('.lightbox-bar button').onclick = () => dialog.close();
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
}

// A small, manual edit of the portfolio. No timer competes with reading.
const cover = document.querySelector('.hero');
const slides = [...cover.querySelectorAll('.hero-image img')];
const chapters = cover.querySelector('.chapter');
const [back, forward] = chapters.querySelectorAll('button');
const thumbs = document.createElement('div');
thumbs.className = 'thumbs';
let currentShot = 0;
const choices = slides.map((photo, index) => {
  const choice = document.createElement('button');
  choice.type = 'button';
  choice.setAttribute('aria-label', '显示封面：' + photo.dataset.caption);
  const thumb = new Image();
  thumb.src = photo.src;
  thumb.alt = '';
  choice.append(thumb);
  choice.addEventListener('click', () => chooseShot(index));
  thumbs.append(choice);
  return choice;
});
chapters.prepend(thumbs);
function chooseShot(index) {
  currentShot = (index + slides.length) % slides.length;
  slides.forEach((photo, i) => {
    const selected = i === currentShot;
    photo.classList.toggle('active', selected);
    photo.setAttribute('aria-hidden', String(!selected));
    choices[i].setAttribute('aria-pressed', String(selected));
  });
  cover.querySelector('.shot span').textContent = slides[currentShot].dataset.caption;
  chapters.querySelector('b').textContent = number(currentShot + 1);
  chapters.style.setProperty('--fraction', (currentShot + 1) / slides.length);
}
chooseShot(0);
back.onclick = () => chooseShot(currentShot - 1);
forward.onclick = () => chooseShot(currentShot + 1);
chapters.addEventListener('keydown', event => {
  if (!['ArrowRight','ArrowLeft'].includes(event.key)) return;
  event.preventDefault();
  chooseShot(currentShot + (event.key === 'ArrowRight' ? 1 : -1));
  if (thumbs.contains(event.target)) choices[currentShot].focus();
});
let start;
cover.addEventListener('touchstart', event => {
  start = event.touches.length === 1 ? event.touches[0] : null;
}, {passive:true});
cover.addEventListener('touchend', event => {
  if (!start) return;
  const dx = event.changedTouches[0].clientX - start.clientX;
  const dy = event.changedTouches[0].clientY - start.clientY;
  if (Math.abs(dx) > Math.max(50, Math.abs(dy)*1.4)) chooseShot(currentShot + (dx < 0 ? 1 : -1));
  start = null;
}, {passive:true});
document.addEventListener('click', event => {
  if (!header.contains(event.target) && nav.classList.contains('open')) closeMenu();
});
if ('IntersectionObserver' in window) {
  const links = [...nav.querySelectorAll('a')];
  const highlight = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      for (const link of links) {
        if (link.hash === '#' + entry.target.id) link.setAttribute('aria-current','location');
        else link.removeAttribute('aria-current');
      }
    }
  }, {rootMargin:'-22% 0px -55% 0px'});
  document.querySelectorAll('main > section').forEach(section => highlight.observe(section));
}
