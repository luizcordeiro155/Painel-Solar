/** Nomes em português para as seções e campos do site-content.json. */

export const SECTION_LABELS: Record<string, string> = {
  theme: "Cores do site",
  brand: "Marca",
  contact: "Contato e WhatsApp",
  navbar: "Menu",
  hero: "Topo",
  numbers: "Números",
  heat: "Do frio ao quente",
  services: "Sistemas e serviços",
  offer: "Oferta",
  benefits: "Vantagens",
  about: "Quem somos",
  howItWorks: "Como funciona",
  gallery: "Nossos trabalhos",
  testimonials: "Depoimentos",
  faq: "Perguntas frequentes",
  contactSection: "Chamada final",
  footer: "Rodapé",
  legal: "Termos e privacidade",
};

/** Ordem do menu lateral: segue a ordem em que as seções aparecem no site. */
export const SECTION_ORDER = Object.keys(SECTION_LABELS);

/**
 * Fora do painel: o servidor sempre regrava estes valores ao salvar
 * (SEO, favicon e Instagram oficiais), então editar aqui não teria efeito.
 */
export const HIDDEN_PATHS = new Set(["seo", "brand.favicon", "contact.instagram"]);

const FIELD_LABELS: Record<string, string> = {
  // Cores
  colors: "Paleta",
  fundo: "Fundo (azul-noite)",
  texto: "Texto",
  sol: "Destaque (botões)",
  ouro: "Segunda cor quente (gradientes)",
  agua: "Azul (tecnologia e céu limpo)",
  eco: "Verde (economia e sustentabilidade)",
  // Comuns
  eyebrow: "Chamada acima do título",
  title: "Título",
  titleLine1: "Título, linha 1",
  titleLine2: "Título, linha 2 (em gradiente)",
  titleStart: "Título, início",
  titleHighlight: "Título, destaque (em gradiente)",
  description: "Descrição",
  text: "Texto",
  button: "Texto do botão",
  primaryButton: "Botão principal",
  secondaryButton: "Botão secundário",
  mobileButton: "Botão no menu do celular",
  menuLabel: "Nome do botão de menu",
  note: "Observação abaixo do botão",
  highlight: "Frase de destaque",
  socialProof: "Selo acima do título",
  badges: "Selos",
  items: "Itens",
  links: "Links",
  name: "Nome",
  namePart1: "Nome, parte 1",
  namePart2: "Nome, parte 2 (em gradiente)",
  href: "Endereço do link",
  label: "Legenda",
  value: "Valor",
  tag: "Selo",
  // Imagens
  logo: "Logo",
  image: "Imagem",
  imageAlt: "Descrição da imagem (acessibilidade)",
  background: "Imagem de fundo",
  backgroundAlt: "Descrição da imagem de fundo",
  ogImage: "Imagem de compartilhamento",
  src: "Imagem",
  alt: "Descrição da imagem",
  // Contato
  phone: "Telefone exibido",
  phoneRaw: "WhatsApp (só números, com 55 e DDD)",
  email: "E-mail",
  city: "Cidade",
  region: "Região",
  whatsappMessage: "Mensagem do WhatsApp (padrão)",
  whatsappMessageServices: "Mensagem do WhatsApp (sistemas)",
  whatsappMessageSpecialist: "Mensagem do WhatsApp (especialista)",
  whatsappMessageOffer: "Mensagem do WhatsApp (oferta)",
  phonePrefix: "Texto antes do telefone",
  // Cena de temperatura
  coldLabel: "Legenda da água fria",
  hotLabel: "Legenda da água quente",
  from: "Temperatura inicial",
  to: "Temperatura final",
  unit: "Unidade",
  // Seções específicas
  segments: "Perfis atendidos",
  systemsTitle: "Título dos sistemas",
  systems: "Sistemas",
  specializedTitle: "Título dos serviços",
  specialized: "Serviços especializados",
  cardTitle: "Título do quadro",
  included: "O que está incluso",
  badgeNumber: "Número do selo",
  badgeText: "Texto do selo",
  paragraph1: "Parágrafo 1",
  paragraph2: "Parágrafo 2",
  diferenciais: "Diferenciais",
  steps: "Passos",
  projects: "Fotos",
  system: "Sistema instalado (aparece ao abrir a foto)",
  place: "Local, bairro ou cidade (opcional)",
  story: "Descrição do serviço: como é o sistema e como foi feito",
  explain: "Animação do \"Saiba mais\"",
  endTitle: "Encerramento: título",
  endText: "Encerramento: texto",
  closeLabel: "Nome do botão fechar",
  prevLabel: "Nome do botão anterior",
  nextLabel: "Nome do botão próximo",
  imageLabelPrefix: "Prefixo do nome das fotos",
  projectButton: "Botão do WhatsApp ao abrir uma foto",
  role: "Quem é",
  content: "Depoimento",
  initials: "Iniciais",
  question: "Pergunta",
  answer: "Resposta",
  navTitle: "Título da navegação",
  solutionTitle: "Título das soluções",
  contactTitle: "Título do contato",
  whatsappButton: "Botão do WhatsApp",
  copyright: "Assinatura",
  rights: "Direitos",
  termsLabel: "Nome do link de termos",
  privacyLabel: "Nome do link de privacidade",
  navLinks: "Links de navegação",
  solutions: "Links de soluções",
  back: "Link de voltar",
  lastUpdate: "Última atualização",
  terms: "Termos de uso",
  privacy: "Política de privacidade",
  intro: "Introdução",
  sections: "Seções",
};

export function sectionLabel(key: string): string {
  return SECTION_LABELS[key] || key;
}

export function fieldLabel(key: string): string {
  return FIELD_LABELS[key] || key;
}

/** Nome legível de um caminho, ex.: "faq.items.2.question" → "Perguntas frequentes › Itens › 3 › Pergunta". */
export function pathLabel(path: string): string {
  return path
    .split(".")
    .map((part, index) => {
      if (index === 0) return sectionLabel(part);
      return /^\d+$/.test(part) ? String(Number(part) + 1) : fieldLabel(part);
    })
    .join(" › ");
}
