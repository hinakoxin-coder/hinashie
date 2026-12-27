(()=>{
'use strict';
const url=new URL(location.pathname,location.origin).href;
const title=document.querySelector('meta[property="og:title"]')?.content||document.title;
const text=title+'｜初星学園プロデューサー手帳';
const linkIcon='<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>';
const checkIcon='<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12 4 4L19 6"/></svg>';
document.querySelectorAll('[data-article-share]').forEach(root=>{
 root.innerHTML='<div class="article-share-heading"><span class="article-share-label">SHARE THIS ARTICLE</span><span class="article-share-caption">この記事をシェア</span></div><div class="article-share-actions"><a class="article-share-button article-share-x" target="_blank" rel="noopener noreferrer" aria-label="Xで記事をシェア"><svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor" aria-hidden="true"><path d="M18.9 2H22l-6.78 7.75L23.2 22h-6.25l-4.9-7.44L5.54 22H2.4l7.25-8.3L1.8 2h6.4l4.43 6.77L18.9 2Zm-1.1 18h1.73L7.27 3.9H5.42L17.8 20Z"/></svg><span>Xでシェア</span><span class="article-share-chevron" aria-hidden="true">↗</span></a><button type="button" class="article-share-button article-share-copy">'+linkIcon+'<span>リンクをコピー</span></button></div><span class="article-share-feedback" role="status" aria-live="polite"></span>';
 root.querySelector('a').href='https://twitter.com/intent/tweet?'+new URLSearchParams({text,url}).toString();
 const button=root.querySelector('button');
 button.addEventListener('click',async()=>{const feedback=root.querySelector('.article-share-feedback');try{await navigator.clipboard.writeText(url);feedback.textContent='リンクをコピーしました';button.innerHTML=checkIcon+'<span>コピーしました</span>';button.classList.add('is-copied');setTimeout(()=>{button.innerHTML=linkIcon+'<span>リンクをコピー</span>';button.classList.remove('is-copied');feedback.textContent='';},2200);}catch(_){feedback.textContent='コピーできませんでした。ブラウザの設定をご確認ください。';}});
});
})();