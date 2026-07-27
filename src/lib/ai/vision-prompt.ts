export const VISION_PROMPT = `Analyze this furniture product image and respond with JSON only:
{
  "category": one of ["Chair", "Bed", "Sofa", "Table", "Wardrobe", "Bookshelf", "TV Unit", "Outdoor"],
  "confidence": 0.0-1.0,
  "suggestedName": "descriptive product name suitable for an e-commerce listing",
  "materials": ["material1"],
  "colors": ["color1"]
}

Rules:
- category must be exactly one of the listed values
- suggestedName should be 2-5 words, title case, no brand names
- Identify the primary furniture type in the image`;
