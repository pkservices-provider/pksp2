// ═══════════════════════════════════════════════════════════
// 1. DYNAMIC HEADER LOAD & SMART SCROLL STYLE
// ═══════════════════════════════════════════════════════════

// Function to fetch and load header
// Function to fetch and load header
function loadHeader() {
  fetch('header.html')
    .then(response => response.text())
    .then(data => {
      document.getElementById('header-placeholder').innerHTML = data;

      // Smart Active Link Logic
      let currentPage = window.location.pathname.split('/').pop();
      if(currentPage === '' || currentPage === '/') currentPage = 'index.html'; 

      document.querySelectorAll('.header-nav ul li a').forEach(link => {
        link.classList.remove('active'); 
        if (link.getAttribute('href') === currentPage) {
          link.classList.add('active'); 
        }
      });

      // Header Scroll Effect
      var header = document.querySelector('.site-header');
      window.addEventListener('scroll', function () {
        if (window.scrollY > 60) header.classList.add('scrolled');
        else header.classList.remove('scrolled');
      });

      // ═══════════════════════════════════════════════════════════
      // MOBILE HAMBURGER MENU LOGIC
      // ═══════════════════════════════════════════════════════════
      const mobileToggle = document.querySelector('.mobile-menu-toggle');
      const headerNav = document.querySelector('.header-nav');
      const navDropdown = document.querySelector('.nav-dropdown');
      const dropdownTrigger = document.querySelector('.dropdown-trigger');

      if (mobileToggle) {
        mobileToggle.addEventListener('click', function() {
          this.classList.toggle('open'); // Hamburger ko X banata hai
          headerNav.classList.toggle('nav-open'); // Menu slide karta hai
          
          // Background scroll lock/unlock
          if (headerNav.classList.contains('nav-open')) {
            document.body.style.overflow = 'hidden'; 
          } else {
            document.body.style.overflow = '';
            navDropdown.classList.remove('mobile-open'); // Menu band ho toh dropdown bhi reset
          }
        });
      }

      // Services pe click karne pe Dropdown kholna (Sirf mobile pe)
      if (dropdownTrigger) {
        dropdownTrigger.addEventListener('click', function(e) {
          if (window.innerWidth <= 900) {
            e.preventDefault(); // Agle page pe jaane se rokta hai mobile me
            navDropdown.classList.toggle('mobile-open');
          }
        });
      }

      // Kisi normal link pe click karne pe menu automatically band ho jaye
      document.querySelectorAll('.header-nav ul li a:not(.dropdown-trigger)').forEach(link => {
        link.addEventListener('click', () => {
          if (window.innerWidth <= 900 && headerNav.classList.contains('nav-open')) {
            mobileToggle.classList.remove('open');
            headerNav.classList.remove('nav-open');
            document.body.style.overflow = '';
            navDropdown.classList.remove('mobile-open');
          }
        });
      });

    })
    .catch(error => console.error("Header load karne mein dikkat:", error));
}

// Function to fetch and load footer
function loadFooter() {
  fetch('footer.html')
    .then(response => response.text())
    .then(data => {
      document.getElementById('footer-placeholder').innerHTML = data;
    })
    .catch(error => console.error("Footer load karne mein dikkat:", error));
}

// Start Loading Footer!
loadFooter();

// Start Loading Header!
loadHeader();

// ── Floating Contact Button: Always inject directly into <body> ──
// This ensures it's NEVER trapped inside footer or any other container
// Remove any hardcoded buttons from HTML first
document.querySelectorAll('.floating-contact-btn').forEach(function(el) { el.remove(); });

// Create fresh button and append to body
var floatBtn = document.createElement('a');
floatBtn.href = 'index.html#contact';
floatBtn.className = 'floating-contact-btn';
floatBtn.innerHTML = '<span class="pulse-dot"></span> Contact Us';
document.body.appendChild(floatBtn);

// Smart color: white text on dark sections, dark text on light sections
function updateFloatBtnColor() {
  var darkSections = document.querySelectorAll('.hero-slider, .about-section, .about-hero, .about-details-section, .team-section, .why-section, .smart-contact-section, .site-footer, .sp-hero');
  var btnRect = floatBtn.getBoundingClientRect();
  var btnCenterY = btnRect.top + (btnRect.height / 2);
  var isOverDark = false;
  darkSections.forEach(function(sec) {
    var secRect = sec.getBoundingClientRect();
    if (btnCenterY >= secRect.top && btnCenterY <= secRect.bottom) {
      isOverDark = true;
    }
  });
  if (isOverDark) floatBtn.classList.remove('dark-text-mode');
  else floatBtn.classList.add('dark-text-mode');
}

