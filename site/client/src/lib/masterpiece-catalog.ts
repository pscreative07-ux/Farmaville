/** Editorial selection, not a sales ranking. Codes refer to the original inventory. */
export const collections = [
  { name: "Pele e proteção", codes: ["3234101","2211101","3258501","2800201","3479201","2212301"] },
  { name: "Higiene diária", codes: ["2624001","3263001","929901","1919201","1495101","20601"] },
  { name: "Cuidado capilar", codes: ["919801","2025101","2025201","35447501","35449201","35450701"] },
  { name: "Família", codes: ["3329801","1575801","1575901","3303101","3453001","1431901"] },
] as const;

/** Only authorized photographs matched to exact SKU/packaging may be registered here. */
export const approvedProductPhotos: Readonly<Record<string, string>> = {};
