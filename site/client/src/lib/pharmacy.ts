// Public business information only. Keep credentials and document scans out of the client.
const env = import.meta.env;
export const pharmacy = {
  name: env?.VITE_PHARMACY_LEGAL_NAME?.trim() || "L A L ROCHA PRODUTOS FARMACEUTICOS LTDA",
  cnpj: env?.VITE_PHARMACY_CNPJ?.trim() || "64.508.370/0001-17",
  crf: env?.VITE_PHARMACY_CRF?.trim() || "11193",
  license: env?.VITE_PHARMACY_LICENSE?.trim() || "Nº 20261398 · até 26/05/2027",
  afe: env?.VITE_PHARMACY_AFE?.trim(),
  email: env?.VITE_PHARMACY_EMAIL?.trim(),
};
