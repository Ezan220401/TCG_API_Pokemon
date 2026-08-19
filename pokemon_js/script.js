// script.js

let allCards = [];

let currentPage = 1;
let totalPages = 1;
let currentQuery = "";
let currentArtistFilter = "";

import {
  cardPage,
  leftContainer,
  centerContainer,
  rightContainer,
  pagination,
  prevBtn,
  nextBtn,
  pageInfo,
  createCard,
  displayCards,
  displayCard,
  getTypeBadge,
  showLoading,
  hideLoading,
} from "./ui.js";

import { fetchCards } from "./api.js";

const cardsPerPage = 27;

prevBtn.addEventListener("click", () => {
  if (currentPage > 1) {
    loadCards(currentPage - 1);
  }
});
nextBtn.addEventListener("click", () => {
  if (currentPage < totalPages) {
    loadCards(currentPage + 1);
  }
});

async function loadCards(page = 1) {
  const result = await fetchCards(currentQuery, page, cardsPerPage);

  allCards = result.data;

  totalPages = Math.ceil(result.totalCount / cardsPerPage);

  currentPage = page;

  displayCards(allCards);
}

const form = document.getElementById("form");

async function searchCards() {
  // mengolah hasil
  // memanggil ui.js
  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    showLoading();

    try {
      let inputName = document.getElementById("name_card").value.trim();

      if (!inputName) {
        inputName = "Pikachu";
      }

      // =========================
      // BUAT QUERY
      // =========================

      if (inputName.toLowerCase().startsWith("artist:")) {
        const artist = inputName.substring(7).trim();
        currentQuery = `artist:${artist.split(" ")[0]}`;
        currentArtistFilter = artist;
      } else if (inputName.toLowerCase().startsWith("type:")) {
        const type = inputName.substring(5).trim();

        currentQuery = `supertype:Pokémon AND types:${type}`;
      } else {
        currentQuery = `name:"${inputName}"`;
      }

      // =========================
      // RESET PAGINATION
      // =========================

      currentPage = 1;
      // =========================
      // FETCH HASIL SEARCH
      // =========================

      console.log("Input:", inputName);
      console.log("Query:", currentQuery);
      console.log("Encoded:", encodeURIComponent(currentQuery));
      await fetchCards(1);
    } catch (error) {
      console.error(error);

      alert("Failed to load data.");
    } finally {
      hideLoading();
    }
  });

  await loadCards(1);
}
