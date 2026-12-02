/* adds .scrolled to the header once the page moves, so the glass firms up and the bar slims */
(function(){var h=document.querySelector('.site-header');if(!h)return;function u(){h.classList.toggle('scrolled',window.scrollY>24)}addEventListener('scroll',u,{passive:true});u();})();
