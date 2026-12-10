import { fileURLToPath } from 'url'

// https://nuxt.com/docs/api/configuration/nuxt-config
const mainCss = fileURLToPath(new URL('./assets/css/main.css', import.meta.url))
const motionCss = fileURLToPath(new URL('./assets/css/motion.css', import.meta.url))

export default defineNuxtConfig({
  compatibilityDate: '2026-12-08',
  ssr: true, // IMPORTANT pour SEO

  app: {
    // out-in ralentit beaucoup la navigation ; fondu léger sans attendre la sortie
    pageTransition: { name: 'page' },
    head: {
      title: 'Milles Services',
      meta: [
        { name: 'description', content: 'Plateforme de mise en relation particulier et prestataires' }
      ],
      link: [
        {
          rel: 'icon',
          type: 'image/png',
          sizes: '32x32',
          href: '/pwa/favicon-32.png?v=4',
        },
        {
          rel: 'icon',
          type: 'image/png',
          sizes: '48x48',
          href: '/pwa/favicon-48.png?v=4',
        },
        {
          rel: 'icon',
          type: 'image/png',
          sizes: '192x192',
          href: '/pwa/icon-192.png?v=4',
        },
        {
          rel: 'shortcut icon',
          type: 'image/png',
          href: '/pwa/favicon-32.png?v=4',
        },
        {
          rel: 'apple-touch-icon',
          sizes: '180x180',
          href: '/pwa/apple-touch-icon.png?v=4',
        },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700;800&display=swap',
        },
      ]
    }
  },

  // Utiliser un chemin absolu évite les problèmes de résolution
  // (alias `~`, cache Nuxt/Vite, et environnement Vitest).
  css: [mainCss, motionCss],

  runtimeConfig: {
    // Set via NUXT_OPENAI_API_KEY or OPENAI_API_KEY in env
    openaiApiKey: '',
    /**
     * URL réelle du backend Nest (côté serveur Nuxt uniquement).
     * Défaut : localhost pour le dev ; en prod sur le même hébergeur que le backoffice :
     *   NUXT_API_BACKEND=https://votre-api.onrender.com
     */
    apiBackend:
      //'http://127.0.0.1:3001',
      'https://milleservice-backend-aacp.onrender.com',
    public: {
      /** Canonique ; l’API autorise aussi https://www.mille-services.com (CORS). */
      siteUrl: 'https://mille-services.com',
      /** Appels directs du navigateur vers l’API Nest (CORS : origines du backoffice sur le backend). */
      apiBase:
        //'http://127.0.0.1:3001',
        'https://milleservice-backend-aacp.onrender.com',
      /** APK Android pour les testeurs (déposer le fichier dans public/downloads/). */
      apkDownloadUrl:
        process.env.NUXT_PUBLIC_APK_DOWNLOAD_URL || '/downloads/milleservices.apk',
    }
  },

  modules: [
    '@nuxtjs/tailwindcss'
  ],

  /**
   * Zone admin : pas de SSR (pas de SEO). La session vit dans cookies + localStorage ;
   * sans cela, un refresh déclenche le middleware serveur sans accès au localStorage → déconnexion.
   * prerender: false → les routes dynamiques (/admin/prestataires/:id) ne sont pas figées en HTML statique.
   */
  routeRules: {
    '/admin/**': { ssr: false, prerender: false },
    '/espace-entreprise/**': { ssr: false, prerender: false },
    '/espace-superviseur': { ssr: false, prerender: false },
    '/espace-superviseur/**': { ssr: false, prerender: false },
    /** Service worker PWA superviseur (fichier public, headers corrects). */
    '/espace-superviseur/sw.js': {
      headers: {
        'Content-Type': 'application/javascript; charset=utf-8',
        'Cache-Control': 'no-cache',
        'Service-Worker-Allowed': '/espace-superviseur/',
      },
    },
    '/pwa/espace-superviseur.webmanifest': {
      headers: {
        'Content-Type': 'application/manifest+json',
        'Cache-Control': 'no-cache',
      },
    },
  },

  nitro: {
    /**
     * Serveur Node en production : refresh sur routes dynamiques admin + route API /api/document-preview.
     * Pour un déploiement statique volontaire : NITRO_PRESET=static + fichier public/_redirects.
     */
    preset: process.env.NITRO_PRESET || 'node-server',
  },
})

