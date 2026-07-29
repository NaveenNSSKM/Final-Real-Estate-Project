function syncLocationTriggerState() {
    const modal = document.getElementById('locationModal');
    const trigger = document.querySelector('.location-trigger');
    if (modal && trigger) {
        trigger.classList.toggle('active', modal.classList.contains('active'));
    }
    const mobileMenu = document.getElementById('mobileTabsMenu');
    const mobileTrigger = document.querySelector('.mobile-dropdown-trigger');
    if (mobileMenu && mobileTrigger) {
        mobileTrigger.classList.toggle('active', mobileMenu.classList.contains('active'));
    }
}

function toggleLocationModal() {
    const modal = document.getElementById('locationModal');
    if (modal) {
        modal.classList.toggle('active');
        syncLocationTriggerState();
    }
}

function toggleMobileTabs() {
    const mobileMenu = document.getElementById('mobileTabsMenu');
    if (mobileMenu) {
        mobileMenu.classList.toggle('active');
        syncLocationTriggerState();
    }
}

// Close modal when clicking outside
document.addEventListener('click', function(event) {
    const selector = document.querySelector('.location-selector');
    if (selector && !selector.contains(event.target)) {
        const modal = document.getElementById('locationModal');
        if (modal) modal.classList.remove('active');
    }
    
    const mobileTabsDropdown = document.querySelector('.mobile-tabs-dropdown');
    if (mobileTabsDropdown && !mobileTabsDropdown.contains(event.target)) {
        const mobileMenu = document.getElementById('mobileTabsMenu');
        if (mobileMenu) mobileMenu.classList.remove('active');
    }
    syncLocationTriggerState();
});

        // Handle city selection
        const cityButtons = document.querySelectorAll('.city-btn');
        const selectedLocationSpan = document.getElementById('selectedLocation');

        cityButtons.forEach(btn => {
            btn.addEventListener('click', function() {
                // Remove active class from all buttons
                cityButtons.forEach(b => b.classList.remove('active'));
                
                // Add active class to clicked button
                this.classList.add('active');
                
                // Get city name (ignoring the icon div inside)
                const cityName = this.innerText.trim();
                
                // Update trigger text
                if (selectedLocationSpan) selectedLocationSpan.textContent = cityName;
                
                // Close modal after selection
                const locModal = document.getElementById('locationModal');
                if (locModal) locModal.classList.remove('active');

                // Reload Top Picks, New Launches, Recommended & High Demand properties for selected city
                loadDynamicTopPicks(cityName);
                loadDynamicNewLaunches(cityName);
                loadDynamicRecommended(cityName);
                loadDynamicHighDemand(cityName);
            });
        });

        async function loadDynamicTopPicks(city = 'Bengaluru') {
            if (!window.HousingSupabase) return;
            const picks = await window.HousingSupabase.getTopPicks(city);
            if (!picks || picks.length === 0) return;

            picks.forEach((tp, idx) => {
                const pickIndex = idx + 1;
                const card = document.getElementById(`details-card-${pickIndex}`);
                const img = document.getElementById(`top-pick-${pickIndex}`);

                if (card) {
                    const titleEl = card.querySelector('.details-title');
                    const locEl = card.querySelector('.details-location');
                    const priceEl = card.querySelector('.details-price');
                    const typeEl = card.querySelector('.details-type');
                    const brandEl = card.querySelector('.brand-info h4');

                    if (titleEl) titleEl.textContent = tp.title;
                    if (locEl) locEl.textContent = tp.location;
                    if (priceEl) priceEl.textContent = tp.price;
                    if (typeEl) typeEl.textContent = tp.property_type;
                    if (brandEl) brandEl.textContent = tp.brand_name;
                }

                if (img) {
                    img.src = tp.image_url;
                }
            });
        }

        async function loadDynamicNewLaunches(city = 'Bengaluru') {
            const nlCitySpan = document.getElementById('nlCityName');
            if (nlCitySpan) nlCitySpan.textContent = city;

            const nlTrack = document.getElementById('nlCarouselTrack');
            if (!nlTrack || !window.HousingSupabase) return;

            const allProps = await window.HousingSupabase.getProperties();
            let nlProps = allProps.filter(p => (p.city === city || p.location?.includes(city)) && (p.category === 'New Launch' || p.is_new_launch));
            if (!nlProps || nlProps.length === 0) {
                nlProps = allProps.filter(p => p.category === 'New Launch' || p.is_new_launch);
            }
            if (!nlProps || nlProps.length === 0) return;

            let html = '';
            nlProps.forEach(p => {
                const photo = Array.isArray(p.photos) && p.photos.length > 0 ? p.photos[0] : 'images/banner-3.webp';
                html += `
                <div class="nl-card" onclick="window.location.href='property-details.html?id=${p.id}'" style="cursor: pointer;">
                    <div class="nl-card-img" style="background-image: url('${photo}');"></div>
                    <div class="nl-card-content">
                        <h3>${p.title}</h3>
                        <p class="nl-location">${p.locality || p.location}, ${p.city}</p>
                        <div class="nl-card-footer">
                            <div class="nl-price">${p.rent}</div>
                            <button class="nl-know-more" onclick="event.stopPropagation(); window.location.href='property-details.html?id=${p.id}'">Know More</button>
                        </div>
                    </div>
                </div>`;
            });
            nlTrack.innerHTML = html;
        }

        function exploreNewLaunches() {
            const cityElement = document.getElementById('nlCityName');
            let city = 'Bengaluru';
            if (cityElement) {
                city = cityElement.textContent.trim();
            }
            window.location.href = `properties.html?category=New+Launch&city=${encodeURIComponent(city)}`;
        }

        async function loadDynamicRecommended(city = 'Bengaluru') {
            const recCitySpan = document.getElementById('recCityName');
            const recSubSpan = document.getElementById('recCitySubtitle');
            if (recCitySpan) recCitySpan.textContent = city;
            if (recSubSpan) recSubSpan.textContent = city;

            const recGrid = document.getElementById('recommendedGrid');
            if (!recGrid || !window.HousingSupabase) return;

            const allProps = await window.HousingSupabase.getProperties();
            let recProps = allProps.filter(p => (p.city === city || p.location?.includes(city)) && (p.category === 'Residential Properties' || p.is_recommended));
            if (!recProps || recProps.length === 0) {
                recProps = allProps.filter(p => p.city === city || p.location?.includes(city));
            }
            if (!recProps || recProps.length === 0) {
                recProps = allProps.slice(0, 3);
            }

            // Show only 3 recommended cards
            recProps = recProps.slice(0, 3);

            let html = '';
            recProps.forEach(p => {
                const photo = Array.isArray(p.photos) && p.photos.length > 0 ? p.photos[0] : 'images/modern-2.png';
                const isConstruction = p.status === 'Under Construction' || p.construction_status === 'Under Construction';
                const statusClass = isConstruction ? 'construction' : 'ready';
                const dotClass = isConstruction ? 'pulsing-construction' : 'pulsing-ready';
                const statusText = p.status || (isConstruction ? 'Under Construction' : 'Ready to Move');

                html += `
                <div class="rec-card" onclick="window.location.href='property-details.html?id=${p.id}'" style="cursor: pointer;">
                    <div class="rec-card-image-wrapper">
                        <div class="rec-card-image" style="background-image: url('${photo}');"></div>
                    </div>
                    <div class="rec-card-body">
                        <div class="rec-status-line">
                            <span class="status-dot ${dotClass}"></span>
                            <span class="status-text ${statusClass}">${statusText}</span>
                        </div>
                        <h3 class="rec-name">${p.title}</h3>
                        <p class="rec-location">${p.locality || p.location}, ${p.city}</p>
                        <div class="rec-price">${p.rent}</div>
                        <div class="rec-footer">
                            <span class="rec-area-pill">${p.beds || p.area || '2 BHK'}</span>
                            <button class="rec-action-btn" onclick="event.stopPropagation(); window.location.href='property-details.html?id=${p.id}'">
                                <i class="fa-solid fa-arrow-right"></i>
                            </button>
                        </div>
                    </div>
                </div>`;
            });
            recGrid.innerHTML = html;
        }

        async function loadDynamicHighDemand(city = 'Bengaluru') {
            const hdCitySpan = document.getElementById('hdCityName');
            if (hdCitySpan) hdCitySpan.textContent = city;

            const trackLtr = document.getElementById('hdTrackLtr');
            const trackRtl = document.getElementById('hdTrackRtl');
            if (!trackLtr || !trackRtl || !window.HousingSupabase) return;

            const allProps = await window.HousingSupabase.getProperties();

            // Filter: is_high_demand AND city matches
            let hdProps = allProps.filter(p =>
                (p.city === city || p.location?.includes(city)) && p.is_high_demand
            );

            // Fallback: any high demand across all cities
            if (!hdProps || hdProps.length === 0) {
                hdProps = allProps.filter(p => p.is_high_demand);
            }

            // Need at least 1 property to show
            if (!hdProps || hdProps.length === 0) return;

            // Build a card HTML string helper
            function makeHdCard(p) {
                const photo = Array.isArray(p.photos) && p.photos.length > 0 ? p.photos[0] : 'images/banner-2.jpg';
                const badge = p.agent_company || p.owner_name || '';
                return `
                <div class="hd-card" onclick="window.location.href='property-details.html?id=${p.id}'" style="cursor:pointer;">
                    <div class="hd-card-img" style="background-image: url('${photo}');">
                        ${badge ? `<span class="hd-badge">${badge}</span>` : ''}
                    </div>
                    <div class="hd-card-content">
                        <h3>${p.title}</h3>
                        <p class="hd-builder">by ${p.owner_name || p.agent_company || 'Developer'}</p>
                        <p class="hd-type">${p.property_type || p.beds || 'Apartment'}</p>
                        <p class="hd-location">${p.locality || p.location}, ${p.city}</p>
                        <p class="hd-price">${p.rent}</p>
                    </div>
                </div>`;
            }

            // Split into two halves for dual-row marquee
            const mid = Math.ceil(hdProps.length / 2);
            const ltrProps = hdProps.slice(0, mid);
            const rtlProps = hdProps.slice(mid).length > 0 ? hdProps.slice(mid) : hdProps;

            // Each track needs cards + duplicates for seamless infinite scroll
            const ltrHtml = ltrProps.map(makeHdCard).join('') + ltrProps.map(makeHdCard).join('');
            const rtlHtml = rtlProps.map(makeHdCard).join('') + rtlProps.map(makeHdCard).join('');

            trackLtr.innerHTML = ltrHtml;
            trackRtl.innerHTML = rtlHtml;
        }

        document.addEventListener('DOMContentLoaded', function() {
            // Inject Custom Popup UI
            const popupHTML = `
                <div id="customToastOverlay" class="custom-toast-overlay">
                    <div class="custom-toast-box">
                        <div class="custom-toast-icon" id="customToastIcon">
                            <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
                        </div>
                        <h3 class="custom-toast-title" id="customToastTitle"></h3>
                        <p class="custom-toast-message" id="customToastMessage"></p>
                        <button class="custom-toast-btn" onclick="document.getElementById('customToastOverlay').classList.remove('active')">Awesome, Thanks!</button>
                    </div>
                </div>
            `;
            document.body.insertAdjacentHTML('beforeend', popupHTML);

            window.showSuccessPopup = function(title, message, isError = false) {
                const overlay = document.getElementById('customToastOverlay');
                const iconContainer = document.getElementById('customToastIcon');
                if (!overlay) return alert(message);

                document.getElementById('customToastTitle').textContent = title;
                document.getElementById('customToastMessage').textContent = message;
                
                if (isError) {
                    iconContainer.innerHTML = '<i class="fa-solid fa-xmark"></i>';
                    iconContainer.style.color = '#f87171';
                    iconContainer.style.background = 'rgba(239,68,68,0.1)';
                    iconContainer.style.boxShadow = '0 0 30px rgba(239,68,68,0.2)';
                    overlay.querySelector('.custom-toast-btn').textContent = 'Try Again';
                    overlay.querySelector('.custom-toast-btn').style.background = 'linear-gradient(135deg, #ef4444, #dc2626)';
                    overlay.querySelector('.custom-toast-btn').style.boxShadow = '0 10px 20px -10px rgba(239, 68, 68, 0.6)';
                } else {
                    iconContainer.innerHTML = '<svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>';
                    iconContainer.style.color = '#34d399';
                    iconContainer.style.background = 'rgba(52,211,153,0.1)';
                    iconContainer.style.boxShadow = '0 0 30px rgba(52,211,153,0.2)';
                    overlay.querySelector('.custom-toast-btn').textContent = 'Awesome, Thanks!';
                    overlay.querySelector('.custom-toast-btn').style.background = 'linear-gradient(135deg, #8b5cf6, #6d28d9)';
                    overlay.querySelector('.custom-toast-btn').style.boxShadow = '0 10px 20px -10px rgba(139, 92, 246, 0.6)';
                }

                setTimeout(() => overlay.classList.add('active'), 10);
            };

            const currentCity = selectedLocationSpan ? selectedLocationSpan.textContent.trim() : 'Bengaluru';
            loadDynamicTopPicks(currentCity);
            loadDynamicNewLaunches(currentCity);
            loadDynamicRecommended(currentCity);
            loadDynamicHighDemand(currentCity);
        });

        // Handle tab selection for background image change
        const tabButtons = document.querySelectorAll('.tab-btn');
        const mobileTabButtons = document.querySelectorAll('.mobile-tab-btn');
        const heroSection = document.querySelector('.hero-section');
        const selectedMobileTabSpan = document.getElementById('selectedMobileTab');
        
        const backgroundImages = {
            'Residential Properties': 'images/c.jpg',
            'New Launch': 'images/banner-2.jpg',
            'Commercial Properties': 'images/banner-3.webp',
            'Plots/Lands': 'images/banner-4.jpg'
        };

        function changeTabAndBackground(tabName) {
            // Update desktop tabs
            tabButtons.forEach(b => {
                b.classList.remove('active');
                if(b.innerText.trim() === tabName) b.classList.add('active');
            });
            
            // Update mobile tabs
            mobileTabButtons.forEach(b => {
                b.classList.remove('active');
                if(b.innerText.trim() === tabName) b.classList.add('active');
            });
            
            // Update mobile dropdown text
            if(selectedMobileTabSpan) selectedMobileTabSpan.textContent = tabName;
            
            // Change background image smoothly
            if (backgroundImages[tabName]) {
                heroSection.style.backgroundImage = `url('${backgroundImages[tabName]}')`;
            }
            
            // Close mobile dropdown if open
            const mobileMenu = document.getElementById('mobileTabsMenu');
            if(mobileMenu) mobileMenu.classList.remove('active');
        }

        tabButtons.forEach(btn => {
            btn.addEventListener('click', function() {
                const tabName = this.innerText.trim();
                changeTabAndBackground(tabName);
            });
        });

        mobileTabButtons.forEach(btn => {
            btn.addEventListener('click', function() {
                const tabName = this.innerText.trim();
                changeTabAndBackground(tabName);
            });
        });

        // Handle Top Picks Selection
        const pickNumbers = document.querySelectorAll('.pick-number');
        const pickImages = document.querySelectorAll('.top-pick-img');

        pickNumbers.forEach(numberBtn => {
            numberBtn.addEventListener('click', function() {
                // Remove active class from all numbers
                pickNumbers.forEach(btn => btn.classList.remove('active'));
                
                // Add active class to clicked number
                this.classList.add('active');
                
                // Get the index
                const index = this.getAttribute('data-index');
                
                // Hide all images
                pickImages.forEach(img => img.classList.remove('active'));
                
                // Show the corresponding image
                const targetImg = document.getElementById(`top-pick-${index}`);
                if (targetImg) {
                    targetImg.classList.add('active');
                }
                
                // Hide all details cards
                const detailsCards = document.querySelectorAll('.top-pick-details-card');
                detailsCards.forEach(card => card.classList.remove('active'));
                
                // Show corresponding details card if it exists
                const targetCard = document.getElementById(`details-card-${index}`);
                if (targetCard) {
                    targetCard.classList.add('active');
                }
            });
        });

        // Auto slide for top picks
        let currentPick = 1;
        const totalPicks = pickNumbers.length;
        
        setInterval(() => {
            currentPick++;
            if (currentPick > totalPicks) {
                currentPick = 1;
            }
            
            // Trigger click on the corresponding number button
            const nextBtn = document.querySelector(`.pick-number[data-index="${currentPick}"]`);
            if (nextBtn) {
                nextBtn.click();
            }
        }, 5000); // Change every 5 seconds

        // Contact Modal Logic
        const contactModal = document.getElementById('contactModal');
        const contactBtns = document.querySelectorAll('.details-contact-btn');
        
        contactBtns.forEach(btn => {
            btn.addEventListener('click', function() {
                const card = this.closest('.top-pick-details-card');
                window.currentContactContext = {};
                if (card) {
                    window.currentContactContext = {
                        brand_name: card.querySelector('.brand-info h4')?.textContent || '',
                        project_title: card.querySelector('.details-title')?.textContent || '',
                        location: card.querySelector('.details-location')?.textContent || '',
                        price: card.querySelector('.details-price')?.textContent || ''
                    };
                }
                
                contactModal.classList.add('active');
                document.body.style.overflow = 'hidden'; // Prevent scrolling
            });
        });
        
        window.closeContactModal = function() {
            if (contactModal) {
                contactModal.classList.remove('active');
                document.body.style.overflow = '';
            }
        };
        
        // Close modal when clicking outside of it
        if (contactModal) {
            contactModal.addEventListener('click', function(e) {
                if (e.target === contactModal) {
                    closeContactModal();
                }
            });
        }

        const submitContactBtn = document.querySelector('.submit-contact-btn');
        if (submitContactBtn) {
            submitContactBtn.addEventListener('click', async function(e) {
                e.preventDefault();
                const nameInput = document.getElementById('contactName');
                const phoneInput = document.getElementById('contactPhone');
                const emailInput = document.getElementById('contactEmail');
                const loanInput = document.getElementById('homeLoan');

                if (!nameInput || !nameInput.value.trim() || !phoneInput || !phoneInput.value.trim()) {
                    if (window.showSuccessPopup) {
                        window.showSuccessPopup('Missing Fields', 'Please enter your Full Name and Mobile Number.', true);
                    } else {
                        alert('Please enter your Full Name and Mobile Number.');
                    }
                    return;
                }

                const inquiryData = {
                    full_name: nameInput.value.trim(),
                    phone: phoneInput.value.trim(),
                    email: emailInput ? emailInput.value.trim() : '',
                    home_loan_interest: loanInput ? loanInput.checked : false,
                    brand_name: window.currentContactContext?.brand_name || '',
                    project_title: window.currentContactContext?.project_title || '',
                    location: window.currentContactContext?.location || '',
                    price: window.currentContactContext?.price || ''
                };

                submitContactBtn.disabled = true;
                let res = { success: true };
                if (window.HousingSupabase) {
                    res = await window.HousingSupabase.submitContactInquiry(inquiryData);
                }

                submitContactBtn.disabled = false;
                if (window.showSuccessPopup) {
                    window.showSuccessPopup('Inquiry Submitted!', 'Thank you! Your inquiry has been submitted. Our property experts will reach out to you shortly.');
                } else {
                    alert('Thank you! Your inquiry has been submitted. Our property experts will reach out to you shortly.');
                }
                closeContactModal();
            });
        }

        // High Demand Marquee Logic
        // Handled purely by CSS animations now.

        // Vertical Showcase Logic
        const vsCards = document.querySelectorAll('.vs-card');
        const vsDisplayCard = document.getElementById('vsDisplayCard');
        
        const vsData = {
            '1': {
                img: 'images/banner-2.jpg',
                title: 'Godrej Splendour',
                builder: 'by Godrej Properties',
                type: '1, 2, 3 BHK Apartments',
                location: 'Whitefield, Bengaluru',
                price: '₹60 L - 1.8 Cr'
            },
            '2': {
                img: 'images/banner-3.webp',
                title: 'NVG Rakshak',
                builder: 'by At Homes Enterprises',
                type: '3 BHK Apartment',
                location: 'Bagalur, Bengaluru',
                price: '₹94.02 L - 1.39 Cr'
            },
            '3': {
                img: 'images/banner-4.jpg',
                title: 'Northern Lights',
                builder: 'by Puravankara Limited',
                type: '2, 3, 4 BHK Duplex',
                location: 'Bagalur, Bengaluru',
                price: '₹1.4 Cr - 4.91 Cr'
            },
            '4': {
                img: 'images/banner-5.jpg',
                title: 'HM Scottsville',
                builder: 'by HM Group',
                type: '2, 2.5, 3 BHK Apartments',
                location: 'Sarjapur Road, Bangalore',
                price: '₹1.63 Cr - 2.25 Cr'
            }
        };
        
        if(vsCards.length > 0 && vsDisplayCard) {
            vsCards.forEach(card => {
                card.addEventListener('click', () => {
                    const id = card.getAttribute('data-id');
                    const data = vsData[id];
                    if(data) {
                        vsDisplayCard.innerHTML = `
                            <div class="vs-display-img" style="background-image: url('${data.img}');"></div>
                            <div class="vs-display-content">
                                <h3>${data.title}</h3>
                                <p class="vs-display-builder">${data.builder}</p>
                                <p class="vs-display-type">${data.type}</p>
                                <p class="vs-display-location">${data.location}</p>
                                <p class="vs-display-price">${data.price}</p>
                                <button class="vs-btn">View Details</button>
                            </div>
                        `;
                    }
                });
            });
        }

        // Scroll Reveal Animations
        const revealElements = document.querySelectorAll('.reveal-up, .reveal-fade, .reveal-left, .reveal-right');
        
        const revealObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('active');
                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.1,
            rootMargin: "0px 0px -50px 0px"
        });
        
        revealElements.forEach(el => revealObserver.observe(el));


        // Recommended Properties Data
        const recommendedData = [
            { img: 'images/banner-3.webp', status: 'Under Construction', name: 'Sobha Sentosa', location: 'Panathur, Bengaluru', price: '₹ 1.1 Cr - 1.8 Cr', area: '1500 sq.ft.' },
            { img: 'images/banner-4.jpg', status: 'Ready to Move', name: 'Prestige Lakeside Habitat', location: 'Varthur, Bengaluru', price: '₹ 1.5 Cr - 3.5 Cr', area: '1200 - 2800 sq.ft.' },
            { img: 'images/banner-2.jpg', status: 'Ready to Move', name: 'Godrej Properties', location: 'Whitefield, Bengaluru', price: '₹ 1.2 Cr - 2.5 Cr', area: '1100 - 2000 sq.ft.' }
        ];

        const recommendedGrid = document.getElementById('recommendedGrid');
        if (recommendedGrid) {
            let html = '';
            recommendedData.forEach(prop => {
                const statusClass = prop.status === 'Under Construction' ? 'construction' : 'ready';
                const pulseClass = prop.status === 'Under Construction' ? 'pulsing-construction' : 'pulsing-ready';
                
                html += `
                <div class="rec-card reveal-up active">
                    <div class="rec-card-image-wrapper">
                        <div class="rec-card-image" style="background-image: url('${prop.img}');"></div>
                    </div>
                    <div class="rec-card-body">
                        <div class="rec-status-line">
                            <div class="status-dot ${pulseClass}"></div>
                            <span class="status-text ${statusClass}">${prop.status}</span>
                        </div>
                        <h3 class="rec-name">${prop.name}</h3>
                        <p class="rec-location"><i class="fa-solid fa-location-dot"></i> ${prop.location}</p>
                        <div class="rec-price">${prop.price}</div>
                        <div class="rec-footer">
                            <span class="rec-area-pill">${prop.area}</span>
                            <button class="rec-action-btn" aria-label="View Details"><i class="fa-solid fa-arrow-right"></i></button>
                        </div>
                    </div>
                </div>
                `;
            });
            recommendedGrid.innerHTML = html;
        }

        // Search Suggestions Logic
        const mainSearchInput = document.getElementById('mainSearchInput');
        const searchSuggestions = document.getElementById('searchSuggestions');
        
        let cityLocalities = {
            'Bengaluru': ['Bellandur', 'Whitefield', 'HSR Layout', 'Indiranagar', 'Koramangala', 'Electronic City']
        };

        async function initCityLocalities() {
            if (window.HousingSupabase && window.HousingSupabase.getCityLocalities) {
                const dynamicLocalities = await window.HousingSupabase.getCityLocalities();
                if (Object.keys(dynamicLocalities).length > 0) {
                    cityLocalities = dynamicLocalities;
                }
            }
        }
        initCityLocalities();

        function getSelectedCity() {
            const citySpan = document.getElementById('selectedLocation');
            return citySpan ? citySpan.textContent.trim() : 'Bengaluru';
        }

        function updateLocalityDropdown(city) {
            if (!searchSuggestions) return;
            const localities = cityLocalities[city] || cityLocalities['Bengaluru'];
            let html = '';
            localities.forEach((loc, index) => {
                const iconColor = index === 0 ? '#6338f0' : '#94a3b8';
                html += `
                <div class="suggestion-item">
                    <div class="suggestion-text">
                        <i class="fa-solid fa-location-dot" style="color: ${iconColor}; margin-right: 12px; font-size: 16px;"></i>
                        ${loc}, ${city}
                    </div>
                    <span class="suggestion-badge">locality</span>
                </div>`;
            });
            searchSuggestions.innerHTML = html;
            
            const items = searchSuggestions.querySelectorAll('.suggestion-item');
            items.forEach(item => {
                item.addEventListener('click', function(e) {
                    e.stopPropagation();
                    
                    // Only grab the actual locality text, exclude the 'locality' badge
                    let text = '';
                    const textNode = this.querySelector('.suggestion-text');
                    if (textNode) {
                        // Extract text content, ignoring the icon
                        text = textNode.textContent.trim();
                    } else {
                        text = this.textContent.trim();
                    }
                    
                    mainSearchInput.value = text;
                    searchSuggestions.classList.remove('active');
                    
                    const citySpan = document.getElementById('selectedLocation') || document.querySelector('.header-location span');
                    const selectedCity = citySpan ? citySpan.textContent.trim() : 'Bengaluru';
                    
                    const activeTab = document.querySelector('.desktop-tabs .tab-btn.active') || document.querySelector('.mobile-tab-btn.active');
                    const category = activeTab ? activeTab.textContent.trim() : 'Residential Properties';
                    
                    const params = new URLSearchParams();
                    params.append('city', selectedCity);
                    params.append('category', category);
                    params.append('locality', text);
                    
                    window.location.href = 'properties.html?' + params.toString();
                });
            });
        }

        if (mainSearchInput) {
            const openSearch = () => {
                const city = getSelectedCity();
                updateLocalityDropdown(city);
                searchSuggestions.classList.add('active');
            };
            mainSearchInput.addEventListener('focus', openSearch);
            mainSearchInput.addEventListener('click', openSearch);
            
            mainSearchInput.addEventListener('input', () => {
                const city = getSelectedCity();
                const query = mainSearchInput.value.toLowerCase();
                const localities = cityLocalities[city] || cityLocalities['Bengaluru'];
                
                const filtered = localities.filter(loc => loc.toLowerCase().includes(query));
                if (filtered.length > 0) {
                    let html = '';
                    filtered.forEach((loc, index) => {
                        const iconColor = index === 0 ? '#6338f0' : '#94a3b8';
                        html += `
                        <div class="suggestion-item">
                            <div class="suggestion-text">
                                <i class="fa-solid fa-location-dot" style="color: ${iconColor}; margin-right: 12px; font-size: 16px;"></i>
                                ${loc}, ${city}
                            </div>
                            <span class="suggestion-badge">locality</span>
                        </div>`;
                    });
                    searchSuggestions.innerHTML = html;
                    searchSuggestions.classList.add('active');
                    
                    const items = searchSuggestions.querySelectorAll('.suggestion-item');
                    items.forEach(item => {
                        item.addEventListener('click', function(e) {
                            e.stopPropagation();
                            let text = '';
                            const textNode = this.querySelector('.suggestion-text');
                            if (textNode) {
                                text = textNode.textContent.trim();
                            } else {
                                text = this.textContent.trim();
                            }
                            
                            mainSearchInput.value = text;
                            searchSuggestions.classList.remove('active');
                            
                            const citySpan = document.getElementById('selectedLocation') || document.querySelector('.header-location span');
                            const selectedCity = citySpan ? citySpan.textContent.trim() : 'Bengaluru';
                            
                            const activeTab = document.querySelector('.desktop-tabs .tab-btn.active') || document.querySelector('.mobile-tab-btn.active');
                            const category = activeTab ? activeTab.textContent.trim() : 'Residential Properties';
                            
                            const params = new URLSearchParams();
                            params.append('city', selectedCity);
                            params.append('category', category);
                            params.append('locality', text);
                            
                            window.location.href = 'properties.html?' + params.toString();
                        });
                    });
                } else {
                    searchSuggestions.innerHTML = '<div class="suggestion-item">No localities found</div>';
                }
            });

            document.addEventListener('click', (e) => {
                if (!mainSearchInput.contains(e.target) && !searchSuggestions.contains(e.target)) {
                    searchSuggestions.classList.remove('active');
                }
            });
        }
        
        const searchActionBtn = document.querySelector('.search-action-btn');
        if (searchActionBtn) {
            searchActionBtn.addEventListener('click', (e) => {
                e.preventDefault();
                const query = mainSearchInput.value.trim();
                
                const citySpan = document.getElementById('selectedLocation') || document.querySelector('.header-location span');
                const selectedCity = citySpan ? citySpan.textContent.trim() : 'Bengaluru';
                
                const activeTab = document.querySelector('.desktop-tabs .tab-btn.active') || document.querySelector('.mobile-tab-btn.active');
                const category = activeTab ? activeTab.textContent.trim() : 'Residential Properties';
                
                const params = new URLSearchParams();
                params.append('city', selectedCity);
                params.append('category', category);
                if (query) {
                    params.append('locality', query);
                }
                
                window.location.href = 'properties.html?' + params.toString();
            });
        }
