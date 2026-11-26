export default defineNuxtRouteMiddleware(async () => {
  if (import.meta.server) return;

  const { accessToken, refreshToken } = useAdminApi();
  if (accessToken.value) return;

  const refreshed = await refreshToken();
  if (!refreshed) {
    return navigateTo("/admin/login"); // со слэшем в начале
  }
});
