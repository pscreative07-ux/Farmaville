import { careRoute } from "./care-routing.ts";

/**
 * Fail closed on messages likely to contain private or health information.
 * This is a minimization gate, not a guarantee that arbitrary text is anonymous.
 * The live classifier remains opt-in and disabled unless configured by the owner.
 */
export function maySendCommercialQuery(input: string): boolean {
  const text = input.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  if (input.length > 160 || input.trim().length < 3 || careRoute(input)) return false;
  if (/@|https?:\/\/|\b(?:cpf|rg|passaporte|cartao de credito|senha|telefone|celular|meu nome|me chamo|nome completo|meu endereco|minha rua|moro em|minha identidade|meu cep|endereco de entrega)\b/.test(text)) return false;
  // Phone, tax identifiers, payment/account numbers with optional punctuation.
  if (/(?:\d[\s().+\/-]*){8,}/.test(text)) return false;
  return true;
}
