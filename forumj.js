
// ===================================
// SUPABASE CONNECTION
// ===================================

const SUPABASE_URL = "https://decdcbjghvdxhwcgvnjf.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_MEy7Oa-Me0ABO16Ot5fWkQ_rwsge1_G";

const database = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
);

// ===================================
// PAGE ELEMENTS
// ===================================

const form = document.getElementById("forum-form");
const commentsList = document.getElementById("comments-list");
const message = document.getElementById("form-message");
const submitButton = document.getElementById("submit-button");

// ===================================
// LOAD APPROVED COMMENTS
// ===================================

async function loadComments() {
    commentsList.textContent = "Cargando comentarios...";

    const { data, error } = await database
        .from("forum_comments")
        .select("id, nickname, rating, comment, created_at")
        .eq("status", "approved")
        .order("created_at", { ascending: false });

    if (error) {
        commentsList.textContent =
            "No se han podido cargar los comentarios. Inténtalo más tarde.";
        console.error(error);
        return;
    }

    commentsList.replaceChildren();

    if (data.length === 0) {
        const emptyMessage = document.createElement("p");
        emptyMessage.textContent =
            "Todavía no hay comentarios publicados. ¡Sé el primero!";
        commentsList.appendChild(emptyMessage);
        return;
    }

    data.forEach(createCommentCard);
}

// ===================================
// CREATE A COMMENT CARD
// ===================================

function createCommentCard(comment) {
    const card = document.createElement("article");
    card.className = "comment-card";

    const name = document.createElement("h3");
    name.textContent = comment.nickname;

    const rating = document.createElement("div");
    rating.className = "comment-rating";
    rating.textContent =
        "★".repeat(comment.rating) +
        "☆".repeat(5 - comment.rating);

    const text = document.createElement("p");
    text.textContent = comment.comment;

    const date = document.createElement("span");
    date.className = "comment-date";
    date.textContent = new Date(
        comment.created_at
    ).toLocaleDateString("es-ES");

    card.append(name, rating, text, date);
    commentsList.appendChild(card);
}

// ===================================
// SUBMIT A NEW COMMENT
// ===================================

form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const nickname = document
        .getElementById("nickname")
        .value.trim();

    const rating = Number(
        document.getElementById("rating").value
    );

    const comment = document
        .getElementById("comment")
        .value.trim();

    if (
        nickname.length < 1 ||
        nickname.length > 24 ||
        comment.length < 3 ||
        comment.length > 600 ||
        !Number.isInteger(rating) ||
        rating < 1 ||
        rating > 5
    ) {
        message.textContent =
            "Revisa los datos antes de enviar.";
        return;
    }

    submitButton.disabled = true;
    message.textContent = "Enviando tu comentario...";

    const { error } = await database
        .from("forum_comments")
        .insert({
            nickname: nickname,
            rating: rating,
            comment: comment,
            status: "pending"
        });

    submitButton.disabled = false;

    if (error) {
        message.textContent =
            "No se ha podido enviar. Inténtalo de nuevo.";
        console.error(error);
        return;
    }

    form.reset();

    message.textContent =
        "¡Gracias! Tu comentario se ha enviado y está pendiente de revisión.";
});

// ===================================
// INITIALISE FORUM
// ===================================

loadComments();
