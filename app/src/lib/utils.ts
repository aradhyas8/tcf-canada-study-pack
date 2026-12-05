import { createCn } from "cn/config"

// cn has to know the theme names from index.css, or it keeps `text-sm` next to `text-compact`
// (it would read `text-compact` as a colour) and the cascade, not the caller, picks the winner.
export const cn = createCn({
  extend: {
    classGroups: {
      "font-size": [{ text: ["caption", "compact", "body", "lead", "h3", "h2", "title", "title-lg"] }],
      "max-w": [{ "max-w": ["content", "measure"] }],
      "min-w": [{ "min-w": ["table"] }],
      "max-h": [{ "max-h": ["search", "toc"] }],
      "grid-cols": [{ "grid-cols": ["page", "cards", "cells", "terms"] }],
    },
  },
})
