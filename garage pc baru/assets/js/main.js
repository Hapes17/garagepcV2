/* ==========================================================================
   GARAGE PC — Core Interactions, Catalog Filter, PC Builder & WhatsApp Sync
   ========================================================================== */

const WA_NUMBER = '6289521013133'; // Ganti dengan nomor WhatsApp resmi GARAGE PC

const formatIDR = (num) => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0
  }).format(num);
};

document.addEventListener('DOMContentLoaded', () => {
  initNavigation();
  initScrollReveal();
  initAccordion();
  initCatalog();
  initPCBuilder();
  initContactForm();
  initServiceBooking();
});

/* 1. Navigation & Dropdown */
function initNavigation() {
  const toggle = document.querySelector('.nav-toggle');
  const menu = document.querySelector('.nav-menu');
  const dropdowns = document.querySelectorAll('.nav-dropdown');

  if (toggle && menu) {
    toggle.addEventListener('click', () => {
      menu.classList.toggle('is-open');
    });
  }

  dropdowns.forEach((drop) => {
    const trigger = drop.querySelector('.nav-dropdown__trigger');
    if (trigger) {
      trigger.addEventListener('click', (e) => {
        e.preventDefault();
        drop.classList.toggle('is-open');
      });
    }
  });

  document.addEventListener('click', (e) => {
    dropdowns.forEach((drop) => {
      if (!drop.contains(e.target)) drop.classList.remove('is-open');
    });
  });
}

/* 2. Smooth Scroll Reveal */
function initScrollReveal() {
  const elements = document.querySelectorAll('.reveal');
  if (!elements.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  elements.forEach((el) => observer.observe(el));
}

/* 3. Accordion (Service FAQ) */
function initAccordion() {
  const triggers = document.querySelectorAll('.accordion-trigger');
  triggers.forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.accordion-item');
      item.classList.toggle('is-open');
    });
  });
}

