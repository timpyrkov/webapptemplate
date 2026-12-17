"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.PALETTE_ORDER = exports.PALETTE_I18N = exports.PALETTES = exports.DEFAULT_PALETTE = void 0;
/**
 * palettes.js — Compact palette seed data.
 *
 * Each palette has:
 *   - Five themed display names (gems, pigment, natural, flower, beverage)
 *   - A `main` hex colour whose hue/chroma tint backgrounds & neutrals
 *   - An `accents` array of 2–7+ hex colours driving accent and category generation
 */

const PALETTES = exports.PALETTES = {
  // ── 1. Ruby ───────────────────────────────────────────────────────
  // Noble reds on muted indigo-slate. Classic luxury pairing.
  ruby: {
    gems: "Ruby",
    pigment: "Carmine",
    natural: "Sunset",
    flower: "Rose",
    beverage: "Sangria",
    main: "#363f6b",
    accents: ["#a2075c", "#e0494c"]
  },
  // ── 2. Gold ──────────────────────────────────────────────────────
  // Orange-to-gold on warm umber. Regal and warm.
  gold: {
    gems: "Gold",
    pigment: "Umber",
    natural: "Autumn",
    flower: "Marigold",
    beverage: "Brandy",
    main: "#987b60",
    accents: ["#ff6e0b", "#f0c038"]
  },
  // ── 3. Anthracite ─────────────────────────────────────────────────
  // Orange-gold accents on dark olive-sage. Earthy and organic.
  anthracite: {
    gems: "Anthracite",
    pigment: "Charcoal",
    natural: "Spring",
    flower: "Sunflower",
    beverage: "Gin",
    main: "#1d2019",
    accents: ["#ff6e0b", "#f0c038"]
  },
  // ── 4. Amber ──────────────────────────────────────────────────
  // Cyan → green → orange on neutral teal-grey. Jungle-botanical feel.
  amber: {
    gems: "Amber",
    pigment: "Sienna",
    natural: "Cyclone",
    flower: "Daisy",
    beverage: "Whisky",
    main: "#3a4160",
    accents: ["#ff6e0b", "#f0c038"]
  },
  // ── 5. Diamond ───────────────────────────────────────────────────────
  // Orange-gold accents on steel muted navy. The default classic palette.
  diamond: {
    gems: "Diamond",
    pigment: "Slate",
    natural: "Typhoon",
    flower: "Magnolia",
    beverage: "Bourbon",
    main: "#3a4160",
    accents: ["#d88b07", "#f0c038"]
  },
  // ── 6. Onyx ───────────────────────────────────────────────────────
  // Olive-green accents on coffee-brown. Earthy and grounded.
  onyx: {
    gems: "Onyx",
    pigment: "Khaki",
    natural: "Summer",
    flower: "Olive",
    beverage: "Cappuccino",
    main: "#987b60",
    accents: ["#347a0d", "#a9ab00"]
  },
  // ── 7. Topaz ──────────────────────────────────────────────────────
  // Tron Legacy–inspired: bright cyan glow on dark steel-blue.
  topaz: {
    gems: "Topaz",
    pigment: "Turquoise",
    natural: "Lagoon",
    flower: "Agave",
    beverage: "Mojito",
    main: "#26434c",
    accents: ["#26a8f1", "#00aaca", "#29bfb4", "#24bcd0"]
  },
  // ── 8. Emerald ────────────────────────────────────────────────────
  // Violet-blue-to-teal on clinical blue-grey. Clinic/medical style.
  emerald: {
    gems: "Emerald",
    pigment: "Azure",
    natural: "Monsoon",
    flower: "Eucalyptus",
    beverage: "Absinthe",
    main: "#344766",
    accents: ["#2870a8", "#38c0a8", "#0073c1", "#4e62b2"]
  },
  // ── 9. Sapphire ───────────────────────────────────────────────────
  // Blue-to-cyan on noble muted purple. Deep-sea elegance.
  sapphire: {
    gems: "Sapphire",
    pigment: "Indigo",
    natural: "Midnight",
    flower: "Lavender",
    beverage: "Curaçao",
    main: "#362e4a",
    accents: ["#2858b0", "#48badc", "#a43391", "#7b53a3"]
  },
  // ── 10. Amethyst ──────────────────────────────────────────────────
  // Dark-pink-to-gold on deep purple. Rich and dramatic.
  amethyst: {
    gems: "Amethyst",
    pigment: "Tyrian",
    natural: "Twilight",
    flower: "Orchid",
    beverage: "Cognac",
    main: "#3f2c52",
    accents: ["#a03068", "#d8a840", "#9e3f8d", "#2c0056"]
  },
  // ── 11. Opal ──────────────────────────────────────────────────────
  // Dark-pink-to-peach on muted slate-blue. Warm dusk glow.
  opal: {
    gems: "Opal",
    pigment: "Coral",
    natural: "Morning",
    flower: "Sakura",
    beverage: "Sake",
    main: "#2c3a56",
    accents: ["#b03858", "#f0b090"]
  },
  // ── 12. Tourmaline ──────────────────────────────────────────────────
  // Pastel rainbow on pink-violet grey. Soft, luminous, feminine.
  tourmaline: {
    gems: "Tourmaline",
    pigment: "Lilac",
    natural: "Mist",
    flower: "Iris",
    beverage: "Baijiu",
    main: "#584858",
    accents: ["#e27e0e", "#e6d62c", "#2891e5"]
  },
  // ── 13. Marble ────────────────────────────────────────────────────
  // Rose-to-teal on blue-grey. Hospital/healthcare style.
  marble: {
    gems: "Marble",
    pigment: "Cobalt",
    natural: "Dusk",
    flower: "Maple",
    beverage: "Cider",
    main: "#6289ac",
    accents: ["#972351", "#b06255", "#44c0a4", "#008790"]
  },
  // ── 14. Agate ────────────────────────────────────────────────────
  // Monokai / Gruvbox–inspired: 7 explicit accent colours on warm olive-dark.
  agate: {
    gems: "Agate",
    pigment: "Sepia",
    natural: "Mountain",
    flower: "Oak",
    beverage: "Liquor",
    main: "#72635b",
    accents: ["#fe8522", "#d8a429", "#babd2d", "#82b072", "#7b9b8f", "#b27182", "#fb5e4b"]
  },
  // ── 15. Quartz ───────────────────────────────────────────────────
  // Monochrome: all neutrals with minimal chroma. Subtle cool-steel tint.
  quartz: {
    gems: "Quartz",
    pigment: "Graphite",
    natural: "Arctic",
    flower: "Edelweiss",
    beverage: "Schnapps",
    main: "#686868",
    accents: ["#404040", "#b8b8b8"]
  }
};

