function handleFormSubmit(event) {
  event.preventDefault(); 
  displayXray();
}

function displayXray() {
  const reportNumber = document.getElementById('reportNumber').value.trim();
  if (!reportNumber) return;

  const container = document.getElementById('xrayContainer');
  container.innerHTML = '';

  const box = document.createElement('div');
  box.className = "image-box";
  container.appendChild(box);

  loadXray(reportNumber, box);
  document.getElementById('reportNumber').value = '';
}

function compareXray() {
  const reportNumber = document.getElementById('reportNumber').value.trim();
  if (!reportNumber) return;

  const container = document.getElementById('xrayContainer');

  const compareBox = document.createElement('div');
  compareBox.className = "image-box";
  container.appendChild(compareBox);

  loadXray(reportNumber, compareBox);
  document.getElementById('reportNumber').value = '';
}

function loadXray(reportNumber, targetContainer) {
  const box = targetContainer;
  const extensions = ['jpg', 'jpeg', 'png', 'webp'];
  let found = false;

  let tries = extensions.map(ext => {
    return new Promise(resolve => {
      const img = new Image();
      img.src = `images/${reportNumber}.${ext}`;
      img.onload = () => {
        if (!found) {
          found = true;
          box.innerHTML = "";
          img.setAttribute('data-scale', '1');
          box.appendChild(img);
          enableZoomAndDrag(img);
        }
        resolve();
      };
      img.onerror = resolve;
    });
  });

  Promise.all(tries).then(() => {
    if (!found) {
      alert(`Image for report "${reportNumber}" not found.`);
      box.remove();
    }
  });
}


function resetPage() {
  document.getElementById('xrayContainer').innerHTML = '';
  document.getElementById('zoomSelect').value = "1";
}

function applyZoom() {
  const scale = parseFloat(document.getElementById('zoomSelect').value);
  const images = document.querySelectorAll('#xrayContainer img');

  images.forEach(img => {
    img.style.transform = `scale(${scale})`;
    img.setAttribute('data-scale', scale);
  });
}

function enableZoomAndDrag(img) {
  let isDragging = false;
  let startX, startY;

  img.addEventListener('mousedown', (e) => {
    isDragging = true;
    startX = e.clientX - img.offsetLeft;
    startY = e.clientY - img.offsetTop;
    img.style.cursor = 'grabbing';
    e.preventDefault();
  });

  document.addEventListener('mouseup', () => {
    isDragging = false;
    img.style.cursor = 'grab';
  });

  document.addEventListener('mousemove', (e) => {
    if (!isDragging) return;
    const x = e.clientX - startX;
    const y = e.clientY - startY;
    img.style.left = `${x}px`;
    img.style.top = `${y}px`;
    img.style.position = 'absolute';
  });

  img.addEventListener('wheel', (e) => {
    e.preventDefault();
    let currentScale = parseFloat(img.getAttribute('data-scale')) || 1;
    currentScale *= e.deltaY < 0 ? 1.1 : 0.9;
    if (currentScale < 1) currentScale = 1;
    img.style.transform = `scale(${currentScale})`;
    img.setAttribute('data-scale', currentScale);
  });
}