window.addEventListener('scroll', updateFloatBtnColor);
// Run on load after footer/header have time to load
setTimeout(updateFloatBtnColor, 400);

// ═══════════════════════════════════════════════════════════
// 2. Hero Slider (SAFE: Skips if slider is not on page)
// ═══════════════════════════════════════════════════════════
(function () {
  var slides = document.querySelectorAll('.slide');
  // MAGIC FIX: Agar slider nahi hai (jaise About page pe), toh skip karo!
  if (slides.length === 0) return; 

  var HOLD_MS = 5500;
  var TRANSITION_MS = 1500;
  var TOTAL_MS = HOLD_MS + TRANSITION_MS;

  var indicators = document.querySelectorAll('.indicator');
  var progressBar = document.getElementById('progressBar');
  var prevBtn = document.getElementById('prevBtn');
  var nextBtn = document.getElementById('nextBtn');
  var current = 0;
  var total = slides.length;
  var timer = null;
  var progTimer = null;

  function goTo(index) {
    index = ((index % total) + total) % total;
    if (index === current) return;
    var prev = current;
    current = index;

    slides[prev].classList.add('exiting');
    setTimeout(function () {
      slides[prev].classList.remove('active', 'exiting');
      slides[current].classList.add('active');
      indicators.forEach(function (ind) { ind.classList.remove('active'); });
      indicators[current].classList.add('active');
    }, 800);

    restartProgress();
    clearTimeout(timer);
    timer = setTimeout(function () { goTo(current + 1); }, TOTAL_MS);
  }

  function restartProgress() {
    clearTimeout(progTimer);
    if(progressBar) {
      progressBar.classList.remove('running');
      progressBar.style.animation = 'none';
      void progressBar.offsetWidth;
      progressBar.style.setProperty('--slide-dur', TOTAL_MS + 'ms');
      progressBar.style.animation = '';
      progressBar.classList.add('running');
    }
  }

  if(prevBtn) prevBtn.addEventListener('click', function () { goTo(current - 1); });
  if(nextBtn) nextBtn.addEventListener('click', function () { goTo(current + 1); });

  indicators.forEach(function (ind) {
    ind.addEventListener('click', function () { goTo(parseInt(this.dataset.slide)); });
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') goTo(current - 1);
    if (e.key === 'ArrowRight') goTo(current + 1);
  });

  function init() {
    setTimeout(function() {
      slides[0].classList.add('active');
      if(indicators.length > 0) indicators[0].classList.add('active');
    }, 50);
    restartProgress();
    timer = setTimeout(function () { goTo(1); }, TOTAL_MS);
  }
  init();
})();

// ═══════════════════════════════════════════════════════════
// 3. Scroll Reveal & Number Counter
// ═══════════════════════════════════════════════════════════
document.querySelectorAll('.process-step').forEach(function(step, i) {
  step.style.transitionDelay = (i * 0.15) + 's';
});

function animateCounter(el) {
  if (el.classList.contains('counted')) return;
  el.classList.add('counted');
  var target = parseInt(el.getAttribute('data-target'));
  var duration = 2000;
  var stepTime = Math.abs(Math.floor(duration / target));
  var current = 0;
  var timer = setInterval(function() {
    current += 1;
    el.textContent = current;
    if (current >= target) {
      el.textContent = target;
      clearInterval(timer);
    }
  }, stepTime);
}

