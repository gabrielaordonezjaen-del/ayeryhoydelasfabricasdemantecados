
/* =========================================
   SUPABASE CONNECTION
========================================= */

console.log("COMMENTS JS IS WORKING");
console.log("Supabase library:", window.supabase);

// Use EXACTLY the same project URL and publishable key
// that you used in your existing forum.js.

const SUPABASE_URL = "https://decdcbjghvdxhwcgvnjf.supabase.co";
const SUPABASE_KEY = "sb_publishable_MEy7Oa-Me0ABO16Ot5fWkQ_rwsge1_G";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

/* =========================================
   HTML ELEMENTS
========================================= */

const commentsList = document.getElementById("comments-list");
const archiveMessage = document.getElementById("archive-message");
const archivePage = document.querySelector(".archive-page");
const archiveContent = document.querySelector(".archive-content");
const backgroundTiles = document.getElementById("background-tiles");

/* =========================================
   DISPLAY COMMENTS
========================================= */

function displayComment(comment) {
    const card = document.createElement("article");
    card.className = "comment-card";

    const nickname = document.createElement("h3");
    nickname.textContent = comment.nickname || "Visitante";

    const rating = document.createElement("p");
    rating.className = "comment-rating";

    const stars = Number(comment.rating) || 0;
    rating.textContent = "★".repeat(stars) + "☆".repeat(5 - stars);
    rating.setAttribute("aria-label", `Calificación: ${stars} de 5`);

    const text = document.createElement("p");
    text.className = "comment-text";
    text.textContent = comment.comment || "";

    const date = document.createElement("p");
    date.className = "comment-date";

    const parsedDate = new Date(comment.created_at);

    date.textContent = Number.isNaN(parsedDate.getTime())
        ? ""
        : parsedDate.toLocaleDateString("es-ES", {
            day: "numeric",
            month: "long",
            year: "numeric"
        });

    card.append(nickname, rating, text, date);

    commentsList.appendChild(card);
}

/* =========================================
   LOAD APPROVED COMMENTS FROM SUPABASE
========================================= */

async function loadComments() {
    archiveMessage.textContent = "Cargando comentarios...";
    commentsList.replaceChildren();

    try {
        const { data, error } = await supabaseClient
            .from("forum_comments")
            .select("id, nickname, rating, comment, created_at")
            .eq("status", "approved")
            .order("created_at", { ascending: false });

        if (error) {
            throw error;
        }

        if (!data || data.length === 0) {
            archiveMessage.textContent =
                "Todavía no hay comentarios publicados.";
            updateBackgroundTiles();
            return;
        }

        archiveMessage.textContent =
            `Hay ${data.length} comentarios publicados.`;

        data.forEach(displayComment);

        updateBackgroundTiles();

    } catch (error) {
        console.error("Error loading comments:", error);

        archiveMessage.textContent =
            "No se pudieron cargar los comentarios. Inténtalo de nuevo más tarde.";

        updateBackgroundTiles();
    }
}

/* =========================================
   REPEAT THE BACKGROUND IN COMPLETE TILES
========================================= */

function updateBackgroundTiles() {
    requestAnimationFrame(() => {
        const pageWidth = archivePage.getBoundingClientRect().width;

        // Same 0.575 aspect ratio as the homepage
        const tileHeight = pageWidth / 0.575;

        // Calculate how many complete images are needed
        const contentHeight = Math.max(
            archivePage.scrollHeight,
            archiveContent.scrollHeight,
            window.innerHeight
        );

        const tileCount = Math.max(
            1,
            Math.ceil(contentHeight / tileHeight)
        );

        backgroundTiles.replaceChildren();

        for (let i = 0; i < tileCount; i++) {
            const tile = document.createElement("div");
            tile.className = "background-tile";
            backgroundTiles.appendChild(tile);
        }
    });
}

/* =========================================
   UPDATE BACKGROUND WHEN SCREEN RESIZES
========================================= */

window.addEventListener("resize", updateBackgroundTiles);

if ("ResizeObserver" in window) {
    const observer = new ResizeObserver(updateBackgroundTiles);
    observer.observe(archiveContent);
}

/* =========================================
   START
========================================= */

loadComments();
