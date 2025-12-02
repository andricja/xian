(function(){
  "use strict";

  // Utility helpers
  const $ = (sel, root=document) => root.querySelector(sel);
  const $$ = (sel, root=document) => Array.from(root.querySelectorAll(sel));

  // Sidebar toggle: toggles .sidebar-collapsed on body
  function setupSidebarToggle() {
    $$(".sidebar-toggle").forEach(btn=>{
      btn.addEventListener('click', (e)=>{
        e.preventDefault();
        document.body.classList.toggle('sidebar-collapsed');
      });
    });

    // responsive: clicking outside sidebar collapses on small screens
    document.addEventListener('click', (e)=>{
      if (window.innerWidth < 768) {
        const sidebar = $('.sidebar');
        if (!sidebar) return;
        if (!sidebar.contains(e.target) && !e.target.closest('.sidebar-toggle')) {
          document.body.classList.add('sidebar-collapsed');
        }
      }
    });
  }

  // If no explicit sidebar toggle exists, create a small toggle button
  function ensureAutoSidebarToggle() {
    if (!$('.sidebar')) return;
    if ($('.sidebar-toggle')) return; // already present
    const btn = document.createElement('button');
    btn.className = 'sidebar-toggle btn btn-sm btn-light';
    btn.setAttribute('aria-label','Toggle sidebar');
    btn.style.position = 'fixed';
    btn.style.top = '12px';
    btn.style.left = '12px';
    btn.style.zIndex = 1100;
    btn.style.borderRadius = '6px';
    btn.style.boxShadow = '0 2px 6px rgba(0,0,0,0.12)';
    btn.innerHTML = '<i class="fas fa-bars"></i>';
    document.body.appendChild(btn);
    btn.addEventListener('click', (e)=>{ e.preventDefault(); document.body.classList.toggle('sidebar-collapsed'); });
  }

  // Card tools (collapse, remove, maximize)
  function setupCardTools() {
    document.addEventListener('click', (e)=>{
      const el = e.target.closest('[data-card-widget]');
      if (!el) return;
      const action = el.getAttribute('data-card-widget');
      const card = el.closest('.card');
      if (!card) return;

      if (action === 'collapse') {
        const body = card.querySelector('.card-body');
        const footer = card.querySelector('.card-footer');
        if (card.classList.contains('collapsed')) {
          if (body) body.style.display = '';
          if (footer) footer.style.display = '';
          card.classList.remove('collapsed');
        } else {
          if (body) body.style.display = 'none';
          if (footer) footer.style.display = 'none';
          card.classList.add('collapsed');
        }
      }

      if (action === 'remove') {
        card.remove();
      }

      if (action === 'maximize') {
        if (card.classList.contains('maximized')) {
          document.body.classList.remove('card-maximized-active');
          card.style.position = '';
          card.style.top = '';
          card.style.left = '';
          card.style.width = '';
          card.style.height = '';
          card.style.zIndex = '';
          card.classList.remove('maximized');
        } else {
          document.body.classList.add('card-maximized-active');
          const rect = card.getBoundingClientRect();
          card.style.position = 'fixed';
          card.style.top = '10px';
          card.style.left = '10px';
          card.style.width = `calc(100% - 20px)`;
          card.style.height = `calc(100% - 20px)`;
          card.style.zIndex = 9999;
          card.classList.add('maximized');
        }
      }
    });
  }

  // Control sidebar toggling
  function setupControlSidebar() {
    $$("[data-widget=control-sidebar]").forEach(btn=>{
      btn.addEventListener('click', (e)=>{
        e.preventDefault();
        const target = btn.getAttribute('data-target') || '#control-sidebar';
        const el = document.querySelector(target);
        if (!el) return;
        el.classList.toggle('control-sidebar-open');
      });
    });
  }

  // Toasts using Bootstrap 5 markup (no dependency on jQuery)
  function createToastContainer() {
    let container = document.getElementById('adminlte-toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'adminlte-toast-container';
      container.style.position = 'fixed';
      container.style.top = '80px';
      container.style.right = '20px';
      container.style.zIndex = 1060;
      document.body.appendChild(container);
    }
    return container;
  }

  function showToast(message, type='info', timeout=4000) {
    const container = createToastContainer();
    const toast = document.createElement('div');
    toast.className = `toast align-items-center text-bg-${type} border-0 show`;
    toast.setAttribute('role','alert');
    toast.setAttribute('aria-live','assertive');
    toast.setAttribute('aria-atomic','true');
    toast.style.minWidth = '240px';
    toast.style.marginTop = '8px';

    toast.innerHTML = `
      <div class="d-flex">
        <div class="toast-body">${message}</div>
        <button type="button" class="btn-close btn-close-white me-2 m-auto" aria-label="Close"></button>
      </div>
    `;

    container.appendChild(toast);

    toast.querySelector('.btn-close').addEventListener('click', ()=>{
      toast.remove();
    });

    if (timeout > 0) setTimeout(()=>{ toast.remove(); }, timeout);
  }

  // Simple DataTable enhancement: add client-side sorting if table has .data-table
  function setupSimpleTables() {
    $$('.data-table').forEach(table => {
      // Enable simple column sorting
      const ths = Array.from(table.querySelectorAll('thead th'));
      ths.forEach((th, idx) => {
        th.style.cursor = 'pointer';
        th.addEventListener('click', ()=>{
          const tbody = table.querySelector('tbody');
          if (!tbody) return;
          const rows = Array.from(tbody.querySelectorAll('tr'));
          const current = th.getAttribute('data-sort') || 'none';
          const colIndex = idx;

          const getCellValue = (row, i) => row.children[i]?.innerText || '';

          rows.sort((a,b)=>{
            const aVal = getCellValue(a,colIndex).trim();
            const bVal = getCellValue(b,colIndex).trim();
            // numeric compare if both numeric
            const aNum = parseFloat(aVal.replace(/[^0-9.-]+/g, ''));
            const bNum = parseFloat(bVal.replace(/[^0-9.-]+/g, ''));
            if (!isNaN(aNum) && !isNaN(bNum)) return aNum - bNum;
            return aVal.localeCompare(bVal);
          });

          if (current === 'asc') { rows.reverse(); th.setAttribute('data-sort','desc'); }
          else th.setAttribute('data-sort','asc');

          // re-append
          tbody.innerHTML = '';
          rows.forEach(r=>tbody.appendChild(r));
        });
      });
    });
  }

  // Expose some utilities to window for pages to use
  window.AdminLTELike = {
    showToast,
    init: function(){
      ensureAutoSidebarToggle();
      setupSidebarToggle();
      setupCardTools();
      setupControlSidebar();
      setupSimpleTables();
    }
  };

  // Auto-init on DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', ()=>{ window.AdminLTELike.init(); });
  } else {
    window.AdminLTELike.init();
  }
})();
