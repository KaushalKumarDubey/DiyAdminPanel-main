import axios from "axios";

export const getCountriesByContinent = async (continent) => {
  try {
    const res = await axios.get(
      `https://restcountries.com/v3.1/region/${continent}`
    );
    return res.data.map((c) => c.name.common);
  } catch (err) {
    console.error("Error fetching countries for:", continent, err);
    return [];
  }
};
