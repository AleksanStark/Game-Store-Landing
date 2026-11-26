let refreshPromise: Promise<boolean> | null = null; // вне функции: один refresh на все параллельные запросы

export const useAdminApi = () => {
  const config = useRuntimeConfig();
  const accessToken = useState<string | null>("accessToken", () => null);

  const refreshToken = (): Promise<boolean> => {
    if (refreshPromise) return refreshPromise;

    refreshPromise = $fetch<{ access_token: string }>("/auth/refresh", {
      method: "POST",
      baseURL: config.public.apiBase,
      credentials: "include",
    })
      .then((data) => {
        accessToken.value = data.access_token;
        return true;
      })
      .catch(() => {
        accessToken.value = null;
        return false;
      })
      .finally(() => {
        refreshPromise = null;
      });

    return refreshPromise;
  };

  const apiFetch = async <T>(url: string, options: any = {}): Promise<T> => {
    if (!accessToken.value && !(await refreshToken())) {
      await navigateTo("/admin/login");
      throw new Error("Вы не авторизованы");
    }

    const doFetch = () =>
      $fetch<T>(url, {
        ...options,
        baseURL: config.public.apiBase,
        headers: {
          ...options.headers,
          Authorization: `Bearer ${accessToken.value}`,
        },
        credentials: "include",
      });

    try {
      return await doFetch();
    } catch (e: any) {
      if (e?.response?.status === 401) {
        if (await refreshToken()) return await doFetch();
        await navigateTo("/admin/login");
      }
      throw e;
    }
  };

  return { apiFetch, accessToken, refreshToken };
};
