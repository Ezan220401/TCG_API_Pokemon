const form = document.getElementById("form");

async function loadCard() {
  const cardPage = document.querySelector(".card");

  const leftContainer = document.getElementById("left_container");
  const centerContainer = document.getElementById("center_container");
  const rightContainer = document.getElementById("right_container");
  const loading = document.getElementById("loading");
  const pagination = document.getElementById("pagination");
  const prevBtn = document.getElementById("prevBtn");
  const nextBtn = document.getElementById("nextBtn");
  const pageInfo = document.getElementById("pageInfo");

  let allCards = [];
  let currentPage = 1;
  let totalPages = 1;
  let currentCards = "";
  let currentQuery = "";
  const cardsPerPage = 27;

  let currentArtistFilter = "";

  //   Loading

  function showLoading() {
    loading.style.display = "flex";
  }

  function hideLoading() {
    loading.style.display = "none";
  }


  async function displayRandom() {
    try {
      const page = Math.floor(Math.random() * 500) + 1;

      const url = `https://api.pokemontcg.io/v2/cards?page=${page}&pageSize=1`;

      console.log("Random URL:", url);

      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data = await response.json();

      console.log("Random data:", data);

      if (data.data && data.data.length > 0) {
        const randomCard = data.data[0];

        // Hanya untuk data kartu yang sedang ditampilkan
        allCards = [randomCard];

        displayCard(randomCard);
      }
    } catch (error) {
      console.error("Random card error:", error);
    }
  }

  //   await displayRandom();
  async function fetchCards(page = 1) {
    try {
      let url;

      if (currentArtistFilter) {
        url =
          `https://api.pokemontcg.io/v2/cards` +
          `?q=${encodeURIComponent(currentQuery)}` +
          `&page=${page}` +
          `&pageSize=250`;
      } else {
        url =
          `https://api.pokemontcg.io/v2/cards` +
          `?q=${encodeURIComponent(currentQuery)}` +
          `&page=${page}` +
          `&pageSize=${cardsPerPage}`;
      }

      console.log("URL:", url);

      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data = await response.json();

      let cards = data.data;

      // Filter artist secara exact
      if (currentArtistFilter) {
        const searchArtist = currentArtistFilter.toLowerCase();

        cards = cards.filter(
          (card) => card.artist?.toLowerCase() === searchArtist,
        );
      }

      allCards = cards;

      currentPage = data.page;

      totalPages = Math.ceil(data.totalCount / cardsPerPage);

      displayCards(allCards);

      renderPagination();
    } catch (error) {
      console.error(error);

      alert("Failed to fetch cards.");

      throw error;
    } finally {
      hideLoading();
    }
  }
  // ======================
  // SEARCH CARD
  // ======================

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

  //   display card function

  function createCard(card, side) {
    const link = document.createElement("a");

    link.href = "#";
    link.dataset.id = card.id;
    link.className = side;

    const image = document.createElement("img");

    image.src = card.images.small;
    image.alt = card.name;

    link.appendChild(image);

    return link;
  }

  // ======================
  // GET TYPE BADGE
  // ======================
  function getTypeBadge(type) {
    switch (type) {
      case "Grass":
        return "<span style='background:#7AC74C;padding:5px;border-radius:5px;'>🌿 Grass</span>";
      case "Fire":
        return "<span style='background:#EE8130;padding:5px;border-radius:5px;'>🔥 Fire</span>";
      case "Water":
        return "<span style='background:#6390F0;padding:5px;border-radius:5px;'>💧 Water</span>";
      case "Lightning":
        return "<span style='background:#FAD02E;color:black;padding:5px;border-radius:5px;'>⚡ Lightning</span>";
      case "Psychic":
        return "<span style='background:#F95587;padding:5px;border-radius:5px;'>🔮 Psychic</span>";
      case "Fighting":
        return "<span style='background:#C22E28;padding:5px;border-radius:5px;'>🥊 Fighting</span>";
      case "Darkness":
        return "<span style='background:#705746;padding:5px;border-radius:5px;'>🌑 Darkness</span>";
      case "Metal":
        return "<span style='background:#B7B7CE;color:black;padding:5px;border-radius:5px;'>⚙️ Metal</span>";
      case "Fairy":
        return "<span style='background:#D685AD;padding:5px;border-radius:5px;'>🧚 Fairy</span>";
      case "Dragon":
        return "<span style='background:#6F35FC;padding:5px;border-radius:5px;'>🐉 Dragon</span>";
      case "Colorless":
        return "<span style='background:#A8A77A;padding:5px;border-radius:5px;'>⚪ Colorless</span>";
      default:
        return type;
    }
  }

  function renderPagination() {
    if (totalPages <= 1) {
      pagination.style.display = "none";
      return;
    }
    pagination.style.display = "flex";
    prevBtn.disabled = currentPage === 1;
    nextBtn.disabled = currentPage === totalPages;
    pageInfo.textContent = `Page ${currentPage} of ${totalPages}`;
  }

  // ======================
  // DISPLAY MULTIPLE
  // ======================

  function displayCards(cards) {
    // Bersihkan semua container
    leftContainer.innerHTML = "";
    centerContainer.innerHTML = "";
    rightContainer.innerHTML = "";

    // Sembunyikan semua dulu
    leftContainer.style.display = "none";
    centerContainer.style.display = "none";
    rightContainer.style.display = "none";

    const total = cards.length;

    // ======================
    // 1 PAGE (1 - 9 CARD)
    // ======================

    if (total <= 9) {
      centerContainer.style.display = "grid";

      cards.forEach((card) => {
        centerContainer.appendChild(createCard(card, "center"));
      });

      return;
    }

    // ======================
    // 2 PAGE (10 - 18 CARD)
    // ======================

    if (total <= 18) {
      leftContainer.style.display = "grid";
      rightContainer.style.display = "grid";

      const half = Math.ceil(total / 2);

      const leftCards = cards.slice(0, half);
      const rightCards = cards.slice(half);

      leftCards.forEach((card) => {
        leftContainer.appendChild(createCard(card, "left"));
      });

      rightCards.forEach((card) => {
        rightContainer.appendChild(createCard(card, "right"));
      });

      return;
    }

    // ======================
    // 3 PAGE (19 - 27 CARD)
    // ======================

    leftContainer.style.display = "grid";
    centerContainer.style.display = "grid";
    rightContainer.style.display = "grid";

    const base = Math.floor(total / 3);
    const remainder = total % 3;

    let leftCount = base;
    let centerCount = base;
    let rightCount = base;

    switch (remainder) {
      case 1:
        centerCount++;
        break;

      case 2:
        leftCount++;
        rightCount++;
        break;
    }

    const leftCards = cards.slice(0, leftCount);

    const centerCards = cards.slice(leftCount, leftCount + centerCount);

    const rightCards = cards.slice(leftCount + centerCount);

    leftCards.forEach((card) => {
      leftContainer.appendChild(createCard(card, "left"));
    });

    centerCards.forEach((card) => {
      centerContainer.appendChild(createCard(card, "center"));
    });

    rightCards.forEach((card) => {
      rightContainer.appendChild(createCard(card, "right"));
    });
  }

  // ======================
  // DISPLAY SINGLE
  // ======================

  function displayCard(card) {
    leftContainer.style.display = "block";
    centerContainer.style.display = "block";
    rightContainer.style.display = "block";

    function getWeakness(card) {
      return card.weaknesses
        ? card.weaknesses
            .map((w) => `${getTypeBadge(w.type)} ×${w.value}`)
            .join("<br>")
        : "None";
    }

    function getResistance(card) {
      return card.resistances
        ? card.resistances
            .map((r) => `${getTypeBadge(r.type)} ${r.value}`)
            .join("<br>")
        : "None";
    }

    function getRetreatCost(card) {
      return card.retreatCost
        ? card.retreatCost.map(getTypeBadge).join("")
        : "None";
    }

    const image = document.createElement("img");

    image.src = card.images.large;
    image.alt = card.name;

    const attacks = card.attacks
      ? card.attacks
          .map(
            (a) =>
              `<li><b>${a.name}</b> (${a.damage || "-"})<br>${a.text || ""}</li>`,
          )
          .join("")
      : "<li>No Attack</li>";

    // sisi kiri
    leftContainer.innerHTML = `
                <img src="${card.images.large}" alt="${card.name}">
                <br>
                <h3><b>Card ID :</b> ${card.id} "|" ${card.set?.name} - ${card.set?.releaseDate || "N/A"}</h3>
            `;

    // sisi tengah
    centerContainer.innerHTML = `
            <h2>${card.name}</h2>
            <h3 style="padding-left:10px; color: white; background-color: green;">HP : ${card.hp || "?"}</h3>
            <h3>Type: ${card.types ? card.types.map(getTypeBadge).join("") : "Unknown"}</h4>
            <h4><b>💎 Stage :</b> ${card.subtypes?.join(", ") || "N/A"}</h4>
            <h4><b>💎 Rarity :</b> ${card.rarity || "Unknown"}</h4>
            <h4><b>💎 Set :</b> ${card.set?.name || "-"}</h4>
            <h4><b>🖌 Artist :</b> ${card.artist || "-"}</h4>
        `;

    // sisi kanan
    rightContainer.innerHTML = `
            <h3 class="title-red">Attack</h3>
            <ul>${attacks}</ul>
            <hr>
            <h3>🔥 Weakness: ${getWeakness(card)}</h3>
            <h3>🛡 Resistance: ${getResistance(card)}</h3>
            <h3>🏃 Retreat: ${getRetreatCost(card)}</h3>
        `;
  }

  // ======================
  // CLICK CARD
  // ======================

  cardPage.addEventListener("click", (event) => {
    const target = event.target.closest("a");

    if (!target) return;

    event.preventDefault();

    const cardId = target.dataset.id;

    const selectedCard = allCards.find((card) => card.id === cardId);

    if (selectedCard) {
      displayCard(selectedCard);
    }
  });

  prevBtn.addEventListener("click", () => {
    if (currentPage > 1) {
      fetchCards(currentPage - 1);
    }
  });
  nextBtn.addEventListener("click", () => {
    if (currentPage < totalPages) {
      fetchCards(currentPage + 1);
    }
  });

  await displayRandom();
}

window.addEventListener("load", loadCard);
