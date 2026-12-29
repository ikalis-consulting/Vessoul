// The sharing image: the bookshelf with the site's name, 1200 by 630. The file is the asset recorded in
// src/assets/share-image.asset.json. Link previews need a full address, so it uses the site's own.
const url = "https://ikalis.site/__l5e/assets-v1/00d8503a-bb82-4e3b-91f3-aa27937d9109/vessoul-community-atlas-share.png";
export const shareImage = [
  { property: "og:image", content: url },
  { property: "og:image:width", content: "1200" },
  { property: "og:image:height", content: "630" },
  { property: "og:image:alt", content: "VESSOUL Community Atlas: six illustrated books on a shelf, one for each place." },
  { name: "twitter:image", content: url },
];
