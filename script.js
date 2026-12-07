
const photos = [
    {
        image: "fotos/Fotoclases.png",
        title: "Las clases de 4.º",
        description: "Clases de 4.º. 2026-2027."
    },
    {
        image: "fotos/ColegioelAtabal.webp",
        title: "Nuestro colegio",
        description: "Colegio El Atabal, Málaga, España."
    },
    {
        image: "fotos/LaAntequerana.jpg",
        title: "La Antequerana",
        description: "Antigua fábrica, ahora cafetería."
    },
    {
        image: "fotos/photo4.jpg",
        title: "Nuestro proyecto",
        description: "Imágenes de nuestra investigación."
    }
];

let currentPhoto = 0;

const image = document.getElementById("gallery-image");
const title = document.getElementById("photo-title");
const description = document.getElementById("photo-description");
const number = document.getElementById("photo-number");

function showPhoto() {
    const photo = photos[currentPhoto];

    image.src = photo.image;
    image.alt = photo.title;
    title.textContent = photo.title;
    description.textContent = photo.description;
    number.textContent = `${currentPhoto + 1} / ${photos.length}`;
}

document.getElementById("next").addEventListener("click", () => {
    currentPhoto = (currentPhoto + 1) % photos.length;
    showPhoto();
});

document.getElementById("previous").addEventListener("click", () => {
    currentPhoto =
        (currentPhoto - 1 + photos.length) % photos.length;
    showPhoto();
});

showPhoto();
