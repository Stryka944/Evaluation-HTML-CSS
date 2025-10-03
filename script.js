const API_URL = "https://gabistam.github.io/Demo_API/data/projects.json";
document.querySelectorAll("#year").forEach(el => el.textContent = new Date().getFullYear());

const grid = document.getElementById("grid");
const loader = document.getElementById("loader");
const errorMessage = document.getElementById("error");
const emptyMessage = document.getElementById("empty");
const filtersWrap = document.querySelector(".filters");
const btnAll = document.querySelector('[data-tech="__ALL__"]');
if (btnAll) {
    btnAll.addEventListener("click", () => filterProjects("__ALL__", btnAll));
}
const modal = document.getElementById("modal");
const modalContent = document.getElementById("modal-content");

let cache = { projects: [], technologies: [] };

async function loadProjects() {
    if (!grid) return;
    try {
        loader.hidden = false;
        const res = await fetch(API_URL);
        if (!res.ok) throw new Error("Erreur HTTP " + res.status);
        const data = await res.json();
        cache.projects = data.projects;
        cache.technologies = data.technologies;
        populateTechnologyFilter(data.technologies);
        displayProjects(data.projects);
    } catch (e) {
        errorMessage.textContent = "Impossible de charger les projets.";
        errorMessage.hidden = false;
    } finally {
        loader.hidden = true;
    }
}

function populateTechnologyFilter(techs) {
    techs.forEach(t => {
        const btn = document.createElement("button");
        btn.className = "btn filter-btn";
        btn.textContent = t;
        btn.onclick = () => filterProjects(t, btn);
        filtersWrap.appendChild(btn);
    });
}

function filterProjects(tech, btn) {
    document.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");

    if (tech === "__ALL__") {
        displayProjects(cache.projects);
    } else {
        const filtered = cache.projects.filter(p => p.technologies.includes(tech));
        displayProjects(filtered);
    }
}


function displayProjects(projects) {
    grid.innerHTML = "";
    if (!projects.length) {
        emptyMessage.hidden = false;
        return;
    }
    emptyMessage.hidden = true;
    projects.forEach(p => {
        const card = document.createElement("article");
        card.className = "card";
        card.innerHTML = `
      <img src="${p.image}" alt="${p.title}" class="card__media"/>
      <div class="card__body">
        <h3>${p.title}</h3>
        <p>${p.client}</p>
        <small>${p.category} • ${p.year}</small>
        <div class="tags">
          ${p.technologies.map(t => `<span class="tag">${t}</span>`).join("")}
        </div>
      </div>
      <div class="card__footer">
        <button class="btn">Voir détails</button>
      </div>
    `;
        card.querySelector("button").onclick = () => openModal(p);
        grid.appendChild(card);
    });
}

// Modal
function openModal(project) {
    modalContent.innerHTML = `
    <h2>${project.title}</h2>
    <img src="${project.image}" alt="${project.title}" style="max-width:100%;border-radius:5px;"/>
    <p><strong>Client :</strong> ${project.client}</p>
    <p><strong>Catégorie :</strong> ${project.category}</p>
    <p><strong>Année :</strong> ${project.year}</p>
    <p>${project.description}</p>
    <ul>${(project.features||[]).map(f => `<li>${f}</li>`).join("")}</ul>
    ${project.url ? `<a href="${project.url}" target="_blank">Visiter le site</a>` : ""}
  `;
    modal.hidden = false;
}

modal?.addEventListener("click", e => {
    if (e.target.dataset.close === "true" || e.target === modal.querySelector(".modal__overlay")) {
        modal.hidden = true;
    }
});

// Contact form
const form = document.getElementById("contact-form");
if (form) {
    const name = document.getElementById("name");
    const email = document.getElementById("email");
    const message = document.getElementById("message");
    const status = document.getElementById("form-status");

    form.addEventListener("submit", e => {
        e.preventDefault();
        let valid = true;

        document.getElementById("name-error").textContent = "";
        document.getElementById("email-error").textContent = "";
        document.getElementById("message-error").textContent = "";
        status.hidden = true;
        status.textContent = "";

        if (!name.value.trim()) {
            document.getElementById("name-error").textContent = "Nom requis";
            valid = false;
        }

        if (!email.value.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) {
            document.getElementById("email-error").textContent = "Email invalide";
            valid = false;
        }

        if (!message.value.trim()) {
            document.getElementById("message-error").textContent = "Message requis";
            valid = false;
        }

        if (valid) {
            status.hidden = false;
            status.textContent = "Message envoyé (simulation)";
            form.reset();
        }
    });
}


document.addEventListener("DOMContentLoaded", loadProjects);