/* 4. Catalog Filter & Quick Spec Modal */
function initCatalog() {
  const filterButtons = document.querySelectorAll('[data-filter]');
  const searchInput = document.getElementById('catalogSearch');
  const cards = document.querySelectorAll('.product-card');
  const modal = document.getElementById('specModal');

  if (!cards.length) return;

  let activeCategory = 'all';

  const applyFilters = () => {
    const query = searchInput ? searchInput.value.toLowerCase().trim() : '';
    cards.forEach((card) => {
      const cat = card.dataset.category;
      const text = card.textContent.toLowerCase();
      const matchCat = activeCategory === 'all' || cat === activeCategory;
      const matchQuery = !query || text.includes(query);
      card.style.display = matchCat && matchQuery ? 'flex' : 'none';
    });
  };

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterButtons.forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      activeCategory = btn.dataset.filter;
      applyFilters();
    });
  });

  if (searchInput) {
    searchInput.addEventListener('input', applyFilters);
  }

  // Modal Detail
  if (modal) {
    const closeBtn = modal.querySelector('.modal__close');
    const titleEl = document.getElementById('modalTitle');
    const skuEl = document.getElementById('modalSku');
    const specsEl = document.getElementById('modalSpecs');
    const priceEl = document.getElementById('modalPrice');
    const waBtn = document.getElementById('modalWaBtn');

    document.querySelectorAll('[data-modal-trigger]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const card = btn.closest('.product-card');
        const title = card.dataset.title;
        const sku = card.dataset.sku;
        const specs = card.dataset.specs;
        const price = card.dataset.price;

        titleEl.textContent = title;
        skuEl.textContent = sku;
        specsEl.textContent = specs;
        priceEl.textContent = price;

        const msg = `Halo GARAGE PC, saya tertarik dengan unit/komponen:\n• Produk: ${title} (${sku})\n• Harga: ${price}\nApakah stok tersedia?`;
        waBtn.href = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}`;
        modal.classList.add('is-open');
      });
    });

    const closeModal = () => modal.classList.remove('is-open');
    closeBtn.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });
  }
}

/* 5. Custom PC Builder Simulator */
function initPCBuilder() {
  const form = document.getElementById('pcBuilderForm');
  if (!form) return;

  const selects = form.querySelectorAll('select[data-part]');
  const subtotalEl = document.getElementById('simSubtotal');
  const assemblyEl = document.getElementById('simAssembly');
  const totalEl = document.getElementById('simTotal');
  const wattEl = document.getElementById('simWatt');
  const summaryList = document.getElementById('simSummaryList');
  const waTrigger = document.getElementById('simWaBtn');
  const resetBtn = document.getElementById('simResetBtn');

  const ASSEMBLY_FEE = 450000; // Jasa rakit, cable management presisi, BIOS & burn-in test

  const calculate = () => {
    let subtotal = 0;
    let totalWatt = 65; // Base overhead (fan, motherboard, storage)
    const selectedItems = [];

    selects.forEach((select) => {
      const opt = select.options[select.selectedIndex];
      const price = parseInt(opt.dataset.price || '0', 10);
      const watt = parseInt(opt.dataset.watt || '0', 10);
      const label = select.dataset.part;

      if (price > 0) {
        subtotal += price;
        totalWatt += watt;
        selectedItems.push({ label, name: opt.text.split(' — ')[0], price });
      }
    });

    const assembly = subtotal > 0 ? ASSEMBLY_FEE : 0;
    const grandTotal = subtotal + assembly;
    const recommendedPSU = subtotal > 0 ? Math.ceil((totalWatt * 1.35) / 50) * 50 : 0;

    subtotalEl.textContent = formatIDR(subtotal);
    assemblyEl.textContent = formatIDR(assembly);
    totalEl.textContent = formatIDR(grandTotal);
    wattEl.textContent = subtotal > 0 ? `~${totalWatt}W (Rekomendasi PSU ≥ ${recommendedPSU}W)` : '0W';

    if (selectedItems.length === 0) {
      summaryList.innerHTML = '<p style="font-size:0.85rem;color:var(--text-muted)">Pilih komponen di panel kiri untuk melihat ringkasan rakitan.</p>';
    } else {
      summaryList.innerHTML = selectedItems
        .map(
          (item) => `
          <div style="display:flex;justify-content:space-between;gap:12px;padding:8px 0;border-bottom:var(--border);font-size:0.82rem;">
            <span style="color:var(--text-secondary)">${item.label}: <strong style="color:var(--text-primary);font-weight:500">${item.name}</strong></span>
            <span class="font-mono" style="color:var(--accent)">${formatIDR(item.price)}</span>
          </div>`
        )
        .join('');
    }

    waTrigger.onclick = () => {
      if (!selectedItems.length) {
        alert('Silakan pilih minimal satu komponen terlebih dahulu.');
        return;
      }
      const lines = selectedItems.map((i) => `• ${i.label}: ${i.name} (${formatIDR(i.price)})`).join('\n');
      const msg = `Halo GARAGE PC, berikut simulasi rakit PC custom saya:\n\n${lines}\n\n• Estimasi Daya: ~${totalWatt}W\n• Jasa Rakit & Stress Test: ${formatIDR(assembly)}\n• Total Estimasi: ${formatIDR(grandTotal)}\n\nMohon cek ketersediaan dan kompatibilitasnya.`;
      window.open(`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}`, '_blank');
    };
  };

  selects.forEach((s) => s.addEventListener('change', calculate));
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      form.reset();
      calculate();
    });
  }
  calculate();
}

/* 6. Contact Form to WhatsApp */
function initContactForm() {
  const form = document.getElementById('contactForm');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const nama = form.querySelector('#nama').value.trim();
    const layanan = form.querySelector('#layanan').value;
    const budget = form.querySelector('#budget').value;
    const pesan = form.querySelector('#pesan').value.trim();

    const text = `Halo GARAGE PC, saya ingin konsultasi:\n• Nama: ${nama}\n• Kebutuhan: ${layanan}\n• Estimasi Budget: ${budget}\n• Detail: ${pesan}`;
    window.open(`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(text)}`, '_blank');
  });
}

/* 7. Service Booking Form */
function initServiceBooking() {
  const form = document.getElementById('serviceForm');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const nama = form.querySelector('#srvNama').value.trim();
    const paket = form.querySelector('#srvPaket').value;
    const keluhan = form.querySelector('#srvKeluhan').value.trim();

    const text = `Halo GARAGE PC, saya ingin booking layanan servis:\n• Nama: ${nama}\n• Paket Layanan: ${paket}\n• Keluhan/Catatan: ${keluhan}`;
    window.open(`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(text)}`, '_blank');
  });
}
