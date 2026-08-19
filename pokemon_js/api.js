const API_URL = "https://api.pokemontcg.io/v2/cards";
export async function fetchCards(page = 1) {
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
        `&pageSize=${pageSize}`;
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
    return await response.json();
  } catch (error) {
    console.error(error);

    alert("Failed to fetch cards.");

    throw error;
  } finally {
    hideLoading();
  }
}
