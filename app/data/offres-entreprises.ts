export type OffreEntreprise = {
  id: string
  name: string
  tag: string
  featured: boolean
  priceLabel: string
  unit: string
  desc: string
  cta: string
  included: string[]
  conditions: string[]
  advantages: string[]
}

/** Fallback local si l'API est indisponible (SSR / hors-ligne). */
export const offresEntreprisesFallback: OffreEntreprise[] = [
  {
    id: 'ess',
    name: 'Essentiel',
    tag: 'Petites structures',
    featured: false,
    priceLabel: '75 000',
    unit: 'FCFA HT / mois',
    desc: 'L’entretien régulier de vos bureaux et un dépannage technique chaque mois, sans vous en occuper.',
    cta: 'Choisir l’offre Essentiel',
    included: [
      '5 prestations par mois',
      'Ménage des bureaux 2 fois par semaine',
      '1 intervention technique par mois (électricité ou plomberie)',
      'Assistance 24h/7 par téléphone',
      'Facture mensuelle unique',
    ],
    conditions: [
      'Engagement 3 mois, puis sans engagement',
      '1 site, jusqu’à 150 m²',
      'Interventions en plus : tarif prestataire −10 %',
    ],
    advantages: [
      'Prestataires vérifiés',
      'Paiement par virement ou Wave Business',
    ],
  },
  {
    id: 'pro',
    name: 'Pro',
    tag: 'Le plus choisi',
    featured: true,
    priceLabel: '180 000',
    unit: 'FCFA HT / mois',
    desc: 'Pour les entreprises avec plusieurs sites : entretien, maintenance et un gestionnaire qui suit tout pour vous.',
    cta: 'Choisir l’offre Pro',
    included: [
      '12 prestations par mois',
      'Ménage 3 fois par semaine',
      '3 interventions techniques par mois',
      'Entretien de la climatisation chaque trimestre',
      'Espace entreprise : sites et collaborateurs illimités',
      'Gestionnaire de compte dédié',
    ],
    conditions: [
      'Engagement 6 mois',
      'Jusqu’à 3 sites',
      'Interventions en plus : tarif prestataire −15 %',
    ],
    advantages: [
      'Intervention sous 24 h garantie',
      'Rapport mensuel des prestations',
      'Prestataires attitrés par site',
    ],
  },
  {
    id: 'sur',
    name: 'Sur mesure',
    tag: 'Grands comptes',
    featured: false,
    priceLabel: 'Sur devis',
    unit: 'selon vos sites et besoins',
    desc: 'Une offre construite avec vous pour vos sites, vos horaires et vos exigences de service.',
    cta: 'Demander un devis',
    included: [
      'Prestations illimitées',
      'Toutes les prestations Mille Services',
      'Planning d’intervention sur mesure',
      'Sécurité : vidéosurveillance et serrurerie',
      'Équipe de prestataires dédiée',
    ],
    conditions: [
      'Engagement 12 mois',
      'Nombre de sites illimité',
      'Conditions de paiement négociées',
    ],
    advantages: [
      'Intervention d’urgence en moins de 4 h',
      'Reporting et tableau de bord personnalisés',
      'Facturation par site ou par service',
    ],
  },
]

export const offresComparaisonFallback = [
  ['Nombre de prestations par mois', '5', '12', 'Illimitées'],
  ['Ménage des bureaux', '2×/semaine', '3×/semaine', 'Sur mesure'],
  ['Interventions techniques incluses', '1/mois', '3/mois', 'Illimitées'],
  ['Entretien climatisation', '—', 'Trimestriel', 'Sur mesure'],
  ['Nombre de sites', '1', 'Jusqu’à 3', 'Illimité'],
  ['Espace entreprise et collaborateurs', '✓', '✓ illimités', '✓ illimités'],
  ['Gestionnaire de compte dédié', '—', '✓', '✓'],
  ['Délai d’intervention garanti', '—', '24 h', '4 h'],
  ['Remise sur les interventions en plus', '−10 %', '−15 %', 'Négociée'],
  ['Engagement', '3 mois', '6 mois', '12 mois'],
] as const

/** @deprecated utiliser offresEntreprisesFallback ou l’API */
export const offresEntreprises = offresEntreprisesFallback
/** @deprecated utiliser offresComparaisonFallback ou l’API */
export const offresComparaison = offresComparaisonFallback
