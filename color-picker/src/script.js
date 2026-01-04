<script>
let images = {};
let currentColorName = '';
let visibleStart = 0;
const visibleCount = 3;

function loadImages() {
  const saved = localStorage.getItem('colorImages');
  if (saved) {
    images = JSON.parse(saved);
  }
  if (!Object.values(images).some(img => img.isDefault)) {
    images['default'] = {
      data: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="320" height="320"%3E%3Crect fill="%23f0f0f0" width="320" height="320"/%3E%3Ctext x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" font-family="sans-serif" font-size="20" fill="%23999"%3E画像をアップロード%3C/text%3E%3C/svg%3E',
      isDefault: true,
      name: 'デフォルト'
    };
  }
}

function saveImages() {
  localStorage.setItem('colorImages', JSON.stringify(images));
}

function openModal() {
  document.getElementById('settingsModal').classList.add('active');
  renderImageList();
}

function closeModal() {
  document.getElementById('settingsModal').classList.remove('active');
  cancelUpload();
}

function showUploadForm() {
  document.getElementById('uploadForm').classList.add('active');
  document.getElementById('fileInput').click();
}

function previewImage() {
  const file = document.getElementById('fileInput').files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = e => {
    const preview = document.getElementById('previewImage');
    preview.src = e.target.result;
    preview.style.display = 'block';
  };
  reader.readAsDataURL(file);
}

function saveImage() {
  const file = document.getElementById('fileInput').files[0];
  const colorName = document.getElementById('colorNameInput').value.trim();
  const isDefault = document.getElementById('defaultCheckbox').checked;

  if (!file) return alert('画像を選択してください');
  if (!colorName) return alert('カラーネームを入力してください');

  const reader = new FileReader();
  reader.onload = e => {
    if (isDefault) {
      Object.values(images).forEach(img => img.isDefault = false);
    }

    images[colorName] = {
      data: e.target.result,
      isDefault,
      name: colorName
    };

    saveImages();
    cancelUpload();
    renderImageList();
    renderColorDisplay();

    if (isDefault) displayImage('default');
    alert('画像を保存しました！');
  };
  reader.readAsDataURL(file);
}

function cancelUpload() {
  document.getElementById('uploadForm').classList.remove('active');
  document.getElementById('fileInput').value = '';
  document.getElementById('colorNameInput').value = '';
  document.getElementById('defaultCheckbox').checked = false;
  document.getElementById('previewImage').style.display = 'none';
}

function deleteImage(colorName) {
  if (images[colorName].isDefault) {
    alert('デフォルト画像は削除できません');
    return;
  }
  if (confirm(`「${colorName}」を削除しますか？`)) {
    delete images[colorName];
    saveImages();
    renderImageList();
    renderColorDisplay();
  }
}

function renderImageList() {
  const list = document.getElementById('imageList');
  list.innerHTML = '';
  Object.keys(images).forEach(name => {
    const img = images[name];
    list.innerHTML += `
      <div class="image-item">
        <img src="${img.data}">
        <div class="image-info">
          <div class="image-name">${img.name}</div>
          ${img.isDefault ? '<div class="image-default">🌟 デフォルト</div>' : ''}
        </div>
        ${!img.isDefault ? `<button class="delete-btn" onclick="deleteImage('${name}')">削除</button>` : ''}
      </div>`;
  });
}

function renderColorDisplay() {
  const display = document.getElementById('colorDisplay');
  display.innerHTML = '';

  const colorNames = Object.keys(images).filter(n => !images[n].isDefault);
  const end = Math.min(visibleStart + visibleCount, colorNames.length);

  for (let i = visibleStart; i < end; i++) {
    const name = colorNames[i];
    const circle = document.createElement('div');
    circle.className = 'color-circle' + (name === currentColorName ? ' selected' : '');
    circle.style.backgroundImage = `url(${images[name].data})`;
    circle.onclick = () => selectColor(name);
    display.appendChild(circle);
  }
}

function selectColor(name) {
  currentColorName = name;
  displayImage(name);
  renderColorDisplay();
}

function displayImage(name) {
  const main = document.getElementById('mainImage');
  if (name === 'default') {
    const def = Object.values(images).find(i => i.isDefault);
    if (def) main.src = def.data;
  } else {
    main.src = images[name].data;
  }
}

function nextColor() {
  const list = Object.keys(images).filter(n => !images[n].isDefault);
  if (visibleStart + visibleCount < list.length) {
    visibleStart++;
    renderColorDisplay();
  }
}

function previousColor() {
  if (visibleStart > 0) {
    visibleStart--;
    renderColorDisplay();
  }
}

loadImages();
displayImage('default');
renderColorDisplay();
</script>
