/**
 * Controller for ExpoTech 2026
 * Handles: SPA Routing, Dynamic Speaker Modals, Speaker Category Filters, 
 * Info Sidebar Drawer, Countdown Timer, and Form Validation with Virtual Ticket Generation.
 */

document.addEventListener('DOMContentLoaded', () => {

  // ==========================================================
  // 1. SPA Router & Navigation Controller
  // ==========================================================
  const sections = document.querySelectorAll('.view-section');
  const navLinks = document.querySelectorAll('.nav-link');
  const navMenu = document.getElementById('nav-menu');
  const mobileToggle = document.getElementById('mobile-toggle');

  function showView(targetId) {
    const targetIdClean = targetId.replace('#', '') || 'inicio';
    const targetSection = document.getElementById(targetIdClean);
    
    if (!targetSection) return;

    // Toggle active classes on sections
    sections.forEach(sec => {
      sec.classList.remove('active-view');
    });
    targetSection.classList.add('active-view');

    // Toggle active classes on header nav links
    navLinks.forEach(link => {
      if (link.getAttribute('href') === '#' + targetIdClean) {
        link.classList.add('active');
      } else {
        link.classList.remove('active');
      }
    });

    // Handle scroll to top
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  // Handle click on all anchor links starting with '#'
  document.addEventListener('click', (e) => {
    const anchor = e.target.closest('a');
    if (anchor && anchor.getAttribute('href') && anchor.getAttribute('href').startsWith('#')) {
      const href = anchor.getAttribute('href');
      if (href !== '#') {
        // If mobile nav is open, close it
        if (navMenu && navMenu.classList.contains('active')) {
          mobileToggle.classList.remove('active');
          mobileToggle.setAttribute('aria-expanded', 'false');
          navMenu.classList.remove('active');
        }

        window.location.hash = href;
        e.preventDefault();
      }
    }
  });

  // Watch hash changes for browser forward/back buttons
  window.addEventListener('hashchange', () => {
    showView(window.location.hash);
  });

  // Load initial view based on current hash
  showView(window.location.hash || '#inicio');

  // Change Header background on scroll
  window.addEventListener('scroll', () => {
    const header = document.getElementById('main-header');
    if (header) {
      if (window.scrollY > 50) {
        header.classList.add('scrolled');
      } else {
        header.classList.remove('scrolled');
      }
    }
  });

  // Toggle Mobile Menu Button Click
  if (mobileToggle && navMenu) {
    mobileToggle.addEventListener('click', () => {
      const isExpanded = mobileToggle.getAttribute('aria-expanded') === 'true';
      mobileToggle.setAttribute('aria-expanded', !isExpanded);
      mobileToggle.classList.toggle('active');
      navMenu.classList.toggle('active');
    });
  }

  // ==========================================================
  // 2. Hero CTA SweetAlert
  // ==========================================================
  const heroCta = document.getElementById('hero-cta');
  if (heroCta) {
    heroCta.addEventListener('click', () => {
      Swal.fire({
        title: '¡Bienvenido a ExpoTech 2026!',
        text: 'Completa el formulario de inscripción para asegurar tu cupo en el evento tecnológico más importante del año.',
        icon: 'info',
        iconColor: '#06b6d4',
        background: '#0f1422',
        color: '#f8fafc',
        confirmButtonText: 'Ir al Formulario',
        confirmButtonColor: '#8b5cf6',
        showCancelButton: true,
        cancelButtonText: 'Ver Ponentes',
        cancelButtonColor: '#64748b'
      }).then((result) => {
        if (result.isConfirmed) {
          window.location.hash = '#inscripcion';
        } else if (result.dismiss === Swal.DismissReason.cancel) {
          window.location.hash = '#ponentes';
        }
      });
    });
  }

  // ==========================================================
  // 3. Countdown Timer
  // ==========================================================
  const eventDate = new Date('October 15, 2026 09:00:00').getTime();
  
  const timerInterval = setInterval(() => {
    const now = new Date().getTime();
    const distance = eventDate - now;

    // Calculations
    const days = Math.floor(distance / (1000 * 60 * 60 * 24));
    const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((distance % (1000 * 60)) / 1000);

    const daysEl = document.getElementById('days');
    const hoursEl = document.getElementById('hours');
    const minutesEl = document.getElementById('minutes');
    const secondsEl = document.getElementById('seconds');

    if (daysEl) daysEl.innerText = String(days).padStart(2, '0');
    if (hoursEl) hoursEl.innerText = String(hours).padStart(2, '0');
    if (minutesEl) minutesEl.innerText = String(minutes).padStart(2, '0');
    if (secondsEl) secondsEl.innerText = String(seconds).padStart(2, '0');

    if (distance < 0) {
      clearInterval(timerInterval);
      if (daysEl) daysEl.innerText = '00';
      if (hoursEl) hoursEl.innerText = '00';
      if (minutesEl) minutesEl.innerText = '00';
      if (secondsEl) secondsEl.innerText = '00';
    }
  }, 1000);

  // ==========================================================
  // 4. Sidebar Info Drawer (Info Rápida)
  // ==========================================================
  const infoBtn = document.getElementById('btn-quick-info');
  const infoDrawer = document.getElementById('info-drawer');
  const drawerClose = document.getElementById('drawer-close');
  const drawerOverlay = document.getElementById('drawer-overlay');

  const openDrawer = (e) => {
    if (e) e.preventDefault();
    if (infoDrawer) {
      infoDrawer.classList.add('active');
      infoDrawer.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
    }
  };

  const closeDrawer = () => {
    if (infoDrawer) {
      infoDrawer.classList.remove('active');
      infoDrawer.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    }
  };

  if (infoBtn) infoBtn.addEventListener('click', openDrawer);
  if (drawerClose) drawerClose.addEventListener('click', closeDrawer);
  if (drawerOverlay) drawerOverlay.addEventListener('click', closeDrawer);

  // Keyboard navigation for sidebar (ESC key to close)
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeDrawer();
      closeSpeakerModal();
    }
  });

  // ==========================================================
  // 5. Speaker Filters System
  // ==========================================================
  const filterBtns = document.querySelectorAll('.filter-btn');
  const speakerCards = document.querySelectorAll('.speaker-card');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filterValue = btn.getAttribute('data-filter');

      speakerCards.forEach(card => {
        const cardCat = card.getAttribute('data-category');
        if (filterValue === 'all' || cardCat === filterValue) {
          card.classList.remove('hidden');
          card.style.opacity = '0';
          card.style.transform = 'scale(0.96) translateY(8px)';
          setTimeout(() => {
            card.style.opacity = '1';
            card.style.transform = 'scale(1) translateY(0)';
          }, 50);
        } else {
          card.classList.add('hidden');
        }
      });
    });
  });

  // ==========================================================
  // 6. Dynamic Speaker Detail Modals
  // ==========================================================
  const speakerModal = document.getElementById('speaker-modal');
  const modalClose = document.getElementById('modal-close');
  const modalOverlay = document.getElementById('modal-overlay');
  const modalBody = document.getElementById('modal-body-content');

  const speakersData = {
    peralta: {
      name: "Dr. Alejandro Peralta",
      role: "Especialista en IA & Deep Learning",
      bio: "Líder de investigación en Inteligencia Artificial aplicada y ex-científico de datos en Google. Apasionado por crear modelos éticos, seguros y accesibles para toda la sociedad. Su trabajo actual se enfoca en arquitecturas complejas de redes neuronales profundas y procesamiento de lenguaje natural en tiempo real.",
      image: "images/speaker1.png",
      schedule: "Jueves 15 Oct - 10:00 AM",
      socials: {
        linkedin: "https://linkedin.com",
        twitter: "https://twitter.com",
        github: "https://github.com"
      }
    },
    cardenas: {
      name: "Ing. Sofía Cárdenas",
      role: "Líder de Ciberseguridad",
      bio: "Consultora de seguridad informática y auditora en infraestructuras críticas gubernamentales en América Latina. Fuerte defensora de la privacidad digital individual, arquitecturas robustas Zero-Trust y respuesta ante incidentes en tiempo real. Cuenta con prestigiosas certificaciones internacionales como CISSP y CISM.",
      image: "images/speaker2.png",
      schedule: "Jueves 15 Oct - 02:00 PM",
      socials: {
        linkedin: "https://linkedin.com",
        twitter: "https://twitter.com",
        github: "https://github.com"
      }
    },
    espinoza: {
      name: "Mag. Carlos Espinoza",
      role: "Arquitecto Cloud & DevOps",
      bio: "Especialista en el diseño y despliegue de infraestructura en la nube altamente escalable e integración continua automatizada. Consultor internacional independiente y evangelista activo de Kubernetes, Docker y Terraform. Ha liderado complejas migraciones a la nube para instituciones bancarias y de retail.",
      image: "images/speaker3.png",
      schedule: "Viernes 16 Oct - 04:30 PM",
      socials: {
        linkedin: "https://linkedin.com",
        twitter: "https://twitter.com",
        github: "https://github.com"
      }
    }
  };

  speakerCards.forEach(card => {
    card.addEventListener('click', (e) => {
      // Prevent modal opening when clicking directly on social buttons
      if (e.target.closest('.speaker-socials') || e.target.closest('.speaker-social-btn')) {
        return;
      }

      const id = card.getAttribute('data-id');
      const data = speakersData[id];
      if (!data) return;

      // Render modal inner content
      if (modalBody) {
        modalBody.innerHTML = `
          <div class="modal-speaker-grid">
            <img src="${data.image}" alt="${data.name}" class="modal-speaker-img">
            <div class="modal-speaker-info">
              <h3>${data.name}</h3>
              <div class="modal-speaker-role">${data.role}</div>
              <p class="modal-speaker-bio">${data.bio}</p>
              <div class="modal-speaker-schedule">
                <i class="fa-solid fa-clock"></i>
                <span><strong>Conferencia:</strong> ${data.schedule}</span>
              </div>
              <div class="modal-speaker-socials">
                <a href="${data.socials.linkedin}" target="_blank" rel="noopener noreferrer" class="speaker-social-btn" aria-label="LinkedIn"><i class="fa-brands fa-linkedin-in"></i></a>
                <a href="${data.socials.twitter}" target="_blank" rel="noopener noreferrer" class="speaker-social-btn" aria-label="Twitter"><i class="fa-brands fa-x-twitter"></i></a>
                <a href="${data.socials.github}" target="_blank" rel="noopener noreferrer" class="speaker-social-btn" aria-label="GitHub"><i class="fa-brands fa-github"></i></a>
              </div>
            </div>
          </div>
        `;
      }

      if (speakerModal) {
        speakerModal.classList.add('active');
        speakerModal.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
      }
    });
  });

  const closeSpeakerModal = () => {
    if (speakerModal) {
      speakerModal.classList.remove('active');
      speakerModal.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    }
  };

  if (modalClose) modalClose.addEventListener('click', closeSpeakerModal);
  if (modalOverlay) modalOverlay.addEventListener('click', closeSpeakerModal);

  // ==========================================================
  // 7. Form Validation & Digital Ticket Generation
  // ==========================================================
  const registrationForm = document.getElementById('registration-form');
  const formContainer = document.getElementById('register-form-container');
  const ticketContainer = document.getElementById('ticket-container-box');
  const resetBtn = document.getElementById('btn-reset-form');
  const downloadBtn = document.getElementById('btn-download-ticket');

  if (registrationForm) {
    registrationForm.addEventListener('submit', (e) => {
      e.preventDefault();

      // Form controls
      const fullnameInput = document.getElementById('fullname');
      const emailInput = document.getElementById('email');
      const schoolInput = document.getElementById('school');

      const fullnameVal = fullnameInput.value.trim();
      const emailVal = emailInput.value.trim();
      const schoolVal = schoolInput.value;

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      const lettersRegex = /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/;

      // Form validation rules
      if (!fullnameVal) {
        showValidationError('Por favor, ingrese su nombre completo.', fullnameInput);
        return;
      }
      if (fullnameVal.length < 6) {
        showValidationError('El nombre completo debe tener al menos 6 caracteres.', fullnameInput);
        return;
      }
      if (!lettersRegex.test(fullnameVal)) {
        showValidationError('El nombre solo debe contener letras y espacios.', fullnameInput);
        return;
      }
      if (!emailVal) {
        showValidationError('Por favor, ingrese su correo electrónico.', emailInput);
        return;
      }
      if (!emailRegex.test(emailVal)) {
        showValidationError('El correo electrónico no tiene un formato válido (Ej: usuario@dominio.com).', emailInput);
        return;
      }
      if (!schoolVal) {
        showValidationError('Por favor, seleccione su Escuela Profesional.', schoolInput);
        return;
      }

      // Generate simulated Ticket ID
      const randomId = 'ET26-' + Math.floor(10000 + Math.random() * 90000);

      // Populate Virtual Ticket Elements
      const tFullname = document.getElementById('t-fullname');
      const tSchool = document.getElementById('t-school');
      const tId = document.getElementById('t-id');

      if (tFullname) tFullname.innerText = fullnameVal;
      if (tSchool) tSchool.innerText = schoolVal;
      if (tId) tId.innerText = `#${randomId}`;

      // Draw QR Code on canvas
      drawSimulatedQRCode('qr-canvas', randomId);

      // Transition views: Hide form, show ticket
      if (formContainer && ticketContainer) {
        formContainer.style.display = 'none';
        ticketContainer.style.display = 'block';
      }

      // Display Success Alert
      Swal.fire({
        title: '¡Inscripción Exitosa!',
        html: `
          <div style="margin-top: 1rem; color: #e2e8f0;">
            <p style="margin-bottom: 0.75rem;">¡Hola <strong>${fullnameVal}</strong>!</p>
            <p style="margin-bottom: 0.75rem; font-size: 0.95rem; color: #94a3b8;">
              Tu pase oficial para la <strong>ExpoTech 2026</strong> ha sido generado.
            </p>
            <p style="font-size: 0.9rem; color: #06b6d4;">
              Hemos enviado tu credencial digital y accesos al correo: <strong>${emailVal}</strong>
            </p>
          </div>
        `,
        icon: 'success',
        iconColor: '#8b5cf6',
        background: '#0f1422',
        color: '#f8fafc',
        confirmButtonText: 'Ver Mi Ticket',
        confirmButtonColor: '#8b5cf6'
      });
    });
  }

  // Display custom SweetAlert error popup
  function showValidationError(message, elementToFocus) {
    Swal.fire({
      title: 'Validación de Registro',
      text: message,
      icon: 'error',
      iconColor: '#ec4899',
      background: '#0f1422',
      color: '#f8fafc',
      confirmButtonText: 'Corregir',
      confirmButtonColor: '#ec4899'
    }).then(() => {
      if (elementToFocus) {
        elementToFocus.focus();
      }
    });
  }

  // Draw Simulated QR Code inside HTML5 canvas
  function drawSimulatedQRCode(canvasId, text) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const size = canvas.width;

    // Paint White background
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, size, size);

    // Dark Navy color for QR bits
    ctx.fillStyle = '#0f1422';

    // Helper to draw QR anchor points
    const drawFinderPattern = (x, y) => {
      ctx.fillRect(x, y, 21, 21);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(x + 3, y + 3, 15, 15);
      ctx.fillStyle = '#0f1422';
      ctx.fillRect(x + 6, y + 6, 9, 9);
    };

    // Draw standard QR anchors
    drawFinderPattern(3, 3); // top-left
    drawFinderPattern(size - 24, 3); // top-right
    drawFinderPattern(3, size - 24); // bottom-left

    // Draw random noise matrix simulation (skipping anchor quadrants)
    ctx.fillStyle = '#0f1422';
    const dotSize = 3;
    for (let x = 0; x < size; x += dotSize) {
      for (let y = 0; y < size; y += dotSize) {
        // Skip finder areas to make it look realistic
        if ((x < 28 && y < 28) || (x > size - 28 && y < 28) || (x < 28 && y > size - 28)) {
          continue;
        }
        // Random fill
        if (Math.random() > 0.45) {
          ctx.fillRect(x, y, dotSize, dotSize);
        }
      }
    }
  }

  // Reset ticket and register again
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      if (registrationForm) registrationForm.reset();
      if (formContainer && ticketContainer) {
        ticketContainer.style.display = 'none';
        formContainer.style.display = 'block';
      }
    });
  }

  // Draw Ticket Pass to hidden canvas and trigger image file download
  if (downloadBtn) {
    downloadBtn.addEventListener('click', () => {
      const fullname = document.getElementById('t-fullname').innerText;
      const school = document.getElementById('t-school').innerText;
      const ticketId = document.getElementById('t-id').innerText;

      // Create high-res download canvas
      const dlCanvas = document.createElement('canvas');
      dlCanvas.width = 600;
      dlCanvas.height = 700;
      const ctx = dlCanvas.getContext('2d');

      // Draw background dark gradient
      const grad = ctx.createLinearGradient(0, 0, 0, 700);
      grad.addColorStop(0, '#080b11');
      grad.addColorStop(1, '#0f1422');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 600, 700);

      // Draw neon border (cyan/violet glow)
      ctx.strokeStyle = '#06b6d4';
      ctx.lineWidth = 4;
      ctx.strokeRect(15, 15, 570, 670);

      ctx.strokeStyle = '#8b5cf6';
      ctx.lineWidth = 1;
      ctx.strokeRect(18, 18, 564, 664);

      // Header logo drawing
      ctx.font = 'bold 30px Space Grotesk, sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.fillText('EXPO', 40, 70);

      const textWidth = ctx.measureText('EXPO').width;
      const gradText = ctx.createLinearGradient(40 + textWidth + 5, 0, 40 + textWidth + 5 + 90, 0);
      gradText.addColorStop(0, '#06b6d4');
      gradText.addColorStop(1, '#8b5cf6');
      ctx.fillStyle = gradText;
      ctx.fillText('TECH', 40 + textWidth + 5, 70);

      ctx.fillStyle = '#ffffff';
      const textWidth2 = ctx.measureText('TECH').width;
      ctx.fillText(' 2026', 40 + textWidth + 5 + textWidth2, 70);

      // Pass Official Badge Graphic
      ctx.fillStyle = 'rgba(139, 92, 246, 0.15)';
      ctx.fillRect(440, 40, 120, 38);
      ctx.strokeStyle = 'rgba(139, 92, 246, 0.4)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(440, 40, 120, 38);

      ctx.font = 'bold 11px sans-serif';
      ctx.fillStyle = '#a78bfa';
      ctx.textAlign = 'center';
      ctx.fillText('PASE OFICIAL', 500, 63);
      ctx.textAlign = 'left';

      // Upper divider dashed line
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(40, 110);
      ctx.lineTo(560, 110);
      ctx.stroke();

      // Standard label/val drawing function
      const drawField = (label, value, x, y) => {
        ctx.font = '12px sans-serif';
        ctx.fillStyle = '#64748b';
        ctx.fillText(label.toUpperCase(), x, y);

        ctx.font = 'bold 18px sans-serif';
        ctx.fillStyle = '#f8fafc';
        ctx.fillText(value, x, y + 25);
      };

      // Draw user information
      drawField('Participante', fullname, 40, 160);
      drawField('Escuela Profesional', school, 40, 250);
      drawField('Fecha del Evento', 'Octubre 15-16, 2026', 40, 340);
      drawField('Acceso', 'Presencial & Virtual', 320, 340);

      // Lower divider (ticket tear dashed line)
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
      ctx.beginPath();
      ctx.moveTo(40, 440);
      ctx.lineTo(560, 440);
      ctx.stroke();

      // Left ticket notch circle
      ctx.fillStyle = '#080b11'; // Cover with body bg
      ctx.beginPath();
      ctx.arc(15, 440, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#06b6d4';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(15, 440, 15, -Math.PI / 2, Math.PI / 2);
      ctx.stroke();

      // Right ticket notch circle
      ctx.fillStyle = '#080b11';
      ctx.beginPath();
      ctx.arc(585, 440, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#06b6d4';
      ctx.beginPath();
      ctx.arc(585, 440, 15, Math.PI / 2, -Math.PI / 2);
      ctx.stroke();

      // Ticket ID
      drawField('ID de Registro', ticketId, 40, 500);

      // Draw generated QR Code onto ticket image
      const qrCanvas = document.getElementById('qr-canvas');
      if (qrCanvas) {
        ctx.drawImage(qrCanvas, 460, 480, 100, 100);
      }

      // Footer disclaimer
      ctx.font = 'italic 13px sans-serif';
      ctx.fillStyle = '#64748b';
      ctx.textAlign = 'center';
      ctx.fillText('Muestra este ticket digital al ingresar al auditorio.', 300, 635);

      // Download file action
      const link = document.createElement('a');
      const filename = fullname.toLowerCase().replace(/[^a-z0-9]+/g, '_');
      link.download = `ticket_expotech_${filename}.png`;
      link.href = dlCanvas.toDataURL('image/png');
      link.click();
    });
  }

});
