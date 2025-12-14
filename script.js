// Lightbox Functionality
let currentImageIndex = 0;
let imageList = [];
let currentGridImages = [];

function initLightbox() {
    const images = document.querySelectorAll('.image-grid img');
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxCaption = document.getElementById('lightbox-caption');
    const closeBtn = document.querySelector('.lightbox-close');
    const prevBtn = document.querySelector('.lightbox-prev');
    const nextBtn = document.querySelector('.lightbox-next');

    // Create image list from all grid images on the page
    imageList = Array.from(images).map((img, index) => ({
        src: img.src,
        alt: img.alt || `Image ${index + 1}`,
        element: img
    }));

    // Add click event to each image
    images.forEach((img, index) => {
        img.addEventListener('click', (e) => {
            // Get current grid images
            const grid = img.closest('.image-grid');
            if (grid) {
                currentGridImages = Array.from(grid.querySelectorAll('img')).map((gridImg, i) => ({
                    src: gridImg.src,
                    alt: gridImg.alt || `Image ${i + 1}`,
                    element: gridImg
                }));
                const gridIndex = currentGridImages.findIndex(gridImg => gridImg.src === img.src);
                openLightbox(gridIndex, true);
            } else {
                openLightbox(index, false);
            }
            e.stopPropagation();
        });
    });

    // Open lightbox with specific image
    function openLightbox(index, isGridSpecific = false) {
        currentImageIndex = index;
        const imagesToUse = isGridSpecific ? currentGridImages : imageList;
        
        if (imagesToUse.length === 0) return;
        
        // Show loading state
        lightboxImg.style.opacity = '0';
        
        // Load image
        const img = new Image();
        img.onload = () => {
            lightboxImg.src = imagesToUse[currentImageIndex].src;
            lightboxCaption.textContent = imagesToUse[currentImageIndex].alt;
            lightbox.style.display = 'block';
            document.body.style.overflow = 'hidden';
            
            // Fade in image
            setTimeout(() => {
                lightboxImg.style.opacity = '1';
            }, 100);
        };
        img.onerror = () => {
            lightboxImg.src = imagesToUse[currentImageIndex].src;
            lightboxCaption.textContent = imagesToUse[currentImageIndex].alt;
            lightbox.style.display = 'block';
            document.body.style.overflow = 'hidden';
            lightboxImg.style.opacity = '1';
        };
        img.src = imagesToUse[currentImageIndex].src;
    }

    // Close lightbox
    function closeLightbox() {
        lightbox.style.opacity = '0';
        setTimeout(() => {
            lightbox.style.display = 'none';
            lightbox.style.opacity = '1';
            document.body.style.overflow = 'auto';
        }, 300);
    }

    // Navigate to next image
    function nextImage() {
        const imagesToUse = currentGridImages.length > 0 ? currentGridImages : imageList;
        currentImageIndex = (currentImageIndex + 1) % imagesToUse.length;
        lightboxImg.style.opacity = '0';
        
        setTimeout(() => {
            lightboxImg.src = imagesToUse[currentImageIndex].src;
            lightboxCaption.textContent = imagesToUse[currentImageIndex].alt;
            lightboxImg.style.opacity = '1';
        }, 200);
    }

    // Navigate to previous image
    function prevImage() {
        const imagesToUse = currentGridImages.length > 0 ? currentGridImages : imageList;
        currentImageIndex = (currentImageIndex - 1 + imagesToUse.length) % imagesToUse.length;
        lightboxImg.style.opacity = '0';
        
        setTimeout(() => {
            lightboxImg.src = imagesToUse[currentImageIndex].src;
            lightboxCaption.textContent = imagesToUse[currentImageIndex].alt;
            lightboxImg.style.opacity = '1';
        }, 200);
    }

    // Event listeners
    closeBtn.addEventListener('click', closeLightbox);
    prevBtn.addEventListener('click', prevImage);
    nextBtn.addEventListener('click', nextImage);

    // Keyboard navigation
    document.addEventListener('keydown', (e) => {
        if (lightbox.style.display === 'block') {
            if (e.key === 'Escape') closeLightbox();
            if (e.key === 'ArrowRight') nextImage();
            if (e.key === 'ArrowLeft') prevImage();
        }
    });

    // Close on clicking outside image
    lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox || e.target === lightboxImg) {
            closeLightbox();
        }
    });

    // Swipe support for mobile
    let touchStartX = 0;
    let touchEndX = 0;
    
    lightbox.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].screenX;
    });
    
    lightbox.addEventListener('touchend', (e) => {
        touchEndX = e.changedTouches[0].screenX;
        handleSwipe();
    });
    
    function handleSwipe() {
        const swipeThreshold = 50;
        const diff = touchStartX - touchEndX;
        
        if (Math.abs(diff) > swipeThreshold) {
            if (diff > 0) {
                nextImage(); // Swipe left
            } else {
                prevImage(); // Swipe right
            }
        }
    }
}

// Original function (kept for compatibility)
function changeContent(title, description, image) {
    const mainTitle = document.getElementById("main-title");
    const mainDesc = document.getElementById("main-desc");
    const mainImg = document.getElementById("main-img");
    
    if (mainTitle) mainTitle.innerText = title;
    if (mainDesc) mainDesc.innerText = description;
    if (mainImg) mainImg.src = image;
}

// Smooth scrolling for anchor links
function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                window.scrollTo({
                    top: targetElement.offsetTop - 100,
                    behavior: 'smooth'
                });
            }
        });
    });
}

// Active navigation highlighting
function updateActiveNav() {
    const currentPage = window.location.pathname.split('/').pop();
    const navLinks = document.querySelectorAll('nav a');
    
    navLinks.forEach(link => {
        link.classList.remove('active');
        const linkPage = link.getAttribute('href');
        if (linkPage === currentPage || 
            (currentPage === '' && linkPage === 'index.html') ||
            (currentPage === '' && linkPage === 'intro.html')) {
            link.classList.add('active');
        }
    });
}

// Lazy loading images
function initLazyLoading() {
    const images = document.querySelectorAll('.image-grid img');
    const options = {
        root: null,
        rootMargin: '50px',
        threshold: 0.1
    };

    const observer = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.src = img.dataset.src;
                observer.unobserve(img);
            }
        });
    }, options);

    images.forEach(img => {
        if (img.dataset.src) {
            observer.observe(img);
        }
    });
}

// Initialize all functions when page loads
document.addEventListener('DOMContentLoaded', () => {
    // Initialize lightbox if there are images
    if (document.querySelector('.image-grid')) {
        initLightbox();
    }
    
    // Initialize other features
    initSmoothScroll();
    updateActiveNav();
    initLazyLoading();
    
    // Add loading animation to images
    const images = document.querySelectorAll('img');
    images.forEach(img => {
        img.addEventListener('load', function() {
            this.style.opacity = '1';
            this.style.transition = 'opacity 0.5s ease';
        });
        img.style.opacity = '1';
    });
    
    // Add scroll animation for destination cards
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.1
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);
    
    document.querySelectorAll('.destination-card').forEach(card => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(20px)';
        card.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(card);
    });
});

// Window resize handling
window.addEventListener('resize', () => {
    // Update any responsive elements if needed
    updateActiveNav();
});