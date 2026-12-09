<script setup lang="ts">
definePageMeta({
  name: 'admin-offres-entreprises-redirect',
})
await navigateTo('/admin/offres/entreprises', { replace: true })
</script>