/**
 * Localized palette display names — all five categories.
 * Structure: { gems: { en, es, ... }, pigment: { ... }, natural: { ... }, flower: { ... }, beverage: { ... } }
 */
const PALETTE_I18N = exports.PALETTE_I18N = {
  ruby: {
    gems: {
      en: "Ruby",
      ru: "Рубин"
    },
    pigment: {
      en: "Carmine",
      ru: "Кармин"
    },
    natural: {
      en: "Sunset",
      ru: "Закат"
    },
    flower: {
      en: "Rose",
      ru: "Роза"
    },
    beverage: {
      en: "Sangria",
      ru: "Сангрия"
    }
  },
  gold: {
    gems: {
      en: "Gold",
      ru: "Золото"
    },
    pigment: {
      en: "Umber",
      ru: "Умбра"
    },
    natural: {
      en: "Autumn",
      ru: "Осень"
    },
    flower: {
      en: "Marigold",
      ru: "Календула"
    },
    beverage: {
      en: "Brandy",
      ru: "Бренди"
    }
  },
  anthracite: {
    gems: {
      en: "Anthracite",
      ru: "Антрацит"
    },
    pigment: {
      en: "Charcoal",
      ru: "Уголь"
    },
    natural: {
      en: "Spring",
      ru: "Весна"
    },
    flower: {
      en: "Sunflower",
      ru: "Подсолнух"
    },
    beverage: {
      en: "Gin",
      ru: "Джин"
    }
  },
  amber: {
    gems: {
      en: "Amber",
      ru: "Янтарь"
    },
    pigment: {
      en: "Sienna",
      ru: "Сиена"
    },
    natural: {
      en: "Cyclone",
      ru: "Циклон"
    },
    flower: {
      en: "Daisy",
      ru: "Ромашка"
    },
    beverage: {
      en: "Whisky",
      ru: "Виски"
    }
  },
  diamond: {
    gems: {
      en: "Diamond",
      ru: "Алмаз"
    },
    pigment: {
      en: "Slate",
      ru: "Сланец"
    },
    natural: {
      en: "Typhoon",
      ru: "Тайфун"
    },
    flower: {
      en: "Magnolia",
      ru: "Магнолия"
    },
    beverage: {
      en: "Bourbon",
      ru: "Бурбон"
    }
  },
  onyx: {
    gems: {
      en: "Onyx",
      ru: "Оникс"
    },
    pigment: {
      en: "Khaki",
      ru: "Хаки"
    },
    natural: {
      en: "Summer",
      ru: "Лето"
    },
    flower: {
      en: "Olive",
      ru: "Олива"
    },
    beverage: {
      en: "Cappuccino",
      ru: "Капучино"
    }
  },
  topaz: {
    gems: {
      en: "Topaz",
      ru: "Топаз"
    },
    pigment: {
      en: "Turquoise",
      ru: "Бирюза"
    },
    natural: {
      en: "Lagoon",
      ru: "Лагуна"
    },
    flower: {
      en: "Agave",
      ru: "Агава"
    },
    beverage: {
      en: "Mojito",
      ru: "Мохито"
    }
  },
  emerald: {
    gems: {
      en: "Emerald",
      ru: "Изумруд"
    },
    pigment: {
      en: "Azure",
      ru: "Лазурь"
    },
    natural: {
      en: "Monsoon",
      ru: "Муссон"
    },
    flower: {
      en: "Eucalyptus",
      ru: "Эвкалипт"
    },
    beverage: {
      en: "Absinthe",
      ru: "Абсент"
    }
  },
  sapphire: {
    gems: {
      en: "Sapphire",
      ru: "Сапфир"
    },
    pigment: {
      en: "Indigo",
      ru: "Индиго"
    },
    natural: {
      en: "Midnight",
      ru: "Полночь"
    },
    flower: {
      en: "Lavender",
      ru: "Лаванда"
    },
    beverage: {
      en: "Curaçao",
      ru: "Кюрасао"
    }
  },
  amethyst: {
    gems: {
      en: "Amethyst",
      ru: "Аметист"
    },
    pigment: {
      en: "Tyrian",
      ru: "Пурпур"
    },
    natural: {
      en: "Twilight",
      ru: "Сумерки"
    },
    flower: {
      en: "Orchid",
      ru: "Орхидея"
    },
    beverage: {
      en: "Cognac",
      ru: "Коньяк"
    }
  },
  opal: {
    gems: {
      en: "Opal",
      ru: "Опал"
    },
    pigment: {
      en: "Coral",
      ru: "Коралл"
    },
    natural: {
      en: "Morning",
      ru: "Утро"
    },
    flower: {
      en: "Sakura",
      ru: "Сакура"
    },
    beverage: {
      en: "Sake",
      ru: "Сакэ"
    }
  },
  tourmaline: {
    gems: {
      en: "Tourmaline",
      ru: "Турмалин"
    },
    pigment: {
      en: "Lilac",
      ru: "Сирень"
    },
    natural: {
      en: "Mist",
      ru: "Туман"
    },
    flower: {
      en: "Iris",
      ru: "Ирис"
    },
    beverage: {
      en: "Baijiu",
      ru: "Байцзю"
    }
  },
  marble: {
    gems: {
      en: "Marble",
      ru: "Мрамор"
    },
    pigment: {
      en: "Cobalt",
      ru: "Кобальт"
    },
    natural: {
      en: "Dusk",
      ru: "Сумрак"
    },
    flower: {
      en: "Maple",
      ru: "Клён"
    },
    beverage: {
      en: "Cider",
      ru: "Сидр"
    }
  },
  agate: {
    gems: {
      en: "Agate",
      ru: "Агат"
    },
    pigment: {
      en: "Sepia",
      ru: "Сепия"
    },
    natural: {
      en: "Mountain",
      ru: "Горы"
    },
    flower: {
      en: "Oak",
      ru: "Дуб"
    },
    beverage: {
      en: "Liquor",
      ru: "Ликёр"
    }
  },
  quartz: {
    gems: {
      en: "Quartz",
      ru: "Кварц"
    },
    pigment: {
      en: "Graphite",
      ru: "Графит"
    },
    natural: {
      en: "Arctic",
      ru: "Арктика"
    },
    flower: {
      en: "Edelweiss",
      ru: "Эдельвейс"
    },
    beverage: {
      en: "Schnapps",
      ru: "Шнапс"
    }
  }
};

/** Ordered palette keys — matches the 5×3 grid layout (warm → cool → neutral). */
const PALETTE_ORDER = exports.PALETTE_ORDER = ["ruby", "gold", "anthracite", "amber", "diamond", "onyx", "topaz", "emerald", "sapphire", "amethyst", "opal", "tourmaline", "marble", "agate", "quartz"];

/** Default palette key. */
const DEFAULT_PALETTE = exports.DEFAULT_PALETTE = "amber";
//# sourceMappingURL=palettes.js.map