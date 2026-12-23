// Shows every photo inside images/bridal and images/maggam automatically.
// Works once the site is live on GitHub Pages (public repository).

const owner = location.hostname.split('.')[0];
const repo = location.pathname.split('/')[1] || `${owner}.github.io`;

const viewer = document.getElementById('viewer');
const bigImage = viewer.querySelector('img');

function message(gallery, text) {
  const p = document.createElement('p');
  p.textContent = text;
  gallery.append(p);
}

async function loadGallery(gallery) {
  const folder = gallery.dataset.folder;
  try {
    const res = await fetch(`https://api.github.com/repos/${owner}/${repo}/contents/${folder}`);
    if (!res.ok) throw new Error(res.status);

    const photos = (await res.json()).filter(f => /\.(jpe?g|png|webp|gif)$/i.test(f.name));
    if (!photos.length) return message(gallery, 'New designs coming soon.');

    photos.forEach((photo, i) => {
      const button = document.createElement('button');
      const img = document.createElement('img');
      img.src = `${folder}/${encodeURIComponent(photo.name)}`;
      img.alt = `Design ${i + 1}`;
      img.loading = 'lazy';
      button.append(img);
      button.addEventListener('click', () => {
        bigImage.src = img.src;
        viewer.showModal();
      });
      gallery.append(button);
    });
  } catch (error) {
    message(gallery, 'Photos could not load right now. Message us on WhatsApp to see our designs.');
  }
}

document.querySelectorAll('.gallery').forEach(loadGallery);
