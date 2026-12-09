<script setup lang="ts">
definePageMeta({ layout: 'espace-superviseur' })
const route = useRoute()
const id = String(route.params.id || '')
await navigateTo(`/espace-superviseur/etats-des-lieux/${id}`, { replace: true })
</script>
