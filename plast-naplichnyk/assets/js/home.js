document.addEventListener('DOMContentLoaded', async () => {
  const wrapper = document.getElementById('camps-swiper-wrapper');
  if (!wrapper) return;

  const { escapeHtml, fetchData, formatPrice, getCampArtwork, showDataError } = window.PlastApp;

  try {
    const data = await fetchData();
    wrapper.innerHTML = data.camps.map((camp) => `
      <div class="swiper-slide h-auto pb-2">
        <article class="surface-card surface-card-hover flex flex-col h-full rounded-2xl overflow-hidden">
          <div class="camp-art-wrap p-5 flex flex-col justify-between text-white">
            ${getCampArtwork(camp.type)}
            <div class="relative z-10 flex items-center justify-between gap-2">
              <span class="inline-block px-2.5 py-1 text-xs font-bold rounded-full bg-black/40 backdrop-blur-sm border border-white/20">
                ${escapeHtml(camp.seasonLabel)} · ${Number(camp.days)} дн.
              </span>
              <span class="inline-block px-2 py-0.5 text-[11px] font-semibold rounded-full bg-amber-400/90 text-stone-950">
                ${escapeHtml(camp.difficultyLabel)}
              </span>
            </div>
            <h3 class="relative z-10 text-lg font-extrabold leading-snug drop-shadow mt-8 max-w-[78%]">
              ${escapeHtml(camp.title)}
            </h3>
          </div>
          <div class="p-5 flex flex-col flex-1">
            <p class="text-xs font-semibold text-accent mb-2">
              📍 ${escapeHtml(camp.location)} • ${escapeHtml(camp.uladLabel)}
            </p>
            <p class="text-sm text-sub leading-relaxed flex-1">
              ${escapeHtml(camp.summary)}
            </p>
            <div class="mt-4 pt-4 border-t border-theme flex items-center justify-between gap-2">
              <span class="font-extrabold text-sm text-main">
                ~${formatPrice(camp.priceUah)}
              </span>
              <a href="./builder.html?preset=${encodeURIComponent(camp.type)}"
                 class="text-sm font-bold text-accent hover:underline">
                Зібрати наплічник →
              </a>
            </div>
          </div>
        </article>
      </div>
    `).join('');

    if (typeof Swiper !== 'undefined') {
      new Swiper('.camps-swiper', {
        slidesPerView: 1,
        spaceBetween: 20,
        loop: data.camps.length > 3,
        autoplay: { delay: 4600, disableOnInteraction: true, pauseOnMouseEnter: true },
        pagination: { el: '.swiper-pagination', clickable: true },
        navigation: { nextEl: '.swiper-button-next', prevEl: '.swiper-button-prev' },
        breakpoints: {
          640: { slidesPerView: 2 },
          1024: { slidesPerView: 3 }
        }
      });
    }
  } catch {
    showDataError(wrapper);
  }
});