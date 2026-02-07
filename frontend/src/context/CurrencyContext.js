import React, { createContext, useContext, useState, useEffect } from "react";
import axios from "axios";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;
const CurrencyContext = createContext(null);

const detectCurrency = () => {
  try {
    const locale = navigator.language || "en-US";
    const regionMap = {
      "en-GB": "GBP", "en-AU": "AUD", "en-CA": "CAD", "en-NZ": "NZD",
      "en-IN": "INR", "en-SG": "SGD", "en-HK": "HKD", "en-ZA": "ZAR",
      "ar-AE": "AED", "ar-SA": "SAR", "ar-KW": "KWD", "ar-BH": "BHD", "ar-QA": "QAR",
      "de-DE": "EUR", "fr-FR": "EUR", "it-IT": "EUR", "es-ES": "EUR", "nl-NL": "EUR",
      "de-CH": "CHF", "fr-CH": "CHF",
      "ja-JP": "JPY", "zh-CN": "CNY",
      "pt-BR": "BRL", "es-MX": "MXN"
    };
    return regionMap[locale] || "USD";
  } catch { return "USD"; }
};

export const CurrencyProvider = ({ children }) => {
  const [currency, setCurrency] = useState(() => localStorage.getItem("dj_currency") || detectCurrency());
  const [rates, setRates] = useState(null);
  const [symbols, setSymbols] = useState({});

  useEffect(() => {
    axios.get(`${API}/currency/rates`)
      .then(res => {
        setRates(res.data.rates);
        setSymbols(res.data.symbols || {});
      })
      .catch(() => setRates({ USD: 1 }));
  }, []);

  useEffect(() => {
    localStorage.setItem("dj_currency", currency);
  }, [currency]);

  const convertPrice = (usdPrice) => {
    if (!rates || !rates[currency]) return usdPrice;
    return Math.round(usdPrice * rates[currency] * 100) / 100;
  };

  const formatPrice = (usdPrice) => {
    const converted = convertPrice(usdPrice);
    const sym = symbols[currency] || currency + " ";
    return `${sym}${converted.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const availableCurrencies = rates ? Object.keys(rates) : ["USD"];

  return (
    <CurrencyContext.Provider value={{ currency, setCurrency, convertPrice, formatPrice, availableCurrencies, symbols }}>
      {children}
    </CurrencyContext.Provider>
  );
};

export const useCurrency = () => useContext(CurrencyContext);
