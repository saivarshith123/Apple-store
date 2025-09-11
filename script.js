document.addEventListener('DOMContentLoaded', () => {
    const phoneGrid = document.getElementById('phoneGrid');
    const modal = document.getElementById('detailsModal');
    const modalImage = document.getElementById('modalImage');
    const modalName = document.getElementById('modalName');
    const capacityButtonsContainer = document.getElementById('capacityButtons');
    const priceDisplay = document.getElementById('priceDisplay');
    const closeBtn = document.querySelector('.close-btn');
    const searchInput = document.getElementById('searchInput');
    const sortSelect = document.getElementById('sortSelect'); // <-- Add this
    
    let iPhoneData = {};
    let originalOrder = [];

    function parseCSV() {
        Papa.parse('iphone_data.csv', {
            download: true,
            header: true,
            complete: function(results) {
                processData(results.data);
            }
        });
    }

    function processData(data) {
        iPhoneData = {};
        data.forEach(row => {
            if (row && row.key) { 
                if (!iPhoneData[row.key]) {
                    iPhoneData[row.key] = {
                        name: row.name,
                        imageUrl: row.imageUrl,
                        year: row.year,
                        capacities: {}
                    };
                }
                iPhoneData[row.key].capacities[row.capacity] = row.price;
            }
        });
        originalOrder = Object.keys(iPhoneData);
        updateDisplay();
    }
    
    function updateDisplay() {
        let phoneKeys = [...originalOrder];
        
        // Filter Logic
        const searchTerm = searchInput.value.toLowerCase();
        if (searchTerm) {
            phoneKeys = phoneKeys.filter(key => 
                iPhoneData[key].name.toLowerCase().includes(searchTerm)
            );
        }
        
        // --- New Sorting Logic ---
        const sortValue = sortSelect.value;
        if (sortValue === 'year-desc') {
            phoneKeys.sort((a, b) => iPhoneData[b].year - iPhoneData[a].year);
        } else if (sortValue === 'year-asc') {
            phoneKeys.sort((a, b) => iPhoneData[a].year - iPhoneData[b].year);
        }
        // --- End of New Logic ---

        buildGrid(phoneKeys);
    }

    function buildGrid(keys) {
        phoneGrid.innerHTML = '';
        keys.forEach((key, index) => {
            const phone = iPhoneData[key];
            const box = document.createElement('div');
            box.className = 'phone-box';
            box.dataset.key = key;

            const img = document.createElement('img');
            img.src = phone.imageUrl;
            img.alt = phone.name;

            const name = document.createElement('p');
            name.textContent = phone.name;
            
            const year = document.createElement('p');
            year.className = 'phone-year';
            year.textContent = phone.year;

            box.appendChild(img);
            box.appendChild(name);
            box.appendChild(year);
            phoneGrid.appendChild(box);

            box.addEventListener('click', () => openModal(key));

            setTimeout(() => {
                box.classList.add('visible');
            }, index * 50);
        });
    }

    function openModal(key) {
        const phone = iPhoneData[key];
        modalImage.src = phone.imageUrl;
        modalName.textContent = phone.name;

        const existingYear = document.querySelector('.modal-year');
        if (existingYear) {
            existingYear.remove();
        }
        
        const year = document.createElement('p');
        year.className = 'modal-year';
        year.textContent = `Launched: ${phone.year}`;
        modalName.after(year);
        
        capacityButtonsContainer.innerHTML = '';
        priceDisplay.textContent = 'Select a capacity to see the price';

        Object.keys(phone.capacities).forEach(capacity => {
            const btn = document.createElement('button');
            btn.className = 'capacity-btn';
            btn.textContent = capacity;
            btn.dataset.price = phone.capacities[capacity];

            btn.addEventListener('click', () => {
                priceDisplay.textContent = btn.dataset.price;
                document.querySelectorAll('#capacityButtons .capacity-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
            });

            capacityButtonsContainer.appendChild(btn);
        });

        modal.style.display = 'flex';
    }

    function closeModal() {
        modal.style.display = 'none';
    }

    closeBtn.addEventListener('click', closeModal);
    window.addEventListener('click', (event) => {
        if (event.target == modal) {
            closeModal();
        }
    });
    searchInput.addEventListener('input', updateDisplay);
    sortSelect.addEventListener('change', updateDisplay); // <-- Add this
    
    parseCSV();
});
