const apiKey = 'UmFR04G7cwi9wrxkK6LABoIEX77esJlBtUF7Nm2Soh05Y8S12KrokWHu';
const imageGrid = document.getElementById('image-grid');
const modal = document.getElementById('image-modal');
const modalImage = document.getElementById('modal-image');
const imageOwner = document.getElementById('image-owner');
const searchInput = document.getElementById('search-input');
let page = 1;
let query = '';
let loading = false;
let searchTimeout;

async function fetchImages(loadMore = false) {
    if (loading) return;
    loading = true;

    if (!loadMore) {
        imageGrid.innerHTML = '';  // Clear grid only on new searches
        page = 1;  // Reset page on new searches
    }

    let url = query
        ? `https://api.pexels.com/v1/search?query=${encodeURIComponent(query)}&per_page=40&page=${page}`
        : `https://api.pexels.com/v1/curated?page=${page}&per_page=40`;

    try {
        const response = await fetch(url, { headers: { Authorization: apiKey } });
        const data = await response.json();

        if (data.photos) {
            displayImages(data.photos);
        }

        page++;
    } catch (error) {
        console.error('Error fetching images:', error);
    } finally {
        loading = false;
    }
}

function displayImages(photos) {
    const fragment = document.createDocumentFragment();

    photos.forEach(photo => {
        const imgWrapper = document.createElement('div');
        imgWrapper.classList.add('masonry-item');

        const imgElement = document.createElement('img');
        imgElement.loading = "lazy";
        imgElement.dataset.largeSrc = photo.src.large;
        imgElement.dataset.owner = photo.photographer;

        imgElement.addEventListener('load', () => {
            imgElement.style.opacity = '1';
        });

        imgElement.addEventListener('click', () => openModal(imgElement.dataset.largeSrc, imgElement.dataset.owner));

        imgElement.src = photo.src.medium;

        imgWrapper.appendChild(imgElement);
        fragment.appendChild(imgWrapper);
    });

    if (!page || page === 1) {
        imageGrid.innerHTML = '';
    }
    
    imageGrid.appendChild(fragment);
}

function openModal(imageSrc, owner) {
    modalImage.src = imageSrc;
    imageOwner.textContent = `Photo by: ${owner}`;
    modal.style.display = 'flex';
}

function closeModal() {
    modal.style.display = 'none';
}

function showDownloadOptions() {
    window.open(modalImage.src, '_blank');
}

function filterImages(category) {
    query = category;
    page = 1;  // Reset page to 1 for new searches
    imageGrid.innerHTML = '';  // Clear the grid before new search
    fetchImages(false);  // false indicates this is not a "load more" operation
}

window.addEventListener('scroll', () => {
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 200) {
        fetchImages(true);
    }
});

searchInput.addEventListener('input', (e) => {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(() => {
        query = e.target.value.trim();
        page = 1;
        fetchImages();
    }, 500);
});

document.addEventListener("DOMContentLoaded", async () => {
    const header = document.querySelector(".main-header");
    const headerText = document.querySelector(".main-header h1");
    const logoText = document.querySelector("a");
    const apiKey = "UmFR04G7cwi9wrxkK6LABoIEX77esJlBtUF7Nm2Soh05Y8S12KrokWHu";

    let dynamicTextColor = "#000"; // Default color (black)

    // Generate a random page number to get a different image on refresh
    const randomPage = Math.floor(Math.random() * 100) + 1;
    const url = `https://api.pexels.com/v1/search?query=nature&per_page=1&page=${randomPage}`;

    try {
        const response = await fetch(url, { headers: { Authorization: apiKey } });
        const data = await response.json();

        if (data.photos && data.photos.length > 0) {
            const imageUrl = data.photos[0].src.landscape;

            // Set the background image
            header.style.backgroundImage = `url(${imageUrl})`;
            header.style.backgroundSize = "cover";
            header.style.backgroundPosition = "center";

            // Create an off-screen image to analyze brightness
            const img = new Image();
            img.crossOrigin = "Anonymous";
            img.src = imageUrl;
            img.onload = () => {
                const color = getAverageBrightness(img);
                dynamicTextColor = color < 128 ? "#fff" : "#000"; // Store dynamic color

                // Apply the text color dynamically
                headerText.style.color = dynamicTextColor;
                logoText.style.color = dynamicTextColor;
            };
        }
    } catch (error) {
        console.error("Error fetching image from Pexels:", error);
    }

    // Scroll event for fixing header and restoring color
    window.addEventListener("scroll", function () {
        const headerContainer = document.querySelector(".header-container");

        if (window.scrollY > 100) {
            headerContainer.style.position = "fixed";
            headerContainer.style.top = "0";
            headerContainer.style.width = "100%";
            headerContainer.style.zIndex = "1000";
            headerContainer.style.boxShadow = "0px 4px 6px rgba(0, 0, 0, 0.1)";
            headerContainer.style.backgroundColor = "white";
            logoText.style.color = "#000"; // Force black when scrolled
            headerText.style.color = "#000";
        } else {
            headerContainer.style.position = "relative";
            headerContainer.style.boxShadow = "none";
            headerContainer.style.backgroundColor = "transparent";

            // Restore the dynamically assigned color
            logoText.style.color = dynamicTextColor;
            headerText.style.color = dynamicTextColor;
        }
    });

    // Function to calculate brightness of the image
    function getAverageBrightness(image) {
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");

        canvas.width = image.width;
        canvas.height = image.height;

        ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        let totalBrightness = 0;
        let count = 0;

        for (let i = 0; i < imageData.data.length; i += 4) {
            const r = imageData.data[i];
            const g = imageData.data[i + 1];
            const b = imageData.data[i + 2];

            const brightness = (r * 0.299 + g * 0.587 + b * 0.114);
            totalBrightness += brightness;
            count++;
        }

        return totalBrightness / count;
    }
});

fetchImages();