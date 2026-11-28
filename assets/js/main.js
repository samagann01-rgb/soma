document.documentElement.classList.add('js');
document.addEventListener('DOMContentLoaded', () => {
  const header = document.querySelector('[data-header]');
  const updateHeader = () => header && header.classList.toggle('scrolled', window.scrollY > 12);
  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });

  const menuToggle = document.querySelector('[data-menu-toggle]');
  const nav = document.querySelector('[data-main-nav], #main-nav');
  const closeMenu = () => {
    document.body.classList.remove('menu-open');
    menuToggle?.setAttribute('aria-expanded', 'false');
    menuToggle?.setAttribute('aria-label', 'Открыть меню');
  };
  menuToggle?.addEventListener('click', () => {
    const open = document.body.classList.toggle('menu-open');
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
  });
  nav?.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') closeMenu();
  });
  window.addEventListener('resize', () => {
    if (window.innerWidth > 980) closeMenu();
  });

  const revealItems = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealItems.forEach(item => revealObserver.observe(item));
  } else {
    revealItems.forEach(item => item.classList.add('visible'));
  }

  document.querySelectorAll('[data-compare]').forEach(compare => {
    const slider = compare.querySelector('input[type="range"]');
    const update = () => compare.style.setProperty('--pos', `${slider.value}%`);
    slider.addEventListener('input', update);
    update();
  });

  document.querySelectorAll('[data-filter]').forEach(button => {
    button.addEventListener('click', () => {
      document.querySelectorAll('[data-filter]').forEach(item => item.classList.toggle('active', item === button));
      const filter = button.dataset.filter;
      document.querySelectorAll('[data-case]').forEach(card => {
        card.hidden = filter !== 'all' && card.dataset.case !== filter;
        if (!card.hidden) card.classList.add('visible');
      });
    });
  });

  document.querySelectorAll('[data-price-tab]').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('[data-price-tab]').forEach(item => {
        const active = item === tab;
        item.classList.toggle('active', active);
        item.setAttribute('aria-selected', String(active));
      });
      document.querySelectorAll('[data-price-category]').forEach(row => {
        row.hidden = row.dataset.priceCategory !== tab.dataset.priceTab;
      });
    });
  });

  const form = document.querySelector('#order-form');
  if (form) {
    const services = {
      shoes: [
        ['Набойка', 900],
        ['Замена каблука', 1500],
        ['Прошивка', 2400],
        ['Окрашивание', 4500],
        ['Чистка', 1600]
      ],
      bags: [
        ['Чистка сумки', 1500],
        ['Восстановление швов', 2500],
        ['Замена ручек', 3200],
        ['Замена фурнитуры', 800],
        ['Реставрация цвета', 4000]
      ],
      clothes: [
        ['Укорачивание', 1200],
        ['Подгонка по фигуре', 2500],
        ['Замена молнии', 1800],
        ['Локальный ремонт', 900],
        ['Реставрация куртки', 6500]
      ]
    };
    const categoryNames = { shoes: 'Обувь', bags: 'Сумки', clothes: 'Одежда' };
    const serviceSelect = form.querySelector('#service');
    const quantityInput = form.querySelector('#quantity');
    const deadlineSelect = form.querySelector('#deadline');
    const nameInput = form.querySelector('#name');
    const phoneInput = form.querySelector('#phone');
    const consentInput = form.querySelector('#consent');
    const visitDate = form.querySelector('#visit-date');
    const photoInput = form.querySelector('#photo');
    const uploadLabel = form.querySelector('#upload-label');
    const summaryCategory = document.querySelector('[data-summary-category]');
    const summaryService = document.querySelector('[data-summary-service]');
    const summaryQuantity = document.querySelector('[data-summary-quantity]');
    const summaryDeadline = document.querySelector('[data-summary-deadline]');
    const summaryTotal = document.querySelector('[data-summary-total]');
    let currentStep = 1;

    const money = value => `${new Intl.NumberFormat('ru-RU').format(value)} ₽`;
    const getCategory = () => form.querySelector('input[name="category"]:checked')?.value || 'shoes';
    const getQuantity = () => Math.max(1, Math.min(20, Number(quantityInput.value) || 1));
    const plural = count => count === 1 ? 'вещь' : count < 5 ? 'вещи' : 'вещей';

    const updateSummary = () => {
      const option = serviceSelect.selectedOptions[0];
      const quantity = getQuantity();
      const price = Number(option?.dataset.price || 0);
      summaryCategory.textContent = categoryNames[getCategory()];
      summaryService.textContent = option?.value || '—';
      summaryQuantity.textContent = `${quantity} ${plural(quantity)}`;
      summaryDeadline.textContent = deadlineSelect.value;
      summaryTotal.textContent = price ? `от ${money(price * quantity)}` : '— ₽';
    };

    const setServices = category => {
      serviceSelect.innerHTML = '<option value="">Выберите услугу</option>';
      services[category].forEach(([name, price]) => {
        const option = document.createElement('option');
        option.value = name;
        option.dataset.price = price;
        option.textContent = `${name} — от ${money(price)}`;
        serviceSelect.appendChild(option);
      });
      clearError(serviceSelect);
      updateSummary();
    };

    const clearError = field => {
      field.classList.remove('invalid');
      const error = form.querySelector(`[data-error-for="${field.id}"]`);
      error?.classList.remove('visible');
    };
    const showError = field => {
      field.classList.add('invalid');
      const error = form.querySelector(`[data-error-for="${field.id}"]`);
      error?.classList.add('visible');
    };

    const setStep = step => {
      currentStep = step;
      form.querySelectorAll('[data-step]').forEach(item => {
        item.hidden = Number(item.dataset.step) !== step;
      });
      document.querySelectorAll('[data-progress]').forEach(item => {
        const value = Number(item.dataset.progress);
        item.classList.toggle('active', value === step);
        item.classList.toggle('done', value < step);
      });
      const heading = form.querySelector(`[data-step="${step}"] h3`);
      if (window.innerWidth < 720) heading?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    form.querySelectorAll('input[name="category"]').forEach(radio => {
      radio.addEventListener('change', () => setServices(radio.value));
    });
    serviceSelect.addEventListener('change', () => {
      clearError(serviceSelect);
      updateSummary();
    });
    deadlineSelect.addEventListener('change', updateSummary);
    quantityInput.addEventListener('input', () => {
      quantityInput.value = getQuantity();
      updateSummary();
    });
    form.querySelectorAll('[data-quantity]').forEach(button => {
      button.addEventListener('click', () => {
        quantityInput.value = getQuantity() + Number(button.dataset.quantity);
        quantityInput.value = getQuantity();
        updateSummary();
      });
    });

    form.querySelector('[data-next]').addEventListener('click', () => {
      if (!serviceSelect.value) {
        showError(serviceSelect);
        serviceSelect.focus();
        return;
      }
      setStep(2);
    });
    form.querySelector('[data-back]').addEventListener('click', () => setStep(1));

    [serviceSelect, nameInput, phoneInput, consentInput].forEach(field => {
      field.addEventListener('input', () => clearError(field));
      field.addEventListener('change', () => clearError(field));
    });

    if (visitDate) {
      const today = new Date();
      const localToday = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().split('T')[0];
      visitDate.min = localToday;
    }

    photoInput?.addEventListener('change', () => {
      const file = photoInput.files[0];
      if (!file) return;
      if (!file.type.startsWith('image/')) {
        uploadLabel.textContent = 'Нужен файл изображения';
        photoInput.value = '';
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        uploadLabel.textContent = 'Файл больше 10 МБ';
        photoInput.value = '';
        return;
      }
      uploadLabel.textContent = `Прикреплено: ${file.name}`;
    });

    form.addEventListener('submit', event => {
      event.preventDefault();
      let valid = true;
      if (!nameInput.value.trim()) {
        showError(nameInput);
        valid = false;
      }
      const phoneDigits = phoneInput.value.replace(/\D/g, '');
      if (phoneDigits.length < 10 || phoneDigits.length > 15) {
        showError(phoneInput);
        valid = false;
      }
      if (!consentInput.checked) {
        showError(consentInput);
        valid = false;
      }
      if (!valid) {
        const firstInvalid = form.querySelector('.invalid');
        firstInvalid?.focus();
        return;
      }

      const data = Object.fromEntries(new FormData(form).entries());
      data.photoName = photoInput.files[0]?.name || '';
      data.categoryName = categoryNames[getCategory()];
      data.quantity = getQuantity();
      data.orderNumber = `SOMA-${String(Date.now()).slice(-5)}`;
      data.createdAt = new Date().toISOString();

      try {
        const stored = JSON.parse(localStorage.getItem('soma-orders') || '[]');
        stored.push(data);
        localStorage.setItem('soma-orders', JSON.stringify(stored));
      } catch (error) {
        console.warn('Не удалось сохранить заявку локально', error);
      }

      const message = [
        'Здравствуйте! Хочу оформить заказ в SOMA.',
        `Заявка: № ${data.orderNumber}`,
        `Имя: ${data.name.trim()}`,
        `Категория: ${data.categoryName}`,
        `Услуга: ${data.service}`,
        `Количество: ${data.quantity}`,
        `Срок: ${data.deadline}`,
        data.visitDate ? `Желаемая дата: ${data.visitDate}` : '',
        data.comment?.trim() ? `Комментарий: ${data.comment.trim()}` : '',
        'Свяжитесь со мной, пожалуйста.'
      ].filter(Boolean).join('\n');
      const whatsappUrl = `https://wa.me/77055174101?text=${encodeURIComponent(message)}`;
      const whatsappLink = document.querySelector('[data-whatsapp-link]');
      if (whatsappLink) whatsappLink.href = whatsappUrl;

      document.querySelector('[data-success-name]').textContent = data.name.trim().split(' ')[0] || 'друг';
      document.querySelector('[data-order-number]').textContent = `Заявка № ${data.orderNumber}`;
      form.classList.add('hidden');
      document.querySelector('.order-summary').style.display = 'none';
      const success = document.querySelector('#order-success');
      success.classList.add('visible');
      success.scrollIntoView({ behavior: 'smooth', block: 'center' });
      window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
    });

    updateSummary();
  }
});