var observer = new IntersectionObserver(function(entries) {
  entries.forEach(function(entry) {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      var counters = entry.target.querySelectorAll('.counter');
      counters.forEach(function(counterEl) {
        animateCounter(counterEl);
      });
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.15 });

var elementsToReveal = document.querySelectorAll('.section-tag, .section-title, .section-desc, .process-step, .reveal');
elementsToReveal.forEach(function(el) {
  observer.observe(el);
});

// ═══════════════════════════════════════════════════════════
// 4. SUPER PREMIUM: Auto-Play 3D Carousel
// ═══════════════════════════════════════════════════════════
var sContainer = document.querySelector('.service-cards-container');
var sCards = document.querySelectorAll('.s-card');
var activeIndex = 0;
var totalCards = sCards.length;
var isScrolling = false;
var autoPlayTimer;

if (sContainer && sCards.length > 0) {
  // Classes update karne ka function (5-Stage Loop ke saath)
  function updateCarousel() {
    sCards.forEach(function(card, index) {
      card.className = 's-card'; // Sabko reset karo
      
      // 5 cards ki position calculate karna (Infinite loop ke hisaab se)
      var prevIndex = (activeIndex - 1 + totalCards) % totalCards;
      var nextIndex = (activeIndex + 1) % totalCards;
      var prev2Index = (activeIndex - 2 + totalCards) % totalCards;
      var next2Index = (activeIndex + 2) % totalCards;

      if (index === activeIndex) {
        card.classList.add('active'); // Center
      } else if (index === prevIndex) {
        card.classList.add('prev');   // Level 1 Left
      } else if (index === nextIndex) {
        card.classList.add('next');   // Level 1 Right
      } else if (index === prev2Index) {
        card.classList.add('prev-2'); // Level 2 Far Left
      } else if (index === next2Index) {
        card.classList.add('next-2'); // Level 2 Far Right
      }
    });
  }

  function nextCard() { activeIndex = (activeIndex + 1) % totalCards; animateScroll(); }
  function prevCard() { activeIndex = (activeIndex - 1 + totalCards) % totalCards; animateScroll(); }

  function startAutoPlay() {
    stopAutoPlay();
    autoPlayTimer = setInterval(nextCard, 3000);
  }
  function stopAutoPlay() { clearInterval(autoPlayTimer); }

  function animateScroll() {
    isScrolling = true;
    updateCarousel();
    setTimeout(function() { isScrolling = false; }, 600);
  }

  sContainer.addEventListener('wheel', function(e) {
    e.preventDefault();
    if (isScrolling) return;
    stopAutoPlay();
    if (e.deltaY > 0) nextCard();
    else if (e.deltaY < 0) prevCard();
  }, { passive: false });

  var touchStartX = 0;
  var touchFired = false;
  sContainer.addEventListener('touchstart', function(e) {
    touchStartX = e.touches[0].clientX;
    touchFired = false;
    stopAutoPlay();
  }, { passive: true });

  sContainer.addEventListener('touchmove', function(e) {
    if (isScrolling || touchFired) return;
    var diff = touchStartX - e.touches[0].clientX;
    if (diff > 40) { touchFired = true; nextCard(); }
    else if (diff < -40) { touchFired = true; prevCard(); }
  }, { passive: true });

  sContainer.addEventListener('mouseenter', stopAutoPlay);
  sContainer.addEventListener('mouseleave', startAutoPlay);
  sContainer.addEventListener('touchend', startAutoPlay);

  // START ENGINE
  updateCarousel();
  startAutoPlay();
}



// ═══════════════════════════════════════════════════════════
// 5. SMART DYNAMIC ENQUIRY FORM LOGIC
// ═══════════════════════════════════════════════════════════

// 1. Phone Number Validation (Strict 10 Digits)
const phoneInput = document.getElementById('clientPhone');
const phoneError = document.getElementById('phoneError');

if (phoneInput) {
  phoneInput.addEventListener('input', function(e) {
    // Sirf numbers allow karo, alphabets hata do
    this.value = this.value.replace(/[^0-9]/g, '');
    
    // Agar 10 se kam hai toh error dikhao
    if (this.value.length > 0 && this.value.length < 10) {
      phoneError.style.display = 'block';
    } else {
      phoneError.style.display = 'none';
    }
  });
}

// Humari 5 Services ki List
const availableServices = [
  'Security Services',
  'Office Boy Services',
  'Pantry Boy Services',
  'Housekeeping Services',
  'Security Consultancy'
];

// 2. Generate Dynamic Service Blocks
function generateServiceBlocks() {
  const num = parseInt(document.getElementById('numServices').value) || 0;
  const container = document.getElementById('dynamicServicesContainer');
  
  container.innerHTML = ''; // Pehle ka clear karo (agar user number change kare)

  for (let i = 1; i <= num; i++) {
    const block = document.createElement('div');
    block.className = 'dynamic-service-block';
    
    // Service Selection Dropdown
    let serviceHTML = `
      <h4>Service ${i} Details</h4>
      <div class="sc-input-group" style="margin-bottom: 15px;">
        <label>Select Service <span class="req">*</span></label>
        <select class="service-type-dropdown" onchange="updateServiceOptions()" required>
          <option value="">-- Choose a Service --</option>
          ${availableServices.map(srv => `<option value="${srv}">${srv}</option>`).join('')}
        </select>
      </div>
    `;

    // Personnel Selection Dropdown
    serviceHTML += `
      <div class="sc-input-group">
        <label>How many personnel required? <span class="req">*</span></label>
        <select class="personnel-dropdown" onchange="handlePersonnelChange(this)" required>
          <option value="">-- Select Number --</option>
          <option value="1">1 Person</option>
          <option value="2">2 People</option>
          <option value="3">3 People</option>
          <option value="4">4 People</option>
          <option value="5">5 People</option>
          <option value="5+">5+ (Specify exact number)</option>
        </select>
        
        <input type="number" class="custom-personnel-input" placeholder="Enter exact number (e.g. 12)" style="display: none; margin-top: 8px;" min="6">
      </div>
    `;

    block.innerHTML = serviceHTML;
    container.appendChild(block);
  }
  
  updateServiceOptions(); // Duplicates check karo
}

// 3. Prevent Duplicate Service Selection
function updateServiceOptions() {
  const allSelects = document.querySelectorAll('.service-type-dropdown');
  
  // Jo services already select ho chuki hain, unki list banao
  const selectedValues = Array.from(allSelects).map(select => select.value).filter(val => val !== "");

  allSelects.forEach(select => {
    const options = select.querySelectorAll('option');
    options.forEach(option => {
      if (option.value === "") return; // Default option ko ignore karo
      
      // Agar ye option kisi aur ne select kiya hai, toh isko disable (hide) kar do
      if (selectedValues.includes(option.value) && option.value !== select.value) {
        option.disabled = true;
        option.style.display = 'none'; // CSS se bhi chhupa do
      } else {
        option.disabled = false;
        option.style.display = 'block';
      }
    });
  });
}

// 4. Handle "5+" Custom Input Logic
function handlePersonnelChange(selectElement) {
  // Same block ke andar ka input dhoondo
  const customInput = selectElement.parentElement.querySelector('.custom-personnel-input');
  
  if (selectElement.value === '5+') {
    customInput.style.display = 'block'; // Dabba kholo
    customInput.required = true;         // Zaruri banao
  } else {
    customInput.style.display = 'none';  // Dabba band karo
    customInput.required = false;
    customInput.value = '';              // Value clear kar do
  }
}

// 5. Smart Submit Animation & Logic
// 5. Smart Submit & Google Sheets Connection
function handleSmartSubmit(event) {
  event.preventDefault(); 
  
  if (phoneInput.value.length !== 10) {
    phoneError.style.display = 'block';
    phoneInput.focus();
    return;
  }

  const btn = document.getElementById('submitBtn');
  btn.innerHTML = 'Sending Details... ⏳';
  btn.style.opacity = '0.8';
  btn.disabled = true;

  // 1. Basic details uthao
  const name = document.getElementById('clientName').value;
  const email = document.getElementById('clientEmail').value;
  const phone = document.getElementById('clientPhone').value;
  const message = document.getElementById('clientMessage').value;

  // 2. Dynamic Services ka data ek saath jodo
  let servicesArray = [];
  const blocks = document.querySelectorAll('.dynamic-service-block');
  
  blocks.forEach((block, index) => {
    const serviceType = block.querySelector('.service-type-dropdown').value;
    const personnelDropdown = block.querySelector('.personnel-dropdown').value;
    let personnelCount = personnelDropdown;

    // Agar 5+ select kiya hai, toh custom input uthao
    if (personnelDropdown === '5+') {
      const customVal = block.querySelector('.custom-personnel-input').value;
      personnelCount = customVal ? customVal + " People" : "5+ People";
    } else if (personnelDropdown !== "") {
      personnelCount = personnelDropdown + " Person(s)";
    }

    if (serviceType) {
      servicesArray.push(`${index + 1}. ${serviceType} [${personnelCount}]`);
    }
  });
  
  // Array ko string mein badal do taaki Google sheet mein ek dabbe mein aa jaye
  const servicesString = servicesArray.join('  ||  ');

  // 3. Payload taiyaar karo
  const payload = {
    name: name,
    email: email,
    phone: phone,
    services: servicesString,
    message: message
  };

  // 🔴 YAHAN APNI GOOGLE SCRIPT WALI URL PASTE KARNI HAI 🔴
  const scriptURL = 'https://script.google.com/macros/s/AKfycbwJ1xpKdoqyDTyBMoa5-mDRUnCblx7Zc6GNgeAxlp8afdXK2MsQ-QgXd3WBPxrhwg2x/exec';

  // 4. Data Google Sheet ko bhejo
  fetch(scriptURL, {
    method: 'POST',
    headers: {
      'Content-Type': 'text/plain;charset=utf-8',
    },
    body: JSON.stringify(payload)
  })
  .then(response => response.json())
  .then(data => {
    // Success hone par button hara ho jayega
    btn.innerHTML = '✓ Message Sent! We\'ll contact you soon';
    btn.style.background = '#25D366'; 
    btn.style.color = '#fff';
    btn.style.opacity = '1';
    
    // Form ko reset kar do aur dynamic blocks hata do
    document.getElementById('smartEnquiryForm').reset();
    document.getElementById('dynamicServicesContainer').innerHTML = '';
    
    // 3 second baad button wapas normal kar do
    setTimeout(() => {
      btn.innerHTML = 'Send Enquiry →';
      btn.style.background = 'var(--accent)';
      btn.disabled = false;
    }, 3000);
  })
  .catch(error => {
    console.error('Error!', error.message);
    btn.innerHTML = '❌ Error. Please try again.';
    btn.style.background = '#ff4d4d';
    btn.style.opacity = '1';
    btn.disabled = false;
  });
}


// ═══════════════════════════════════════════════════════════
// 6. FAQ ACCORDION LOGIC (For Service Pages)
// ═══════════════════════════════════════════════════════════
const faqBtns = document.querySelectorAll('.faq-btn');

faqBtns.forEach(btn => {
  btn.addEventListener('click', function() {
    // Check if clicked button is already active
    const isActive = this.classList.contains('active');

    // Close all FAQs first
    document.querySelectorAll('.faq-btn').forEach(b => {
      b.classList.remove('active');
      b.nextElementSibling.style.maxHeight = null;
      b.nextElementSibling.style.paddingTop = '0';
    });

    // If it wasn't active, open it
    if (!isActive) {
      this.classList.add('active');
      const content = this.nextElementSibling;
      content.style.maxHeight = content.scrollHeight + 20 + "px"; // +20 for bottom padding
      content.style.paddingTop = '10px';
    }
  });
});


// ═══════════════════════════════════════════════════════════
// SMART AUTO-SYNC: FETCH LATEST BLOGS TO HOMEPAGE (BULLETPROOF)
// ═══════════════════════════════════════════════════════════
function syncLatestBlogs() {
  const latestGrid = document.getElementById('latest-articles-grid');
  
  // Agar homepage pe grid nahi hai, toh wahi ruk jao
  if (!latestGrid) return; 

  // Loading text dikhayega jab tak cards fetch ho rahe hain
  latestGrid.innerHTML = '<p style="text-align:center; width:100%; grid-column: 1 / -1; font-weight:bold; color:var(--accent);">Fetching Latest Articles...</p>';

  fetch('blog.html')
    .then(response => {
      if (!response.ok) throw new Error('Blog page not found!');
      return response.text();
    })
    .then(html => {
      const parser = new DOMParser();
      const doc = parser.parseFromString(html, 'text/html');
      
      // Blog page se saare cards utha lo
      const allBlogs = doc.querySelectorAll('#all-blogs-grid .insight-card');
      
      latestGrid.innerHTML = ''; // Loading text hata do
      
      // Agar blog.html mein cards nahi mile toh ye error aayega
      if(allBlogs.length === 0) {
         latestGrid.innerHTML = '<p style="text-align:center; width:100%; grid-column: 1 / -1; color:red;">No articles found! Please check blog.html IDs.</p>';
         return;
      }

      // Sirf Top 3 (Latest) articles ko homepage par daalo
      for(let i = 0; i < 3 && i < allBlogs.length; i++) {
        let clonedCard = allBlogs[i].cloneNode(true);
        
        // Ziddi CSS properties lagao taaki har haal mein dikhe
        clonedCard.style.opacity = '1';
        clonedCard.style.transform = 'translateY(0)';
        clonedCard.style.visibility = 'visible';
        clonedCard.style.display = 'flex'; 
        clonedCard.style.transition = 'transform 0.3s ease, box-shadow 0.3s ease';
        
        latestGrid.appendChild(clonedCard);

      setTimeout(() => {
          clonedCard.classList.add('reveal', 'visible');
      }, 100);
      }
    })
    .catch(error => {
      console.error("Blogs sync hone mein problem aayi:", error);
      latestGrid.innerHTML = '<p style="text-align:center; width:100%; grid-column: 1 / -1; color:red;">Failed to load. Please make sure you are using Live Server.</p>';
    });
}

// MAGIC FIX: Bina kisi page load event ka wait kiye direct function chalao!
syncLatestBlogs();